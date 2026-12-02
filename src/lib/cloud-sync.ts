import type { SupabaseClient } from "@supabase/supabase-js";
import { getSupabaseClient } from "./supabase-client";
import { getAppStateSnapshot, useAppStore } from "./store";
import { AppState } from "./types";
import { flattenAppState, reconstructAppState, TABLES_IN_INSERT_ORDER } from "./cloud-schema";
import { uploadPhotoIfNeeded } from "./photo-storage";
import { notify } from "./toast";

type PhotoTable =
  | "journal_entries"
  | "evidence_records"
  | "materials"
  | "contract_attachments"
  | "wbs_task_checklists";

/** Bảng + cột chứa ảnh/file dạng base64 — tải lên Supabase Storage trước khi
 * ghi vào Postgres, chỉ lưu LINK, tránh database phình to khi chụp nhiều
 * ảnh (xem lib/photo-storage.ts). */
const PHOTO_FIELDS: Record<PhotoTable, string> = {
  journal_entries: "photo_url",
  evidence_records: "photo_url",
  materials: "photo_url",
  contract_attachments: "data_url",
  wbs_task_checklists: "evidence_photo_url",
};

/** console.error mặc định in PostgrestError ra `{}` (các field không
 * enumerable) — tự in rõ code/message/details/hint để biết CHÍNH XÁC cột
 * hay bảng nào còn thiếu, thường là do chưa chạy lại supabase/schema.sql. */
function logSyncError(
  action: string,
  table: string,
  error: { code?: string; message?: string; details?: string; hint?: string }
) {
  console.error(
    `[cloud-sync] ${action} "${table}" thất bại — có thể cần chạy lại supabase/schema.sql: ` +
      `code=${error.code} message=${error.message} details=${error.details} hint=${error.hint}`
  );
}

/**
 * Bảng mà thầu (collaborator) được phép tự ghi — đúng với policy RLS
 * "*_collaborator_write" trong schema.sql. Dùng để KHÔNG đụng tới các bảng
 * khác (chi phí, hợp đồng, ngân hàng...) khi phiên hiện tại là thầu đang hỗ
 * trợ nhà người khác — tường minh thay vì chỉ dựa vào RLS chặn ngầm.
 */
export const COLLABORATOR_WRITE_TABLES: (typeof TABLES_IN_INSERT_ORDER)[number][] = [
  "journal_entries",
  "journal_issue_history",
  "journal_pins",
  "journal_shapes",
  "evidence_records",
  "evidence_pins",
  "evidence_shapes",
];

/**
 * Phiên đăng nhập có thể hết hạn ngay trước khi gọi API (vd tab bị trình
 * duyệt "ngủ" lâu khiến bộ đếm tự làm mới token của supabase-js không kịp
 * chạy) — khi đó PostgREST trả 401 dù người dùng vẫn đang đăng nhập hợp lệ.
 * Thử làm mới phiên và gọi lại ĐÚNG MỘT LẦN trước khi chấp nhận là lỗi thật.
 */
async function withAuthRetry<T extends { status?: number }>(
  supabase: SupabaseClient,
  run: () => PromiseLike<T>
): Promise<T> {
  const result = await run();
  if (result.status !== 401) return result;
  await supabase.auth.refreshSession();
  return run();
}

const LAST_SYNCED_USER_KEY = "nha-minh-last-synced-user";

/**
 * Lưu RIÊNG ngoài Zustand persist (không bị reset cùng app state) — ghi nhớ
 * dữ liệu local trên máy này đang thuộc về tài khoản Google nào. Dùng để
 * phát hiện khi người dùng đăng nhập một tài khoản KHÁC trên cùng máy (kể cả
 * khi không bấm "Đăng xuất" trước, chỉ đổi tài khoản ở màn hình chọn Google),
 * để tránh đẩy nhầm dữ liệu của tài khoản cũ lên tài khoản mới.
 */
export function getLastSyncedUserId(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(LAST_SYNCED_USER_KEY);
  } catch {
    return null;
  }
}

export function setLastSyncedUserId(userId: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(LAST_SYNCED_USER_KEY, userId);
  } catch {
    // bỏ qua — chỉ là cơ chế phòng ngừa, không chặn luồng đồng bộ chính
  }
}

export function clearLastSyncedUserId(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(LAST_SYNCED_USER_KEY);
  } catch {
    // bỏ qua
  }
}

/**
 * Đọc dữ liệu của ĐÚNG MỘT NGÔI NHÀ (homeId) từ các bảng chi tiết trên
 * Supabase, ghép lại thành AppState. Bảng "homes" lọc theo chính id của nó
 * (homeId); các bảng con lọc theo cột home_id — 1 tài khoản (userId) có thể
 * có nhiều nhà, nên luôn phải lọc theo CẢ HAI để không lẫn dữ liệu giữa các
 * nhà của cùng 1 tài khoản.
 */
export async function pullAppData(userId: string, homeId: string): Promise<AppState | null> {
  const supabase = getSupabaseClient();
  if (!supabase) return null;

  const results = await Promise.all(
    TABLES_IN_INSERT_ORDER.map((table) =>
      withAuthRetry(supabase, () => {
        const query = supabase.from(table).select("*").eq("user_id", userId);
        return table === "homes" ? query.eq("id", homeId) : query.eq("home_id", homeId);
      })
    )
  );

  if (results.some((r) => r.error)) return null;

  const rows: Record<string, Record<string, unknown>[]> = {};
  TABLES_IN_INSERT_ORDER.forEach((table, i) => {
    rows[table] = results[i].data ?? [];
  });

  if (!rows.homes || rows.homes.length === 0) return null;
  return reconstructAppState(rows);
}

/**
 * Ghi đè toàn bộ dữ liệu của user lên các bảng chi tiết. Dùng UPSERT (ghi
 * mới hoặc cập nhật theo "id") thay vì xóa-hết-rồi-chèn-lại — 2 lý do:
 * 1. Tự lành khi có 2 lần push chồng nhau (vd debounce đụng lúc mạng chậm):
 *    upsert không bao giờ bị lỗi trùng khóa (409 Conflict) như insert thô,
 *    vì ghi đè lên dòng đã có thay vì cố chèn mới.
 * 2. Không có khoảng trống "đã xóa nhưng chưa kịp chèn lại" giữa chừng —
 *    nếu mất mạng giữa chừng, dữ liệu CŨ vẫn còn nguyên trên Supabase thay
 *    vì bị xóa sạch rồi bỏ dở, nên không bao giờ gây mất trắng 1 ngôi nhà.
 * Sau khi upsert xong mới xóa các dòng KHÔNG CÒN tồn tại ở local (vd phòng
 * vừa bị xóa) — làm sau cùng nên rủi ro thấp hơn nhiều so với xóa trước.
 */
// Cột dùng làm khóa upsert/xác định "dòng nào trùng dòng nào" cho MỖI bảng —
// mặc định là "id", trừ "project_charter" (đổi khóa chính thành "home_id",
// 1 dòng/nhà, xem schema.sql) không hề có cột "id".
const CONFLICT_COLUMN: Partial<Record<(typeof TABLES_IN_INSERT_ORDER)[number], string>> = {
  project_charter: "home_id",
};

// "journal_issue_history" dùng id tự tăng phía server (bigserial), app
// không hề gửi "id" lên khi ghi — không có khóa ổn định nào để upsert/so
// khớp dòng cũ-mới, nên bảng này luôn XÓA SẠCH rồi CHÈN LẠI nguyên khối
// (như cách làm cũ) thay vì đi theo đường upsert-rồi-xóa-dòng-thừa chung.
const NO_STABLE_ID_TABLES = new Set<(typeof TABLES_IN_INSERT_ORDER)[number]>([
  "journal_issue_history",
]);

export async function pushAppData(
  userId: string,
  homeId: string,
  state: AppState,
  tables: readonly (typeof TABLES_IN_INSERT_ORDER)[number][] = TABLES_IN_INSERT_ORDER
): Promise<boolean> {
  const supabase = getSupabaseClient();
  if (!supabase) return false;

  const rowsByTable = flattenAppState(state, userId, homeId);
  // Giữ đúng thứ tự phụ thuộc khóa ngoại dù `tables` là tập con.
  const scoped = TABLES_IN_INSERT_ORDER.filter((t) => tables.includes(t));

  // Ảnh/file nào ở local vẫn còn là base64 (chưa từng tải lên) thì tải lên
  // Storage trước, thay giá trị trong row bằng link thật trước khi ghi vào
  // Postgres. Việc nào upload THÀNH CÔNG được ghi nhớ lại để sau khi push
  // xong, thay luôn base64 ở LOCAL STATE bằng link đó — local không giữ mãi
  // bản nặng, và các lần push sau không tải lại ảnh không đổi.
  const uploadedPhotoUpdates: { table: keyof typeof PHOTO_FIELDS; id: string; url: string }[] = [];
  for (const [table, field] of Object.entries(PHOTO_FIELDS) as [
    keyof typeof PHOTO_FIELDS,
    string,
  ][]) {
    if (!scoped.includes(table)) continue;
    for (const row of rowsByTable[table]) {
      const current = row[field];
      if (typeof current !== "string" || !current.startsWith("data:")) continue;
      const uploaded = await uploadPhotoIfNeeded(userId, homeId, `${table}/${row.id}`, current);
      if (typeof uploaded === "string" && uploaded !== current) {
        row[field] = uploaded;
        uploadedPhotoUpdates.push({ table, id: row.id as string, url: uploaded });
      }
    }
  }

  // Upsert theo thứ tự XUÔI (bảng cha trước bảng con) — bảng con tham chiếu
  // khóa ngoại tới bảng cha nên bảng cha phải tồn tại trước.
  for (const table of scoped) {
    if (NO_STABLE_ID_TABLES.has(table)) continue; // xử lý riêng bên dưới
    const rows = rowsByTable[table];
    if (rows.length === 0) continue;
    const { error } = await withAuthRetry(supabase, () =>
      supabase.from(table).upsert(rows, { onConflict: CONFLICT_COLUMN[table] ?? "id" })
    );
    if (error) {
      logSyncError("upsert", table, error);
      return false;
    }
  }

  // Các bảng KHÔNG CÓ khóa ổn định — xóa sạch rồi chèn lại (xem
  // NO_STABLE_ID_TABLES ở trên).
  for (const table of scoped) {
    if (!NO_STABLE_ID_TABLES.has(table)) continue;
    const { error: delError } = await withAuthRetry(supabase, () =>
      supabase.from(table).delete().eq("user_id", userId).eq("home_id", homeId)
    );
    if (delError) {
      logSyncError("delete", table, delError);
      return false;
    }
    const rows = rowsByTable[table];
    if (rows.length === 0) continue;
    const { error: insError } = await withAuthRetry(supabase, () => supabase.from(table).insert(rows));
    if (insError) {
      logSyncError("insert", table, insError);
      return false;
    }
  }

  // Xóa các dòng KHÔNG CÒN ở local (đã bị xóa trên máy) — theo thứ tự NGƯỢC
  // (bảng con trước bảng cha) để không vướng khóa ngoại. Luôn lọc theo
  // home_id (bảng "homes" lọc theo chính id) — KHÔNG được xóa theo user_id
  // suông, vì 1 tài khoản có thể có nhiều nhà và việc này sẽ xóa nhầm dữ
  // liệu của các nhà KHÁC thuộc cùng tài khoản.
  for (const table of [...scoped].reverse()) {
    if (NO_STABLE_ID_TABLES.has(table)) continue; // đã xóa-sạch-rồi-chèn-lại ở trên
    const keyColumn = CONFLICT_COLUMN[table] ?? "id";
    const keys = rowsByTable[table]
      .map((r) => r[keyColumn])
      .filter((v): v is string => typeof v === "string");
    const { error } = await withAuthRetry(supabase, () => {
      let query = supabase.from(table).delete().eq("user_id", userId);
      query = table === "homes" ? query.eq("id", homeId) : query.eq("home_id", homeId);
      if (keys.length === 0) return query;
      const keyList = `(${keys.map((k) => `"${k.replace(/"/g, '""')}"`).join(",")})`;
      return query.not(keyColumn, "in", keyList);
    });
    if (error) {
      logSyncError("delete-stale", table, error);
      return false;
    }
  }

  for (const u of uploadedPhotoUpdates) {
    useAppStore.getState().applyUploadedPhotoUrl(u.table, u.id, u.url);
  }

  return true;
}

let unsubscribe: (() => void) | null = null;
let pushTimer: ReturnType<typeof setTimeout> | null = null;
// Với ~20 bảng, mỗi lần push là 1 loạt xóa+chèn tuần tự (nhiều round-trip
// mạng) nên có thể mất lâu hơn cả 1.5s debounce bên dưới. Nếu không chặn,
// state đổi tiếp trong lúc push trước CHƯA xong sẽ khởi động 1 push THỨ HAI
// chạy chồng lên — cả hai cùng xóa rồi chèn lại cùng id, lần chèn sau bị
// trùng khóa (lỗi 409 Conflict). `pushInFlight`/`pushQueued` đảm bảo tại mỗi
// thời điểm chỉ có đúng 1 lần push đang chạy; nếu có yêu cầu mới tới trong
// lúc đó, gộp lại thành đúng 1 lần chạy kế tiếp (dùng state MỚI NHẤT) ngay
// sau khi lần hiện tại xong, thay vì xếp hàng chạy nhiều lần chồng chéo.
let pushInFlight = false;
let pushQueued: (() => void) | null = null;
// Trước đây push lỗi (vd chưa chạy schema.sql mới nên thiếu cột/bảng) sẽ âm
// thầm thất bại — dữ liệu chỉ tồn tại ở local, rồi lần tải lại trang SAU đó
// bị cloud (vẫn đang thiếu dữ liệu) ghi đè mất, trông như "tự nhiên biến
// mất". Báo lỗi 1 LẦN (không spam mỗi 1.5s) để người dùng biết sync đang
// hỏng và cần xử lý trước khi tải lại trang.
let lastPushFailed = false;

/** true nếu đang có 1 lần push chạy dở HOẶC đang chờ debounce để push thay
 * đổi local chưa gửi đi — dùng để biết có AN TOÀN để ghi đè local bằng dữ
 * liệu mới tải từ cloud không (vd khi tab được mở lại sau khi ẩn lâu) hay
 * chưa, tránh đè mất thay đổi local còn chưa kịp đồng bộ lên. */
export function isPushPending(): boolean {
  return pushInFlight || pushTimer !== null;
}

async function runPush(
  userId: string,
  homeId: string,
  onSynced: (() => void) | undefined,
  tables: readonly (typeof TABLES_IN_INSERT_ORDER)[number][] | undefined
): Promise<void> {
  if (pushInFlight) {
    pushQueued = () => void runPush(userId, homeId, onSynced, tables);
    return;
  }
  pushInFlight = true;
  try {
    let ok = false;
    try {
      ok = await pushAppData(userId, homeId, getAppStateSnapshot(useAppStore.getState()), tables);
    } catch (err) {
      // QUAN TRỌNG: pushAppData ném lỗi (thay vì trả về false, vd lỗi mạng
      // cấp thấp) vẫn phải coi là thất bại — nếu không, cảnh báo
      // "không đồng bộ được" bên dưới sẽ không bao giờ hiện, người dùng mất
      // dữ liệu mà không biết trước.
      console.error("[cloud-sync] pushAppData ném lỗi ngoài dự kiến:", err);
    }
    if (ok) {
      onSynced?.();
      lastPushFailed = false;
    } else if (!lastPushFailed) {
      lastPushFailed = true;
      notify.error(
        "Không đồng bộ được dữ liệu lên tài khoản — đừng tải lại trang lúc này kẻo mất dữ liệu chưa lưu."
      );
    }
  } finally {
    pushInFlight = false;
    const next = pushQueued;
    pushQueued = null;
    next?.();
  }
}

/** Mỗi lần dữ liệu local thay đổi, tự đẩy lên cloud (debounce 1.5s để tránh gọi liên tục). */
export function startCloudSync(
  userId: string,
  homeId: string,
  onSynced?: () => void,
  tables?: readonly (typeof TABLES_IN_INSERT_ORDER)[number][]
): void {
  stopCloudSync();
  unsubscribe = useAppStore.subscribe(() => {
    if (pushTimer) clearTimeout(pushTimer);
    pushTimer = setTimeout(() => {
      void runPush(userId, homeId, onSynced, tables);
    }, 1500);
  });
}

export function stopCloudSync(): void {
  if (pushTimer) {
    clearTimeout(pushTimer);
    pushTimer = null;
  }
  if (unsubscribe) {
    unsubscribe();
    unsubscribe = null;
  }
  pushQueued = null;
}

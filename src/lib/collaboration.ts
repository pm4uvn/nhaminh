import { getSupabaseClient } from "./supabase-client";

/**
 * Danh sách hạng mục chủ nhà có thể tích chọn cho thầu XEM khi tạo lời mời
 * (xem InviteContractorSheet.tsx) — nguồn chân lý duy nhất ở phía app cho
 * danh sách key hợp lệ, khớp với section_keys trong supabase/schema.sql.
 * Ghi dữ liệu (thêm/sửa) luôn chỉ giới hạn ở "journal" + "evidence" bất kể
 * hạng mục xem là gì — các hạng mục còn lại luôn chỉ-đọc cho thầu.
 */
export const SECTION_DEFS = [
  { key: "progress", label: "Tiến độ", description: "Các giai đoạn và việc cần làm" },
  { key: "journal", label: "Nhật ký", description: "Xem và tự thêm được" },
  { key: "evidence", label: "Bằng chứng", description: "Xem và tự thêm được" },
  { key: "expenses", label: "Chi phí", description: "Chỉ xem" },
  { key: "contracts", label: "Hợp đồng", description: "Chỉ xem" },
  { key: "bank", label: "Tài khoản ngân hàng", description: "Chỉ xem — thông tin nhạy cảm" },
  { key: "materials", label: "Vật tư", description: "Chỉ xem" },
  { key: "documents", label: "Tài liệu", description: "Chỉ xem" },
  { key: "contacts", label: "Danh bạ", description: "Chỉ xem" },
  { key: "tasks", label: "Công việc", description: "Chỉ xem" },
  { key: "charter", label: "Kế hoạch ngôi nhà", description: "Chỉ xem" },
  { key: "wbs", label: "Kế hoạch thi công chi tiết", description: "Chỉ xem" },
] as const;

export type SectionKey = (typeof SECTION_DEFS)[number]["key"];

/** Phạm vi mặc định khi tạo lời mời mới — khớp hành vi cũ trước khi có phân quyền theo hạng mục. */
export const DEFAULT_SECTIONS: SectionKey[] = ["progress", "journal", "evidence"];

export interface ContractorInvite {
  id: string;
  token: string;
  contactId?: string;
  contactName?: string;
  revoked: boolean;
  acceptedAt?: string;
  createdAt: string;
}

export interface Collaborator {
  id: string;
  homeId?: string;
  collaboratorUserId: string;
  contactId?: string;
  contactName?: string;
  stageIds: string[];
  roomIds: string[];
  sections: string[];
  createdAt: string;
}

export interface CollaboratorScope {
  /** Mảng rỗng = không giới hạn theo giai đoạn (xem/ghi được mọi giai đoạn, trong phạm vi sections). */
  stageIds?: string[];
  /** Mảng rỗng = không giới hạn theo phòng. */
  roomIds?: string[];
  /** Hạng mục được XEM — mảng rỗng = KHÔNG xem được gì. Nên luôn truyền ít nhất DEFAULT_SECTIONS. */
  sections?: string[];
}

function randomToken(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID().replace(/-/g, "");
  }
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

/**
 * Tạo lời mời thầu — trả về token để dựng link `/join/<token>` và mã QR.
 * Chủ nhà có thể tạo nhiều lời mời cho cùng 1 Contact (vd gửi lại nếu mất).
 */
export async function createContractorInvite(
  ownerUserId: string,
  homeId: string,
  contact: { id: string; name: string },
  scope: CollaboratorScope = {}
): Promise<{ ok: true; token: string } | { ok: false; message: string }> {
  const supabase = getSupabaseClient();
  if (!supabase) return { ok: false, message: "Chưa cấu hình Supabase." };

  const token = randomToken();
  const { error } = await supabase.from("contractor_invites").insert({
    id: `inv-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    owner_user_id: ownerUserId,
    home_id: homeId,
    contact_id: contact.id,
    contact_name: contact.name,
    stage_ids: scope.stageIds ?? [],
    room_ids: scope.roomIds ?? [],
    sections: scope.sections ?? DEFAULT_SECTIONS,
    token,
  });

  if (error) {
    console.error("createContractorInvite error:", error.message, error.details, error.hint);
    return { ok: false, message: "Không tạo được lời mời, thử lại nhé." };
  }
  return { ok: true, token };
}

/**
 * Chấp nhận lời mời theo token (gọi khi thầu mở link /join/<token> sau khi
 * đã đăng nhập Google) — chạy qua RPC security-definer phía Supabase, không
 * đọc trực tiếp bảng contractor_invites.
 */
export async function acceptContractorInvite(
  token: string
): Promise<
  | {
      ok: true;
      ownerUserId: string;
      homeId: string;
      contactId?: string;
      contactName?: string;
      stageIds: string[];
      roomIds: string[];
      sections: string[];
    }
  | { ok: false; message: string }
> {
  const supabase = getSupabaseClient();
  if (!supabase) return { ok: false, message: "Chưa cấu hình Supabase." };

  const { data, error } = await supabase.rpc("accept_contractor_invite", { p_token: token });
  if (error || !data || data.length === 0) {
    if (error) {
      console.error(
        "acceptContractorInvite error:",
        error.code,
        error.message,
        error.details,
        error.hint
      );
    }
    const msg = error?.message ?? "";
    if (msg.includes("invalid_or_revoked_invite")) {
      return { ok: false, message: "Lời mời không hợp lệ hoặc đã bị thu hồi." };
    }
    if (msg.includes("invite_already_used")) {
      return { ok: false, message: "Lời mời này đã được người khác sử dụng." };
    }
    if (msg.includes("cannot_accept_own_invite")) {
      return { ok: false, message: "Đây là lời mời do chính bạn tạo ra." };
    }
    return { ok: false, message: "Không chấp nhận được lời mời, thử lại nhé." };
  }

  const row = data[0];
  return {
    ok: true,
    ownerUserId: row.out_owner_user_id,
    homeId: row.out_home_id,
    contactId: row.out_contact_id ?? undefined,
    contactName: row.out_contact_name ?? undefined,
    stageIds: row.out_stage_ids ?? [],
    roomIds: row.out_room_ids ?? [],
    sections: row.out_sections ?? [],
  };
}

/** Danh sách thầu đã liên kết — truyền homeId để chỉ xem đúng 1 nhà, bỏ trống để xem tất cả nhà của tài khoản. */
export async function listCollaborators(homeId?: string): Promise<Collaborator[]> {
  const supabase = getSupabaseClient();
  if (!supabase) return [];

  let query = supabase
    .from("home_collaborators")
    .select("id, home_id, collaborator_user_id, contact_id, contact_name, stage_ids, room_ids, sections, created_at")
    .order("created_at", { ascending: false });
  if (homeId) query = query.eq("home_id", homeId);

  const { data, error } = await query;

  if (error || !data) return [];
  return data.map((r) => ({
    id: r.id,
    homeId: r.home_id ?? undefined,
    collaboratorUserId: r.collaborator_user_id,
    contactId: r.contact_id ?? undefined,
    contactName: r.contact_name ?? undefined,
    stageIds: r.stage_ids ?? [],
    roomIds: r.room_ids ?? [],
    sections: r.sections ?? [],
    createdAt: r.created_at,
  }));
}

/** Thu hồi quyền truy cập của 1 thầu đã liên kết — thầu mất quyền xem/ghi ngay. */
export async function revokeCollaborator(id: string): Promise<boolean> {
  const supabase = getSupabaseClient();
  if (!supabase) return false;
  const { error } = await supabase.from("home_collaborators").delete().eq("id", id);
  return !error;
}

import type { StateStorage } from "zustand/middleware";

/**
 * localStorage giới hạn ~5-10MB/origin — ảnh (data URL base64) lưu trực
 * tiếp trong state (journal, evidence...) rất dễ vượt mức này, gây lỗi
 * "QuotaExceededError" làm MẤT LUÔN thao tác vừa làm (vd thêm nhật ký có
 * ảnh). IndexedDB không có giới hạn cứng nhỏ như vậy, nên chuyển nơi lưu
 * persist của Zustand sang đây — vẫn CÙNG MỘT API (getItem/setItem/
 * removeItem) nên không cần đổi gì ở phần còn lại của store.
 */
const DB_NAME = "nha-minh-idb";
const STORE_NAME = "kv";
// Key cũ trong localStorage (trước khi chuyển sang IndexedDB) — di chuyển 1
// lần duy nhất sang đây để người dùng đang có dữ liệu local không bị mất,
// rồi xóa khỏi localStorage (tránh chiếm quota của các key nhỏ khác).
const LEGACY_LOCALSTORAGE_KEY = "nha-minh-store";

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains(STORE_NAME)) {
        req.result.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function withStore<T>(
  mode: IDBTransactionMode,
  fn: (store: IDBObjectStore) => IDBRequest<T>
): Promise<T> {
  const db = await openDb();
  try {
    return await new Promise<T>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, mode);
      const req = fn(tx.objectStore(STORE_NAME));
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  } finally {
    db.close();
  }
}

let legacyMigrationDone = false;

/** Đọc 1 lần dữ liệu cũ từ localStorage (nếu còn) — KHÔNG xóa ở đây, chỉ
 * xóa sau khi đã ghi thành công vào IndexedDB (xem getItem bên dưới), để
 * không bao giờ mất cả 2 bản nếu việc ghi sang IndexedDB bị lỗi. */
function readLegacyLocalStorageOnce(): string | null {
  if (legacyMigrationDone || typeof localStorage === "undefined") return null;
  legacyMigrationDone = true;
  try {
    return localStorage.getItem(LEGACY_LOCALSTORAGE_KEY);
  } catch {
    return null;
  }
}

export const idbStorage: StateStorage = {
  getItem: async (name) => {
    if (typeof indexedDB === "undefined") return null;
    try {
      const value = await withStore("readonly", (s) => s.get(name));
      if (typeof value === "string") return value;
      // Chưa có gì trong IndexedDB cho key này — thử lấy từ localStorage cũ
      // (chỉ 1 lần, cho mọi key, vì bản cũ chỉ từng dùng đúng 1 key). Chỉ
      // xóa bản cũ SAU KHI ghi vào IndexedDB thành công — nếu ghi lỗi (hết
      // quota, transaction bị chặn...) thì giữ nguyên bản cũ, không mất cả
      // 2 nơi.
      const legacy = readLegacyLocalStorageOnce();
      if (legacy) {
        await withStore("readwrite", (s) => s.put(legacy, name));
        try {
          localStorage.removeItem(LEGACY_LOCALSTORAGE_KEY);
        } catch {
          // bỏ qua — không xóa được cũng không sao, dữ liệu đã an toàn ở IndexedDB
        }
      }
      return legacy;
    } catch {
      return null;
    }
  },
  setItem: async (name, value) => {
    if (typeof indexedDB === "undefined") return;
    await withStore("readwrite", (s) => s.put(value, name));
  },
  removeItem: async (name) => {
    if (typeof indexedDB === "undefined") return;
    await withStore("readwrite", (s) => s.delete(name));
  },
};

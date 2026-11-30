import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface ActiveCollaboration {
  ownerUserId: string;
  /** Nhà CỤ THỂ được mời hỗ trợ — chủ nhà có thể có nhiều nhà, thầu chỉ thấy đúng 1 nhà này. */
  homeId: string;
  contactId?: string;
  contactName?: string;
  /** Mảng rỗng = không giới hạn theo giai đoạn/phòng. */
  stageIds: string[];
  roomIds: string[];
  /** Hạng mục được XEM — mảng rỗng = không xem được gì. */
  sections: string[];
}

interface CollaborationState {
  /** Khi khác null, phiên hiện tại đang xem/ghi dữ liệu của NHÀ NGƯỜI KHÁC
   * (chủ nhà đã mời làm thầu) thay vì nhà của chính tài khoản đang đăng nhập. */
  activeAs: ActiveCollaboration | null;
  setActiveAs: (v: ActiveCollaboration) => void;
  clearActiveAs: () => void;
}

/** Chuẩn hóa dữ liệu cũ đã lưu trong localStorage từ TRƯỚC khi có
 * stageIds/roomIds/sections/homeId (hoặc thiếu field do lỗi tạm thời) —
 * tránh crash "Cannot read properties of undefined (reading 'includes')" ở
 * mọi nơi đọc activeAs.sections/stageIds/roomIds. sections mặc định về 3
 * mục cơ bản trước đây (progress/journal/evidence) để giữ đúng hành vi cũ.
 * Thiếu `homeId` (lưu từ trước khi có nhiều nhà/tài khoản) không thể suy ra
 * lại được — coi như phiên cộng tác không còn hợp lệ, trả về null (người
 * dùng cần được mời lại qua link/QR mới). */
function normalizeActiveAs(v: unknown): ActiveCollaboration | null {
  if (!v || typeof v !== "object") return null;
  const raw = v as Partial<ActiveCollaboration>;
  if (!raw.ownerUserId || !raw.homeId) return null;
  return {
    ownerUserId: raw.ownerUserId,
    homeId: raw.homeId,
    contactId: raw.contactId,
    contactName: raw.contactName,
    stageIds: Array.isArray(raw.stageIds) ? raw.stageIds : [],
    roomIds: Array.isArray(raw.roomIds) ? raw.roomIds : [],
    sections: Array.isArray(raw.sections) ? raw.sections : ["progress", "journal", "evidence"],
  };
}

export const useCollaborationStore = create<CollaborationState>()(
  persist(
    (set) => ({
      activeAs: null,
      setActiveAs: (v) => set({ activeAs: v }),
      clearActiveAs: () => set({ activeAs: null }),
    }),
    {
      name: "nha-minh-collaboration",
      version: 1,
      migrate: (persisted) => {
        const state = persisted as CollaborationState;
        return { ...state, activeAs: normalizeActiveAs(state?.activeAs) };
      },
      merge: (persisted, current) => {
        const state = persisted as Partial<CollaborationState>;
        return { ...current, activeAs: normalizeActiveAs(state?.activeAs) };
      },
    }
  )
);

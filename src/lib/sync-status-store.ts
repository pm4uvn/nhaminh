import { create } from "zustand";

interface SyncStatusState {
  /** true khi CloudSyncManager đang (hoặc sắp) kéo dữ liệu từ Supabase — mặc
   * định true vì component này chỉ mount khi đã đăng nhập (xem AuthGate),
   * nên luôn có 1 lần đồng bộ sắp diễn ra ngay khi app vừa mở. AppShell PHẢI
   * đợi cờ này về false rồi mới được kết luận "chưa có dữ liệu → vào
   * Onboarding" — nếu không sẽ đẩy nhầm người dùng ĐÃ CÓ dữ liệu trên
   * Supabase vào lại Onboarding chỉ vì dữ liệu chưa kịp tải về xong. */
  isSyncing: boolean;
  setSyncing: (v: boolean) => void;
}

export const useSyncStatusStore = create<SyncStatusState>((set) => ({
  isSyncing: true,
  setSyncing: (v) => set({ isSyncing: v }),
}));

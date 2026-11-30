import { create } from "zustand";
import { persist } from "zustand/middleware";

interface MyHomesState {
  /** Nhà gần nhất đã mở TRÊN MÁY NÀY — dùng để tự chọn đúng nhà khi mở lại
   * app (không phải hỏi lại người dùng mỗi lần), khi local Zustand app-state
   * chưa có homeProfile (vừa mở trình duyệt mới / vừa đăng nhập). Chỉ là gợi
   * ý tiện lợi, không phải nguồn dữ liệu chính — Supabase mới là nguồn chính. */
  lastActiveHomeId: string | null;
  setLastActiveHomeId: (id: string | null) => void;
}

export const useMyHomesStore = create<MyHomesState>()(
  persist(
    (set) => ({
      lastActiveHomeId: null,
      setLastActiveHomeId: (id) => set({ lastActiveHomeId: id }),
    }),
    { name: "nha-minh-my-homes" }
  )
);

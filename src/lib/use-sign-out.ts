import { useAppStore } from "./store";
import { useMyHomesStore } from "./my-homes-store";
import { useCollaborationStore } from "./collaboration-store";
import { signOutUser } from "./supabase-client";
import { clearLastSyncedUserId, stopCloudSync } from "./cloud-sync";
import { notify } from "./toast";

/** Dùng chung cho mọi nơi có nút "Đăng xuất" (AccountCard, màn hình welcome onboarding...). */
export function useSignOut(): () => Promise<void> {
  const resetDemo = useAppStore((s) => s.resetDemo);
  const setLastActiveHomeId = useMyHomesStore((s) => s.setLastActiveHomeId);
  const clearActiveAs = useCollaborationStore((s) => s.clearActiveAs);

  return async () => {
    stopCloudSync();
    await signOutUser();
    clearLastSyncedUserId();
    // Xóa luôn "nhà gần nhất đã mở trên máy này" — nếu không, tài khoản khác
    // đăng nhập sau đó trên máy này sẽ bị dẫn tới home_id của tài khoản CŨ
    // (không khớp user_id mới nên không tải được gì, coi như vào ngõ cụt).
    setLastActiveHomeId(null);
    // Xóa luôn phiên "đang hỗ trợ nhà của ai" (nếu tài khoản vừa đăng xuất
    // là 1 thầu được mời) — activeAs lưu riêng, không bị resetDemo() đụng
    // tới. Không xóa sẽ khiến tài khoản đăng nhập SAU trên cùng máy bị
    // CloudSyncManager đồng bộ nhầm vào nhà của chủ cũ (activeAs.ownerUserId).
    clearActiveAs();
    // Xóa sạch dữ liệu trên máy khi đăng xuất — dữ liệu thật vẫn an toàn trên
    // tài khoản Google (Supabase), tránh để lại dữ liệu "lạ" có thể bị đẩy
    // nhầm lên tài khoản khác nếu đăng nhập tài khoản mới trên máy này sau đó.
    resetDemo();
    notify.success("Đã đăng xuất");
  };
}

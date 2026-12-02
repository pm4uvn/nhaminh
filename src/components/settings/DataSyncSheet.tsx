"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { RotateCcw } from "lucide-react";
import { Sheet } from "@/components/ui/Sheet";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { useAppStore } from "@/lib/store";
import { useAuthStore } from "@/lib/auth-store";
import { useCollaborationStore } from "@/lib/collaboration-store";
import { useMyHomesStore } from "@/lib/my-homes-store";
import { useSyncStatusStore } from "@/lib/sync-status-store";
import { clearLastSyncedUserId, stopCloudSync } from "@/lib/cloud-sync";
import { deleteHome } from "@/lib/my-homes";
import { signOutUser } from "@/lib/supabase-client";
import { notify } from "@/lib/toast";

export function DataSyncSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const authUser = useAuthStore((s) => s.user);
  const homeProfile = useAppStore((s) => s.homeProfile);
  const resetDemo = useAppStore((s) => s.resetDemo);
  const clearActiveAs = useCollaborationStore((s) => s.clearActiveAs);
  const setLastActiveHomeId = useMyHomesStore((s) => s.setLastActiveHomeId);
  const isSyncing = useSyncStatusStore((s) => s.isSyncing);
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <>
      <Sheet open={open} onClose={onClose} title="Dữ liệu & đồng bộ">
        <div className="pt-1 space-y-4">
          <p className="text-sm text-text-secondary leading-relaxed">
            {authUser
              ? "Dữ liệu được lưu ngay trên thiết bị này, đồng thời tự động đồng bộ lên tài khoản Google đã đăng nhập mỗi khi có thay đổi — mở trên thiết bị khác, đăng nhập cùng tài khoản là thấy lại đầy đủ."
              : "Toàn bộ dữ liệu chỉ được lưu trên thiết bị này, không đồng bộ lên máy chủ nào."}
          </p>
          {authUser && isSyncing && (
            <p className="text-xs text-primary font-medium">Đang đồng bộ...</p>
          )}

          <Button variant="danger" className="w-full" onClick={() => setConfirmReset(true)}>
            <RotateCcw size={16} /> Xóa toàn bộ dữ liệu
          </Button>
        </div>
      </Sheet>

      <ConfirmDialog
        open={confirmReset}
        title="Đặt lại toàn bộ dữ liệu?"
        description={
          authUser
            ? "Xóa vĩnh viễn toàn bộ dữ liệu ngôi nhà này trên cả thiết bị này LẪN tài khoản Google (cloud), rồi đăng xuất. Không thể hoàn tác."
            : "Mọi thông tin về ngôi nhà, chi phí, nhật ký, tài liệu và vật liệu sẽ bị xóa."
        }
        confirmLabel="Đặt lại"
        onCancel={() => setConfirmReset(false)}
        onConfirm={async () => {
          if (authUser && homeProfile) {
            stopCloudSync();
            const ok = await deleteHome(homeProfile.id);
            if (!ok) {
              notify.error("Không xóa được dữ liệu trên cloud — kiểm tra mạng rồi thử lại.");
              return;
            }
            await signOutUser();
          }
          resetDemo();
          clearActiveAs();
          clearLastSyncedUserId();
          setLastActiveHomeId(null);
          setConfirmReset(false);
          onClose();
          router.replace("/onboarding");
        }}
      />
    </>
  );
}

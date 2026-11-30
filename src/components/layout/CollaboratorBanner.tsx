"use client";

import { useRouter } from "next/navigation";
import { HardHat, LogOut } from "lucide-react";
import { useAppStore } from "@/lib/store";
import { useCollaborationStore } from "@/lib/collaboration-store";
import { clearLastSyncedUserId } from "@/lib/cloud-sync";

/** Hiện khi phiên hiện tại đang hỗ trợ nhà của người khác (xem lib/collaboration.ts) — luôn nhắc rõ đang không xem dữ liệu của chính mình. */
export function CollaboratorBanner() {
  const router = useRouter();
  const activeAs = useCollaborationStore((s) => s.activeAs);
  const clearActiveAs = useCollaborationStore((s) => s.clearActiveAs);
  const resetDemo = useAppStore((s) => s.resetDemo);
  const homeProfile = useAppStore((s) => s.homeProfile);
  const stages = useAppStore((s) => s.stages);

  if (!activeAs) return null;

  const scopeNames = activeAs.stageIds.length > 0
    ? stages.filter((s) => activeAs.stageIds.includes(s.id)).map((s) => s.name)
    : [];

  return (
    <div className="sticky top-0 z-30 flex items-center gap-2 bg-primary px-4 py-2.5 text-white text-sm">
      <HardHat size={16} className="shrink-0" />
      <span className="flex-1 min-w-0 truncate">
        Đang hỗ trợ: <strong>{homeProfile?.name ?? "ngôi nhà này"}</strong>
        {scopeNames.length > 0 && <> · {scopeNames.join(", ")}</>}
      </span>
      <button
        type="button"
        onClick={() => {
          // QUAN TRỌNG: xóa dữ liệu local (đang là dữ liệu của CHỦ NHÀ,
          // không phải của mình) TRƯỚC khi rời chế độ hỗ trợ — nếu không,
          // CloudSyncManager sẽ tưởng nhầm dữ liệu còn sót lại trên máy là
          // của chính tài khoản mình và cố đẩy lên, có thể đụng độ với nhà
          // thật của chủ nhà (id trùng, khác user_id — insert sẽ lỗi nhưng
          // vẫn để lại trạng thái local sai và "nhà gần nhất" bị ghi nhầm).
          clearActiveAs();
          clearLastSyncedUserId();
          resetDemo();
          router.replace("/home");
        }}
        className="shrink-0 flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-1 text-xs font-medium"
      >
        <LogOut size={12} /> Thoát
      </button>
    </div>
  );
}

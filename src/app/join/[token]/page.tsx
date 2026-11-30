"use client";

import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, AlertTriangle, HardHat } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useAuthStore } from "@/lib/auth-store";
import { useAppStore } from "@/lib/store";
import { useCollaborationStore } from "@/lib/collaboration-store";
import { acceptContractorInvite } from "@/lib/collaboration";
import {
  COLLABORATOR_WRITE_TABLES,
  pullAppData,
  setLastSyncedUserId,
  startCloudSync,
} from "@/lib/cloud-sync";

type Status = "working" | "ok" | "error";

/**
 * Trang thầu mở ra khi quét mã QR mời tham gia nhà (xem lib/collaboration.ts).
 * AuthGate (layout gốc) đã đảm bảo người xem trang này đã đăng nhập Google
 * trước khi tới đây. Tự kéo + nạp dữ liệu nhà của chủ nhà TRƯỚC KHI chuyển
 * hướng vào /home — tránh AppShell nhìn thấy dữ liệu local rỗng (chưa
 * onboarding) và tự đá qua /onboarding trước khi dữ liệu thật kịp tải về.
 */
export default function JoinInvitePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = use(params);
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const loadRemoteState = useAppStore((s) => s.loadRemoteState);
  const setActiveAs = useCollaborationStore((s) => s.setActiveAs);

  const [status, setStatus] = useState<Status>("working");
  const [message, setMessage] = useState("");
  const [homeName, setHomeName] = useState("");
  const [scopeLabel, setScopeLabel] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;

    (async () => {
      const result = await acceptContractorInvite(token);
      if (!result.ok) {
        setStatus("error");
        setMessage(result.message);
        return;
      }

      setActiveAs({
        ownerUserId: result.ownerUserId,
        homeId: result.homeId,
        contactId: result.contactId,
        contactName: result.contactName,
        stageIds: result.stageIds,
        roomIds: result.roomIds,
        sections: result.sections,
      });

      const remote = await pullAppData(result.ownerUserId, result.homeId);
      if (!remote) {
        setStatus("error");
        setMessage("Chủ nhà chưa đồng bộ dữ liệu lên app, thử lại sau nhé.");
        return;
      }

      loadRemoteState(remote);
      setLastSyncedUserId(`${user!.id}:${result.ownerUserId}:${result.homeId}`);
      startCloudSync(result.ownerUserId, result.homeId, undefined, COLLABORATOR_WRITE_TABLES);

      setHomeName(remote.homeProfile?.name ?? "ngôi nhà này");
      if (result.stageIds.length > 0) {
        const names = remote.stages
          .filter((s) => result.stageIds.includes(s.id))
          .map((s) => s.name);
        if (names.length > 0) setScopeLabel(`Giai đoạn: ${names.join(", ")}`);
      }
      setStatus("ok");
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- chỉ chạy 1 lần khi đã có user, không phụ thuộc getAppStateSnapshot (không dùng ở đây)
  }, [user, token]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-5 bg-background px-6 text-center">
      {status === "working" && (
        <>
          <div className="h-12 w-12 rounded-full border-2 border-primary border-t-transparent animate-spin" />
          <p className="text-sm text-text-secondary">Đang xử lý lời mời...</p>
        </>
      )}

      {status === "ok" && (
        <>
          <div className="h-16 w-16 rounded-full bg-success/10 text-success flex items-center justify-center">
            <CheckCircle2 size={32} />
          </div>
          <div>
            <h1 className="text-lg font-semibold mb-1">Đã tham gia hỗ trợ &quot;{homeName}&quot;</h1>
            <p className="text-sm text-text-secondary max-w-xs">
              Bạn có thể xem tiến độ và tự thêm Nhật ký, Bằng chứng cho nhà này.
            </p>
            {scopeLabel && (
              <p className="text-xs text-primary-dark bg-primary-light rounded-full px-3 py-1 mt-2 inline-block">
                {scopeLabel}
              </p>
            )}
          </div>
          <Button onClick={() => router.replace("/home")}>
            <HardHat size={16} /> Vào app
          </Button>
        </>
      )}

      {status === "error" && (
        <>
          <div className="h-16 w-16 rounded-full bg-danger/10 text-danger flex items-center justify-center">
            <AlertTriangle size={32} />
          </div>
          <div>
            <h1 className="text-lg font-semibold mb-1">Không tham gia được</h1>
            <p className="text-sm text-text-secondary max-w-xs">{message}</p>
          </div>
          <Button variant="outline" onClick={() => router.replace("/home")}>
            Về trang chủ
          </Button>
        </>
      )}
    </div>
  );
}

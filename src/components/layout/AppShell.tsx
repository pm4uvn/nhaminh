"use client";

import { ReactNode, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAppStore, useStoreHydrated } from "@/lib/store";
import { useSyncStatusStore } from "@/lib/sync-status-store";
import { BottomNavigation } from "./BottomNavigation";
import { CollaboratorBanner } from "./CollaboratorBanner";
import { GlossaryTermSheet } from "@/components/glossary/GlossaryTermSheet";

export function AppShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  // Phải đợi dữ liệu persisted (localStorage) khôi phục xong rồi mới được
  // đọc onboardingDone — nếu không, mọi lần tải trang đều có 1 khoảnh khắc
  // onboardingDone=false "giả" (giá trị mặc định lúc chưa khôi phục xong),
  // khiến người dùng ĐÃ CÓ dữ liệu vẫn bị đá nhầm vào Onboarding.
  const hydrated = useStoreHydrated();
  // Và còn phải đợi CloudSyncManager thử kéo dữ liệu từ Supabase về XONG
  // (isSyncing=false) — local vừa khôi phục có thể vẫn rỗng (máy mới/tài
  // khoản vừa đổi), nhưng dữ liệu thật trên Supabase có thể sắp về tới. Nếu
  // kết luận "chưa có dữ liệu" ngay khi local còn rỗng mà chưa kịp đồng bộ,
  // người dùng sẽ bị đẩy nhầm vào Onboarding dù tài khoản đã có sẵn nhà.
  const isSyncing = useSyncStatusStore((s) => s.isSyncing);
  const onboardingDone = useAppStore((s) => s.onboardingDone);
  const waiting = !hydrated || isSyncing;

  useEffect(() => {
    if (!waiting && !onboardingDone) {
      router.replace("/onboarding");
    }
  }, [waiting, onboardingDone, router]);

  if (waiting || !onboardingDone) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="h-10 w-10 rounded-full border-2 border-primary border-t-transparent animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <CollaboratorBanner />
      <div className="flex-1 mx-auto w-full max-w-md pb-28">{children}</div>
      <BottomNavigation />
      <GlossaryTermSheet />
    </div>
  );
}

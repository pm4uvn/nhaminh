"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAppStore, useStoreHydrated } from "@/lib/store";
import { useSyncStatusStore } from "@/lib/sync-status-store";

export default function RootPage() {
  const router = useRouter();
  // Phải đợi khôi phục xong dữ liệu đã lưu (useStoreHydrated) VÀ đợi
  // CloudSyncManager thử kéo dữ liệu từ Supabase xong (isSyncing=false)
  // trước khi đọc onboardingDone — nếu không, trang này sẽ đẩy nhầm người
  // dùng ĐÃ CÓ dữ liệu (trên Supabase, chỉ là chưa kịp tải về) vào Onboarding.
  const hydrated = useStoreHydrated();
  const isSyncing = useSyncStatusStore((s) => s.isSyncing);
  const onboardingDone = useAppStore((s) => s.onboardingDone);

  useEffect(() => {
    if (!hydrated || isSyncing) return;
    router.replace(onboardingDone ? "/home" : "/onboarding");
  }, [hydrated, isSyncing, onboardingDone, router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="h-10 w-10 rounded-full border-2 border-primary border-t-transparent animate-spin" />
    </div>
  );
}

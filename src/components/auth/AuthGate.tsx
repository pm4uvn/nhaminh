"use client";

import { ReactNode, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { HardHat, NotebookPen, Wallet, ShieldCheck } from "lucide-react";
import Image from "next/image";
import { useAuthStore } from "@/lib/auth-store";
import { signInWithGoogle, isSupabaseConfigured } from "@/lib/supabase-client";
import { CloudSyncManager } from "./CloudSyncManager";
import { GoogleIcon } from "./GoogleIcon";
import { Button } from "@/components/ui/Button";
import { notify } from "@/lib/toast";

const HIGHLIGHTS = [
  { icon: HardHat, text: "Theo dõi tiến độ từng hạng mục" },
  { icon: Wallet, text: "Quản lý chi phí, không lo vượt ngân sách" },
  { icon: NotebookPen, text: "Nhật ký công trình kèm hình ảnh" },
];

/**
 * Bắt buộc đăng nhập Google trước khi dùng app — mount ở layout gốc nên áp
 * dụng cho mọi route, trừ link chia sẻ công khai /share/... (người xem link
 * không nhất thiết có tài khoản).
 */
export function AuthGate({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const init = useAuthStore((s) => s.init);
  const user = useAuthStore((s) => s.user);
  const ready = useAuthStore((s) => s.ready);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    init();
  }, [init]);

  if (pathname?.startsWith("/share/")) {
    return <>{children}</>;
  }

  if (!ready) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="h-10 w-10 rounded-full border-2 border-primary border-t-transparent animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="relative min-h-screen flex flex-col items-center justify-center gap-9 bg-background px-6 py-10 overflow-hidden">
        {/* Hoạ tiết tròn mờ trang trí — đặt cố định theo viewport, không đẩy
            layout nên không tạo khoảng trống lệch khi nội dung được canh giữa. */}
        <div className="absolute -top-16 -right-16 h-44 w-44 rounded-full bg-terracotta/10" />
        <div className="absolute bottom-10 -left-16 h-32 w-32 rounded-full bg-primary-light" />

        <div className="relative flex flex-col items-center gap-2">
          <Image
            src="/logo-nhaminh.png"
            alt="Nhà Mình"
            width={1536}
            height={1024}
            priority
            className="h-24 w-auto object-contain"
          />
          <p className="text-sm text-text-secondary">Người bạn đồng hành xây nhà của bạn</p>
        </div>

        <ul className="relative flex flex-col gap-3 w-full max-w-sm">
          {HIGHLIGHTS.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-center gap-3 rounded-2xl bg-surface border border-border px-4 py-3">
              <div className="h-9 w-9 rounded-xl bg-primary-light text-primary-dark flex items-center justify-center shrink-0">
                <Icon size={18} />
              </div>
              <span className="text-sm font-medium text-text-primary">{text}</span>
            </li>
          ))}
        </ul>

        <div className="relative flex flex-col items-center gap-3 w-full max-w-sm">
          <Button
            size="lg"
            className="w-full"
            disabled={loading}
            onClick={async () => {
              setLoading(true);
              const error = await signInWithGoogle(window.location.href);
              if (error) {
                notify.error(error);
                setLoading(false);
              }
            }}
          >
            <GoogleIcon /> Đăng nhập bằng Google
          </Button>
          <p className="flex items-center gap-1.5 text-xs text-text-secondary">
            <ShieldCheck size={14} className="text-primary shrink-0" />
            Dữ liệu của bạn được bảo mật và chỉ bạn truy cập được
          </p>
          {!isSupabaseConfigured() && (
            <p className="text-xs text-text-secondary max-w-xs text-center">
              Chưa cấu hình Supabase — xem hướng dẫn trong file .env.example để bật đăng nhập Google.
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <>
      <CloudSyncManager />
      {children}
    </>
  );
}

"use client";

import { useState } from "react";
import { LogOut, UserRound } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { GoogleIcon } from "./GoogleIcon";
import { useAuthStore } from "@/lib/auth-store";
import { useSignOut } from "@/lib/use-sign-out";
import { signInWithGoogle } from "@/lib/supabase-client";
import { notify } from "@/lib/toast";

export function AccountCard() {
  const user = useAuthStore((s) => s.user);
  const signOut = useSignOut();
  const [loading, setLoading] = useState(false);
  const [confirmSignOut, setConfirmSignOut] = useState(false);

  const handleSignIn = async () => {
    setLoading(true);
    const error = await signInWithGoogle(`${window.location.origin}/settings`);
    if (error) {
      notify.error(error);
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    setConfirmSignOut(false);
  };

  if (!user) {
    return (
      <Card className="p-4">
        <div className="flex items-center gap-3 mb-3">
          <div className="h-11 w-11 rounded-2xl bg-primary-light text-primary-dark flex items-center justify-center shrink-0">
            <UserRound size={20} />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-[15px]">Tài khoản</p>
            <p className="text-xs text-text-secondary">
              Đăng nhập để đồng bộ dữ liệu giữa nhiều thiết bị
            </p>
          </div>
        </div>
        <Button
          variant="outline"
          className="w-full"
          disabled={loading}
          onClick={handleSignIn}
        >
          <GoogleIcon /> Đăng nhập bằng Google
        </Button>
      </Card>
    );
  }

  return (
    <>
      <Card className="p-4">
        <div className="flex items-center gap-3 mb-3">
          {user.avatarUrl ? (
            <img src={user.avatarUrl} alt="" className="h-11 w-11 rounded-2xl shrink-0 object-cover" />
          ) : (
            <div className="h-11 w-11 rounded-2xl bg-primary-light text-primary-dark flex items-center justify-center shrink-0">
              <UserRound size={20} />
            </div>
          )}
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-[15px] truncate">{user.name ?? user.email}</p>
            <p className="text-xs text-text-secondary truncate">
              {user.email ?? "Đã đồng bộ dữ liệu lên tài khoản này"}
            </p>
          </div>
        </div>
        <Button variant="outline" className="w-full" onClick={() => setConfirmSignOut(true)}>
          <LogOut size={16} /> Đăng xuất
        </Button>
      </Card>

      <ConfirmDialog
        open={confirmSignOut}
        danger={false}
        title="Đăng xuất?"
        description="Mọi dữ liệu của bạn đã được lưu an toàn trên tài khoản Google này — chỉ cần đăng nhập lại bất cứ lúc nào để tiếp tục."
        confirmLabel="Đăng xuất"
        onCancel={() => setConfirmSignOut(false)}
        onConfirm={handleSignOut}
      />
    </>
  );
}

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { useAppStore } from "@/lib/store";
import { formatCurrency, formatDate } from "@/lib/format";
import {
  RotateCcw,
  Home,
  Info,
  BookOpenText,
  ChevronRight,
  MapPin,
  ScrollText,
  Landmark,
  Building2,
} from "lucide-react";
import { GlossaryListSheet } from "@/components/glossary/GlossaryListSheet";
import { LocationPickerSheet } from "@/components/map/LocationPickerSheet";
import { GeminiKeyCard } from "@/components/settings/GeminiKeyCard";
import { WatermarkSettingsCard } from "@/components/settings/WatermarkSettingsCard";
import { BankAccountsSheet } from "@/components/settings/BankAccountsSheet";
import { AccountCard } from "@/components/auth/AccountCard";
import { useAuthStore } from "@/lib/auth-store";
import { useCollaborationStore } from "@/lib/collaboration-store";
import { useMyHomesStore } from "@/lib/my-homes-store";
import { clearLastSyncedUserId } from "@/lib/cloud-sync";

const TYPE_LABEL: Record<string, string> = {
  new: "Xây nhà mới",
  renovate: "Sửa chữa / cải tạo",
  interior: "Hoàn thiện nội thất",
};

export default function SettingsPage() {
  const router = useRouter();
  const authUser = useAuthStore((s) => s.user);
  const homeProfile = useAppStore((s) => s.homeProfile);
  const resetDemo = useAppStore((s) => s.resetDemo);
  const clearActiveAs = useCollaborationStore((s) => s.clearActiveAs);
  const setLastActiveHomeId = useMyHomesStore((s) => s.setLastActiveHomeId);
  const [confirmReset, setConfirmReset] = useState(false);
  const [glossaryOpen, setGlossaryOpen] = useState(false);
  const [locationOpen, setLocationOpen] = useState(false);
  const [bankAccountsOpen, setBankAccountsOpen] = useState(false);

  return (
    <div className="pb-6">
      <PageHeader title="Cài đặt" onBack />

      <div className="px-5 space-y-5">
        <AccountCard />

        {authUser && (
          <button
            onClick={() => router.push("/account")}
            className="w-full flex items-center gap-3 bg-surface border border-border rounded-2xl p-4 text-left"
          >
            <div className="h-11 w-11 rounded-2xl bg-primary-light text-primary-dark flex items-center justify-center shrink-0">
              <Building2 size={20} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-[15px]">Tài khoản của tôi</p>
              <p className="text-xs text-text-secondary">Quản lý nhiều ngôi nhà đang xây</p>
            </div>
            <ChevronRight size={18} className="text-text-secondary shrink-0" />
          </button>
        )}

        <Card className="p-4">
          <div className="flex items-center gap-3 mb-4">
            <div className="h-11 w-11 rounded-2xl bg-primary-light text-primary-dark flex items-center justify-center">
              <Home size={20} />
            </div>
            <div>
              <p className="font-semibold text-[15px]">{homeProfile?.name}</p>
              <p className="text-xs text-text-secondary">
                {homeProfile ? TYPE_LABEL[homeProfile.type] : ""}
              </p>
            </div>
          </div>
          <div className="space-y-2.5 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-text-secondary">Ngân sách dự kiến</span>
              <span className="font-medium tabular-nums">
                {formatCurrency(homeProfile?.budget ?? 0)}
              </span>
            </div>
            {homeProfile?.startDate && (
              <div className="flex items-center justify-between">
                <span className="text-text-secondary">Ngày bắt đầu</span>
                <span className="font-medium">{formatDate(homeProfile.startDate)}</span>
              </div>
            )}
          </div>
        </Card>

        <button
          onClick={() => setLocationOpen(true)}
          className="w-full flex items-center gap-3 bg-surface border border-border rounded-2xl p-4 text-left"
        >
          <div className="h-11 w-11 rounded-2xl bg-primary-light text-primary-dark flex items-center justify-center shrink-0">
            <MapPin size={20} />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-[15px]">Vị trí ngôi nhà</p>
            <p className="text-xs text-text-secondary truncate">
              {homeProfile?.location?.address ??
                (homeProfile?.location
                  ? `${homeProfile.location.lat.toFixed(4)}, ${homeProfile.location.lng.toFixed(4)}`
                  : "Chưa chọn — thêm để xem dự báo thời tiết")}
            </p>
          </div>
          <ChevronRight size={18} className="text-text-secondary shrink-0" />
        </button>

        <button
          onClick={() => router.push("/profile/charter")}
          className="w-full flex items-center gap-3 bg-surface border border-border rounded-2xl p-4 text-left"
        >
          <div className="h-11 w-11 rounded-2xl bg-primary-light text-primary-dark flex items-center justify-center shrink-0">
            <ScrollText size={20} />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-[15px]">Kế hoạch ngôi nhà</p>
            <p className="text-xs text-text-secondary truncate">Thông tin, mục tiêu, quy mô, các giai đoạn</p>
          </div>
          <ChevronRight size={18} className="text-text-secondary shrink-0" />
        </button>

        <button
          onClick={() => setGlossaryOpen(true)}
          className="w-full flex items-center gap-3 bg-surface border border-border rounded-2xl p-4 text-left"
        >
          <div className="h-11 w-11 rounded-2xl bg-primary-light text-primary-dark flex items-center justify-center shrink-0">
            <BookOpenText size={20} />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-[15px]">Từ điển xây nhà</p>
            <p className="text-xs text-text-secondary">Giải nghĩa thuật ngữ xây dựng dễ hiểu</p>
          </div>
          <ChevronRight size={18} className="text-text-secondary shrink-0" />
        </button>

        <button
          onClick={() => setBankAccountsOpen(true)}
          className="w-full flex items-center gap-3 bg-surface border border-border rounded-2xl p-4 text-left"
        >
          <div className="h-11 w-11 rounded-2xl bg-primary-light text-primary-dark flex items-center justify-center shrink-0">
            <Landmark size={20} />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-[15px]">🏦 Tài khoản ngân hàng</p>
            <p className="text-xs text-text-secondary truncate">Theo dõi dòng tiền chi qua từng tài khoản</p>
          </div>
          <ChevronRight size={18} className="text-text-secondary shrink-0" />
        </button>

        <WatermarkSettingsCard />

        <GeminiKeyCard />

        <Card className="p-4">
          <div className="flex items-start gap-3 mb-3">
            <Info size={18} className="text-text-secondary mt-0.5 shrink-0" />
            <p className="text-sm text-text-secondary leading-relaxed">
              {authUser
                ? "Dữ liệu được lưu trên thiết bị này và đồng bộ lên tài khoản Google đã đăng nhập."
                : "Toàn bộ dữ liệu được lưu trên thiết bị của bạn, không đồng bộ lên máy chủ nào."}
            </p>
          </div>
        </Card>

        <Button variant="danger" className="w-full" onClick={() => setConfirmReset(true)}>
          <RotateCcw size={16} /> Xóa toàn bộ dữ liệu
        </Button>
      </div>

      <ConfirmDialog
        open={confirmReset}
        title="Đặt lại toàn bộ dữ liệu?"
        description="Mọi thông tin về ngôi nhà, chi phí, nhật ký, tài liệu và vật liệu sẽ bị xóa."
        confirmLabel="Đặt lại"
        onCancel={() => setConfirmReset(false)}
        onConfirm={() => {
          resetDemo();
          clearActiveAs();
          clearLastSyncedUserId();
          setLastActiveHomeId(null);
          setConfirmReset(false);
          router.replace("/onboarding");
        }}
      />

      <GlossaryListSheet open={glossaryOpen} onClose={() => setGlossaryOpen(false)} />
      <LocationPickerSheet open={locationOpen} onClose={() => setLocationOpen(false)} />
      <BankAccountsSheet open={bankAccountsOpen} onClose={() => setBankAccountsOpen(false)} />
    </div>
  );
}

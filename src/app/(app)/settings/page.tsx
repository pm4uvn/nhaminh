"use client";

import { useState, ReactNode } from "react";
import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/Card";
import { useAppStore } from "@/lib/store";
import { formatCurrency, formatDate } from "@/lib/format";
import {
  Home,
  BookOpenText,
  ChevronRight,
  MapPin,
  ScrollText,
  Building2,
  ImageDown,
  KeyRound,
  UserRound,
  DatabaseZap,
  Pencil,
  Ruler,
} from "lucide-react";
import { GlossaryListSheet } from "@/components/glossary/GlossaryListSheet";
import { LocationPickerSheet } from "@/components/map/LocationPickerSheet";
import { WatermarkSettingsSheet, WATERMARK_PRESET_OPTIONS } from "@/components/settings/WatermarkSettingsSheet";
import { AssistantSettingsSheet } from "@/components/settings/AssistantSettingsSheet";
import { AccountDetailSheet } from "@/components/settings/AccountDetailSheet";
import { DataSyncSheet } from "@/components/settings/DataSyncSheet";
import { BasicInfoSheet } from "@/components/charter/BasicInfoSheet";
import { useAuthStore } from "@/lib/auth-store";
import { useGeminiKeyStore } from "@/lib/gemini-key-store";
import { useWatermarkSettingsStore } from "@/lib/watermark-settings-store";

const TYPE_LABEL: Record<string, string> = {
  new: "Xây nhà mới",
  renovate: "Sửa chữa / cải tạo",
  interior: "Hoàn thiện nội thất",
};

/** 1 hàng điều hướng bên trong nhóm — không tự vẽ viền/bo góc riêng, dựa vào
 * `divide-y` của Card cha để tạo đường kẻ phân cách giữa các hàng. */
function SettingsRow({
  icon,
  label,
  value,
  onClick,
}: {
  icon: ReactNode;
  label: string;
  value?: string;
  onClick: () => void;
}) {
  return (
    <button onClick={onClick} className="w-full flex items-center gap-3 p-4 text-left">
      <div className="h-11 w-11 rounded-2xl bg-primary-light text-primary-dark flex items-center justify-center shrink-0">
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-[15px] truncate">{label}</p>
        {value && <p className="text-xs text-text-secondary truncate">{value}</p>}
      </div>
      <ChevronRight size={18} className="text-text-secondary shrink-0" />
    </button>
  );
}

export default function SettingsPage() {
  const router = useRouter();
  const authUser = useAuthStore((s) => s.user);
  const homeProfile = useAppStore((s) => s.homeProfile);
  const geminiApiKey = useGeminiKeyStore((s) => s.apiKey);
  const watermarkPreset = useWatermarkSettingsStore((s) => s.preset);

  const [glossaryOpen, setGlossaryOpen] = useState(false);
  const [locationOpen, setLocationOpen] = useState(false);
  const [editBasicInfoOpen, setEditBasicInfoOpen] = useState(false);
  const [watermarkOpen, setWatermarkOpen] = useState(false);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [accountDetailOpen, setAccountDetailOpen] = useState(false);
  const [dataSyncOpen, setDataSyncOpen] = useState(false);

  const presetLabel = WATERMARK_PRESET_OPTIONS.find((o) => o.value === watermarkPreset)?.label;
  const locationValue =
    homeProfile?.location?.address ??
    (homeProfile?.location
      ? `${homeProfile.location.lat.toFixed(4)}, ${homeProfile.location.lng.toFixed(4)}`
      : "Chưa thiết lập");

  return (
    <div className="pb-6">
      <PageHeader title="Cài đặt" onBack />

      <div className="px-5 space-y-5">
        {/* Công trình của tôi */}
        <Card className="overflow-hidden">
          <div className="divide-y divide-border">
            <div className="p-4">
              <div className="flex items-center gap-3 mb-4">
                <div className="h-11 w-11 rounded-2xl bg-primary-light text-primary-dark flex items-center justify-center shrink-0">
                  <Home size={20} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-[15px] truncate">{homeProfile?.name}</p>
                  <p className="text-xs text-text-secondary">
                    {homeProfile ? TYPE_LABEL[homeProfile.type] : ""}
                  </p>
                </div>
                <button
                  onClick={() => setEditBasicInfoOpen(true)}
                  className="text-text-secondary shrink-0 p-1.5 -m-1.5"
                  aria-label="Chỉnh sửa thông tin công trình"
                >
                  <Pencil size={16} />
                </button>
              </div>
              <div className="space-y-2.5 text-sm">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-text-secondary">Ngân sách dự kiến</span>
                  <span className="font-medium tabular-nums text-right">
                    {formatCurrency(homeProfile?.budget ?? 0)}
                  </span>
                </div>
                {homeProfile?.startDate && (
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-text-secondary">Ngày bắt đầu</span>
                    <span className="font-medium">{formatDate(homeProfile.startDate)}</span>
                  </div>
                )}
              </div>
            </div>

            {authUser && (
              <SettingsRow
                icon={<Building2 size={20} />}
                label="Quản lý công trình"
                value="Chuyển đổi, thêm hoặc xóa các công trình đang xây"
                onClick={() => router.push("/account")}
              />
            )}

            <SettingsRow
              icon={<MapPin size={20} />}
              label="Vị trí ngôi nhà"
              value={locationValue}
              onClick={() => setLocationOpen(true)}
            />

            <SettingsRow
              icon={<ScrollText size={20} />}
              label="Kế hoạch ngôi nhà"
              value="Thông tin, mục tiêu, quy mô, các giai đoạn"
              onClick={() => router.push("/profile/charter")}
            />
          </div>
        </Card>

        {/* Tùy chọn */}
        <Card className="overflow-hidden">
          <div className="divide-y divide-border">
            <SettingsRow
              icon={<ImageDown size={20} />}
              label="Dấu đóng trên ảnh"
              value={presetLabel}
              onClick={() => setWatermarkOpen(true)}
            />
            <SettingsRow
              icon={<KeyRound size={20} />}
              label="Trợ lý AI"
              value={geminiApiKey ? "Đã lưu khóa API" : "Chưa thiết lập"}
              onClick={() => setAssistantOpen(true)}
            />
          </div>
        </Card>

        {/* Tài khoản & dữ liệu */}
        <Card className="overflow-hidden">
          <div className="divide-y divide-border">
            <SettingsRow
              icon={<UserRound size={20} />}
              label="Hồ sơ của tôi"
              value={authUser?.email ?? "Chưa đăng nhập"}
              onClick={() => setAccountDetailOpen(true)}
            />
            <SettingsRow
              icon={<DatabaseZap size={20} />}
              label="Dữ liệu & đồng bộ"
              value={authUser ? "Đồng bộ với tài khoản Google" : "Chỉ lưu trên thiết bị này"}
              onClick={() => setDataSyncOpen(true)}
            />
          </div>
        </Card>

        {/* Tiện ích */}
        <Card className="overflow-hidden">
          <div className="divide-y divide-border">
            <SettingsRow
              icon={<Ruler size={20} />}
              label="Đo nhanh bằng camera"
              value="Đo 1 đoạn trên vách bằng AR hoặc nhập tay"
              onClick={() => router.push("/tools/measure")}
            />
            <SettingsRow
              icon={<BookOpenText size={20} />}
              label="Từ điển xây nhà"
              value="Giải nghĩa thuật ngữ xây dựng dễ hiểu"
              onClick={() => setGlossaryOpen(true)}
            />
          </div>
        </Card>
      </div>

      <GlossaryListSheet open={glossaryOpen} onClose={() => setGlossaryOpen(false)} />
      <LocationPickerSheet open={locationOpen} onClose={() => setLocationOpen(false)} />
      <BasicInfoSheet open={editBasicInfoOpen} onClose={() => setEditBasicInfoOpen(false)} />
      <WatermarkSettingsSheet open={watermarkOpen} onClose={() => setWatermarkOpen(false)} />
      <AssistantSettingsSheet open={assistantOpen} onClose={() => setAssistantOpen(false)} />
      <AccountDetailSheet open={accountDetailOpen} onClose={() => setAccountDetailOpen(false)} />
      <DataSyncSheet open={dataSyncOpen} onClose={() => setDataSyncOpen(false)} />
    </div>
  );
}

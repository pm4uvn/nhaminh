"use client";

import { useEffect, useState } from "react";
import { Sheet } from "@/components/ui/Sheet";
import { useWatermarkSettingsStore, WatermarkPreset } from "@/lib/watermark-settings-store";
import { applyWatermark, getCurrentLocation } from "@/lib/watermark";
import { cn } from "@/lib/utils";

export const WATERMARK_PRESET_OPTIONS: { value: WatermarkPreset; label: string; description: string }[] = [
  { value: "minimal", label: "Tối giản", description: "Chỉ logo, giờ và ngày" },
  { value: "standard", label: "Tiêu chuẩn", description: "Thêm tên nhà, địa chỉ, phòng/mô tả" },
  { value: "full", label: "Đầy đủ", description: "Như Tiêu chuẩn, tự bật thêm toạ độ GPS (có thể tắt riêng bên dưới)" },
];

/** Ảnh nền mẫu để xem trước dấu ảnh — chỉ 1 gradient tự vẽ, không phải ảnh
 * thật nào, không cần thêm asset nào vào repo. */
function createSampleBaseImage(): string {
  const canvas = document.createElement("canvas");
  canvas.width = 480;
  canvas.height = 600;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas.toDataURL("image/jpeg");
  const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
  gradient.addColorStop(0, "#7aa6a0");
  gradient.addColorStop(1, "#2f534d");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.92);
}

export function WatermarkSettingsSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const preset = useWatermarkSettingsStore((s) => s.preset);
  const setPreset = useWatermarkSettingsStore((s) => s.setPreset);
  const includeGps = useWatermarkSettingsStore((s) => s.includeGps);
  const setIncludeGps = useWatermarkSettingsStore((s) => s.setIncludeGps);

  const [location, setLocation] = useState<{ label?: string; lat: number; lng: number } | undefined>();
  const [locationChecked, setLocationChecked] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | undefined>();

  // Thử lấy vị trí thật 1 lần khi mở sheet — nếu trình duyệt/thiết bị không
  // cấp được quyền, bản xem trước tự nhiên không có dòng GPS dù công tắc
  // đang bật, đúng với hành vi thật khi chụp ảnh không có tín hiệu vị trí.
  useEffect(() => {
    if (!open) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reset trạng thái kiểm tra mỗi lần mở sheet
    setLocationChecked(false);
    getCurrentLocation().then((loc) => {
      setLocation(loc ?? undefined);
      setLocationChecked(true);
    });
  }, [open]);

  useEffect(() => {
    if (!open || !locationChecked) return;
    let cancelled = false;
    const base = createSampleBaseImage();
    applyWatermark(base, {
      locationLabel: location?.label,
      coords: location,
      extraLines: ["Phòng: Phòng khách"],
    }).then((url) => {
      if (!cancelled) setPreviewUrl(url);
    });
    return () => {
      cancelled = true;
    };
  }, [open, locationChecked, location, preset, includeGps]);

  return (
    <Sheet open={open} onClose={onClose} title="Dấu đóng trên ảnh">
      <div className="pt-1 space-y-4">
        <p className="text-sm text-text-secondary">
          Chọn lượng thông tin tự động đóng dấu lên ảnh chụp ở Nhật ký và Bằng chứng công trình.
        </p>

        {previewUrl && (
          <div className="rounded-2xl overflow-hidden border border-border">
            {/* eslint-disable-next-line @next/next/no-img-element -- ảnh xem trước là data URL tạo động, next/image không hỗ trợ tốt */}
            <img src={previewUrl} alt="Xem trước dấu ảnh" className="w-full h-52 object-cover" />
          </div>
        )}

        <div className="space-y-2">
          {WATERMARK_PRESET_OPTIONS.map((opt) => {
            const active = preset === opt.value;
            return (
              <button
                key={opt.value}
                onClick={() => {
                  setPreset(opt.value);
                  if (opt.value === "full") setIncludeGps(true);
                }}
                className={cn(
                  "w-full flex items-center justify-between gap-3 rounded-xl border px-3 py-2.5 text-left transition-colors",
                  active ? "border-primary bg-primary-light" : "border-border bg-surface"
                )}
              >
                <div>
                  <p className={cn("text-sm font-medium", active && "text-primary-dark")}>{opt.label}</p>
                  <p className="text-xs text-text-secondary">{opt.description}</p>
                </div>
                <div
                  className={cn(
                    "h-4 w-4 rounded-full border-2 shrink-0",
                    active ? "border-primary bg-primary" : "border-border"
                  )}
                />
              </button>
            );
          })}
        </div>

        <label className="flex items-center justify-between gap-3 rounded-xl border border-border bg-surface px-3.5 py-3">
          <div className="min-w-0">
            <p className="text-sm font-medium">Gắn toạ độ GPS</p>
            <p className="text-xs text-text-secondary mt-0.5">
              Thêm kinh độ/vĩ độ thật vào dấu ảnh khi thiết bị xác định được
            </p>
          </div>
          <input
            type="checkbox"
            checked={includeGps}
            onChange={(e) => setIncludeGps(e.target.checked)}
            className="h-5 w-5 shrink-0 accent-[var(--color-primary)]"
            aria-label="Gắn toạ độ GPS"
          />
        </label>
      </div>
    </Sheet>
  );
}

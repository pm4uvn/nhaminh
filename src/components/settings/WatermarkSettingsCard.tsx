"use client";

import { ImageDown } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { useWatermarkSettingsStore, WatermarkPreset } from "@/lib/watermark-settings-store";
import { cn } from "@/lib/utils";

const PRESET_OPTIONS: { value: WatermarkPreset; label: string; description: string }[] = [
  { value: "minimal", label: "Tối giản", description: "Chỉ logo, giờ và ngày" },
  { value: "standard", label: "Tiêu chuẩn", description: "Thêm tên nhà, địa chỉ, phòng/mô tả" },
  { value: "full", label: "Đầy đủ", description: "Thêm toạ độ GPS khi có" },
];

export function WatermarkSettingsCard() {
  const preset = useWatermarkSettingsStore((s) => s.preset);
  const setPreset = useWatermarkSettingsStore((s) => s.setPreset);

  return (
    <Card className="p-4">
      <div className="flex items-center gap-2 mb-3">
        <ImageDown size={18} className="text-text-secondary" />
        <p className="font-semibold text-[15px]">Đóng dấu ảnh (watermark)</p>
      </div>
      <p className="text-xs text-text-secondary mb-3">
        Chọn lượng thông tin đóng dấu lên ảnh nhật ký/bằng chứng thi công.
      </p>
      <div className="space-y-2">
        {PRESET_OPTIONS.map((opt) => {
          const active = preset === opt.value;
          return (
            <button
              key={opt.value}
              onClick={() => setPreset(opt.value)}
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
    </Card>
  );
}

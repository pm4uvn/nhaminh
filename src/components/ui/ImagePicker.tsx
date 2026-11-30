"use client";

import { useEffect, useRef, useState } from "react";
import { Camera, Loader2, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { applyWatermark, getCurrentLocation } from "@/lib/watermark";
import { useWatermarkSettingsStore, WatermarkPreset } from "@/lib/watermark-settings-store";

const PRESET_LABELS: Record<WatermarkPreset, string> = {
  minimal: "Tối giản",
  standard: "Tiêu chuẩn",
  full: "Đầy đủ",
};

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error("Không đọc được ảnh"));
    reader.readAsDataURL(file);
  });
}

export function ImagePicker({
  value,
  onChange,
  className,
  label = "Thêm ảnh",
  extraLines,
}: {
  value?: string;
  onChange: (dataUrl: string | undefined) => void;
  className?: string;
  label?: string;
  /** Các dòng phụ thêm vào watermark (vd "Phòng: ...", "Mô tả: ..."). Thường
   * chưa có sẵn lúc vừa chụp ảnh (người dùng điền ở field bên dưới) — khi
   * prop này đổi, ảnh đã chụp sẽ tự đóng dấu lại từ ảnh gốc đã lưu, không
   * cần chụp lại. */
  extraLines?: string[];
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [processing, setProcessing] = useState(false);
  const preset = useWatermarkSettingsStore((s) => s.preset);
  const setPreset = useWatermarkSettingsStore((s) => s.setPreset);
  const rawRef = useRef<{
    dataUrl: string;
    locationLabel?: string;
    coords?: { lat: number; lng: number };
    capturedAt: Date;
  } | null>(null);

  const handleFile = async (file: File) => {
    setProcessing(true);
    try {
      const raw = await readAsDataUrl(file);
      // Lấy vị trí hiện tại và đóng dấu lên ảnh trước khi lưu — tăng độ tin
      // cậy cho ảnh nhật ký/bằng chứng thi công, giống app "chấm công bằng
      // ảnh". Cả hai bước đều best-effort: nếu người dùng từ chối quyền vị
      // trí hoặc xử lý lỗi, vẫn dùng được ảnh gốc, không chặn thêm ảnh.
      const location = await getCurrentLocation();
      const capturedAt = new Date();
      rawRef.current = { dataUrl: raw, locationLabel: location?.label, coords: location, capturedAt };
      const stamped = await applyWatermark(raw, {
        locationLabel: location?.label,
        coords: location,
        extraLines,
        capturedAt,
      });
      onChange(stamped);
    } finally {
      setProcessing(false);
    }
  };

  // Khi các dòng phụ (phòng, mô tả...) hoặc chế độ watermark đổi SAU KHI đã
  // chụp ảnh, tự đóng dấu lại từ ảnh gốc đã lưu (giữ nguyên giờ chụp thật)
  // để watermark luôn khớp với lựa chọn cuối cùng.
  useEffect(() => {
    if (!rawRef.current) return;
    const { dataUrl, locationLabel, coords, capturedAt } = rawRef.current;
    applyWatermark(dataUrl, { locationLabel, coords, extraLines, capturedAt }).then(onChange);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- chỉ re-stamp khi extraLines/preset đổi, không phụ thuộc onChange/value
  }, [JSON.stringify(extraLines), preset]);

  const presetRow = (
    <div className="flex items-center gap-1.5 mt-2">
      <span className="text-xs text-text-secondary shrink-0">Đóng dấu:</span>
      {(Object.keys(PRESET_LABELS) as WatermarkPreset[]).map((p) => (
        <button
          key={p}
          type="button"
          onClick={() => setPreset(p)}
          className={cn(
            "px-2.5 py-1 rounded-full text-xs font-medium transition-colors",
            preset === p
              ? "bg-primary text-white"
              : "bg-surface-2 text-text-secondary hover:bg-border"
          )}
        >
          {PRESET_LABELS[p]}
        </button>
      ))}
    </div>
  );

  if (value) {
    return (
      <div>
        <div className={cn("relative rounded-2xl overflow-hidden h-40", className)}>
          {/* object-bottom: giữ phần đáy ảnh (có watermark thời gian/vị trí) luôn trong khung xem trước */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={value} alt="" className="w-full h-full object-cover object-bottom" />
          <button
            type="button"
            onClick={() => {
              rawRef.current = null;
              onChange(undefined);
            }}
            className="absolute top-2 right-2 h-8 w-8 rounded-full bg-black/50 text-white flex items-center justify-center"
            aria-label="Xóa ảnh"
          >
            <X size={16} />
          </button>
        </div>
        {presetRow}
      </div>
    );
  }

  return (
    <div>
      <button
        type="button"
        disabled={processing}
        onClick={() => inputRef.current?.click()}
        className={cn(
          "w-full h-40 rounded-2xl bg-surface-2 border border-dashed border-border flex flex-col items-center justify-center gap-2 text-text-secondary hover:bg-border/40 transition-colors disabled:opacity-70",
          className
        )}
      >
        {processing ? (
          <>
            <Loader2 size={24} className="animate-spin" />
            <span className="text-sm">Đang đóng dấu thời gian...</span>
          </>
        ) : (
          <>
            <Camera size={24} />
            <span className="text-sm">{label}</span>
          </>
        )}
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void handleFile(file);
            e.target.value = "";
          }}
        />
      </button>
      {presetRow}
    </div>
  );
}

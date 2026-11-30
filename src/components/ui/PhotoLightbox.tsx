"use client";

import { X } from "lucide-react";

/** Xem ảnh gốc, không bị crop — dùng khi khung hiển thị cố định chiều cao đã cắt bớt ảnh (vd mất phần watermark ở đáy ảnh chụp dọc). */
export function PhotoLightbox({
  src,
  open,
  onClose,
}: {
  src?: string;
  open: boolean;
  onClose: () => void;
}) {
  if (!open || !src) return null;

  return (
    <div
      className="fixed inset-0 z-[100] bg-black/90 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Đóng"
        className="absolute top-4 right-4 h-10 w-10 rounded-full bg-white/10 text-white flex items-center justify-center"
      >
        <X size={20} />
      </button>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt=""
        className="max-h-full max-w-full object-contain"
        onClick={(e) => e.stopPropagation()}
      />
    </div>
  );
}

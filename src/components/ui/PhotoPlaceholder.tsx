import { Camera, Image as ImageIcon, Maximize2 } from "lucide-react";
import { seedGradient, cn } from "@/lib/utils";

export function PhotoPlaceholder({
  seed,
  src,
  className,
  iconSize = 20,
  onExpand,
}: {
  seed?: string;
  src?: string;
  className?: string;
  iconSize?: number;
  /** Có — hiện nút "xem ảnh gốc" ở góc, mở ảnh đầy đủ không bị crop (vd xem được watermark bị cắt mất bởi khung cố định chiều cao). */
  onExpand?: () => void;
}) {
  if (src) {
    return (
      <div className={cn("relative", className)}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt=""
          draggable={false}
          // object-bottom: ảnh chụp từ ImagePicker/EvidenceFormSheet được đóng
          // dấu thời gian/vị trí ở SÁT ĐÁY ảnh gốc — neo khung hiển thị vào đáy
          // (cắt bớt phần trên nếu ảnh cao hơn khung) để watermark luôn lọt vào
          // vùng hiển thị, thay vì bị cắt mất bởi crop canh giữa mặc định.
          className="object-cover object-bottom w-full h-full select-none"
        />
        {onExpand && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onExpand();
            }}
            aria-label="Xem ảnh gốc"
            className="absolute top-2 right-2 h-8 w-8 rounded-full bg-black/50 text-white flex items-center justify-center"
          >
            <Maximize2 size={14} />
          </button>
        )}
      </div>
    );
  }
  return (
    <div
      className={cn("flex items-center justify-center text-white/70", className)}
      style={{ background: seedGradient(seed) }}
    >
      {seed ? <Camera size={iconSize} /> : <ImageIcon size={iconSize} />}
    </div>
  );
}

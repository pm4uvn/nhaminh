import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

export function StarRating({
  rating,
  size = 15,
  onChange,
  className,
}: {
  rating: number;
  size?: number;
  onChange?: (rating: number) => void;
  className?: string;
}) {
  const interactive = !!onChange;
  return (
    <div className={cn("flex items-center gap-0.5", className)}>
      {[1, 2, 3, 4, 5].map((n) => {
        const filled = n <= Math.round(rating);
        const star = <Star size={size} className={filled ? "fill-warning text-warning" : "text-border"} />;

        // Chỉ dùng <button> khi thật sự cần tương tác (có onChange) — nơi
        // CHỈ HIỂN THỊ (vd trong ContactCard) thường đã nằm sẵn trong 1
        // <button> khác của card cha, lồng <button> trong <button> là HTML
        // không hợp lệ và gây lỗi hydration ("cannot be a descendant of").
        if (!interactive) {
          return (
            <span key={n} aria-hidden="true">
              {star}
            </span>
          );
        }

        return (
          <button
            key={n}
            type="button"
            onClick={() => onChange?.(n)}
            aria-label={`${n} sao`}
            className="cursor-pointer"
          >
            {star}
          </button>
        );
      })}
    </div>
  );
}

export function averageRating(reviews: { rating: number }[]): number {
  if (reviews.length === 0) return 0;
  return reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
}

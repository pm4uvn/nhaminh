"use client";

import { useState } from "react";
import { Card } from "@/components/ui/Card";
import { useAppStore } from "@/lib/store";
import { ExpensePeriod, expensePeriodTotals } from "@/lib/calculations";
import { formatCurrency, formatCurrencyCompact } from "@/lib/format";
import { cn } from "@/lib/utils";

const PLOT_HEIGHT = 96;
const LABEL_SPACE = 18; // chừa chỗ phía trên mỗi cột để hiện số, kể cả cột cao nhất

const PERIOD_OPTIONS: { value: ExpensePeriod; label: string; periodsBack: number }[] = [
  { value: "week", label: "Tuần", periodsBack: 8 },
  { value: "month", label: "Tháng", periodsBack: 6 },
  { value: "quarter", label: "Quý", periodsBack: 6 },
  { value: "year", label: "Năm", periodsBack: 5 },
];

/**
 * Biểu đồ cột chi phí theo mốc thời gian (tuần/tháng/quý/năm, người dùng tự
 * chọn) — 1 chuỗi số liệu duy nhất (không cần chú giải màu, tiêu đề đã nói rõ
 * đang vẽ gì). Mỗi cột có giá trị đều hiện số rút gọn ngay trên đỉnh; bấm/
 * focus vào cột để xem số liệu đầy đủ (không làm tròn) qua tooltip.
 */
export function MonthlyExpenseChart() {
  const expenses = useAppStore((s) => s.expenses);
  const [period, setPeriod] = useState<ExpensePeriod>("month");
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const periodsBack = PERIOD_OPTIONS.find((p) => p.value === period)!.periodsBack;
  const buckets = expensePeriodTotals(expenses, period, periodsBack);
  const hasAnySpend = buckets.some((b) => b.total > 0);
  const maxTotal = Math.max(...buckets.map((b) => b.total), 1);

  if (!hasAnySpend) return null;

  return (
    <Card className="p-4">
      <div className="flex items-center justify-between gap-2 mb-4">
        <p className="text-sm font-semibold">Chi phí theo {PERIOD_OPTIONS.find((p) => p.value === period)!.label.toLowerCase()}</p>
        <div className="flex gap-1 bg-surface-2 rounded-xl p-0.5">
          {PERIOD_OPTIONS.map((p) => (
            <button
              key={p.value}
              type="button"
              onClick={() => {
                setPeriod(p.value);
                setActiveIndex(null);
              }}
              className={cn(
                "px-2.5 py-1 rounded-lg text-xs font-medium transition-colors",
                period === p.value ? "bg-primary text-white" : "text-text-secondary"
              )}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div
        className="relative flex items-end justify-between gap-1.5 border-b border-border"
        style={{ height: PLOT_HEIGHT }}
      >
        {buckets.map((b, i) => {
          const barHeight = Math.max(
            Math.round((b.total / maxTotal) * (PLOT_HEIGHT - LABEL_SPACE - 4)),
            b.total > 0 ? 3 : 1
          );
          const isActive = activeIndex === i;
          return (
            <div key={b.key} className="relative flex-1 flex flex-col items-center justify-end h-full">
              {isActive && (
                <div className="absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-lg bg-text-primary px-2 py-1 text-[11px] font-medium text-white z-10">
                  {b.label}: {formatCurrency(b.total)}
                </div>
              )}
              {!isActive && b.total > 0 && (
                // Neo đúng ngay trên đỉnh CỘT CỦA CHÍNH NÓ (bottom = barHeight) —
                // không để nằm trong luồng flex thường, kẻo bị đẩy nổi lên gần
                // đỉnh biểu đồ và trông như thuộc về cột khác khi cột này thấp.
                <p
                  className="absolute left-1/2 -translate-x-1/2 text-[10px] font-semibold text-primary whitespace-nowrap pointer-events-none"
                  style={{ bottom: barHeight + 4 }}
                >
                  {formatCurrencyCompact(b.total)}
                </p>
              )}
              <button
                type="button"
                onClick={() => setActiveIndex((prev) => (prev === i ? null : i))}
                onFocus={() => setActiveIndex(i)}
                onBlur={() => setActiveIndex(null)}
                aria-label={`${b.label}: ${formatCurrency(b.total)}`}
                className="w-full h-full flex items-end justify-center"
              >
                <span
                  className="w-6 rounded-t-[4px] transition-opacity"
                  style={{
                    height: barHeight,
                    backgroundColor: "var(--color-primary)",
                    opacity: isActive ? 0.8 : 1,
                  }}
                />
              </button>
            </div>
          );
        })}
      </div>

      <div className="flex items-start justify-between gap-1.5 mt-1.5">
        {buckets.map((b) => (
          <p key={b.key} className="flex-1 text-center text-[10px] text-text-secondary">
            {b.shortLabel}
          </p>
        ))}
      </div>
    </Card>
  );
}

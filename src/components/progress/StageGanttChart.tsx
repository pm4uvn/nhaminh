import { useMemo } from "react";
import { Stage } from "@/lib/types";
import { STAGE_STATUS_META } from "@/lib/meta";
import { formatDateShort } from "@/lib/format";
import { cn } from "@/lib/utils";

const DAY_MS = 24 * 60 * 60 * 1000;

const BAR_TONE: Record<Stage["status"], string> = {
  todo: "bg-surface-2",
  doing: "bg-primary",
  done: "bg-success",
};

/** Gantt đơn giản ở cấp giai đoạn — mỗi thanh ngang là 1 giai đoạn, vị trí/độ
 * rộng tính theo startDate/endDate (chỉ vẽ được khi đã nhập đủ cả 2 ngày ở
 * StageDetailSheet). Không dùng thư viện ngoài, chỉ cần vài div định vị theo %. */
export function StageGanttChart({ stages }: { stages: Stage[] }) {
  const withDates = stages
    .filter((s) => s.startDate && s.endDate)
    .map((s) => ({ stage: s, start: new Date(s.startDate!).getTime(), end: new Date(s.endDate!).getTime() }))
    .filter((s) => !Number.isNaN(s.start) && !Number.isNaN(s.end) && s.end >= s.start);

  const missingDates = stages.filter((s) => !s.startDate || !s.endDate);

  // eslint-disable-next-line react-hooks/purity -- chỉ cần mốc "hôm nay" khi mount, không cần tick theo thời gian thực
  const today = useMemo(() => Date.now(), []);

  if (withDates.length === 0) {
    return (
      <p className="text-sm text-text-secondary">
        Chưa có giai đoạn nào được nhập đủ ngày bắt đầu/kết thúc — mở từng giai đoạn để khai báo.
      </p>
    );
  }

  const rangeStart = Math.min(...withDates.map((s) => s.start));
  const rangeEnd = Math.max(...withDates.map((s) => s.end));
  const totalSpan = Math.max(rangeEnd - rangeStart, DAY_MS);
  const todayPercent = ((today - rangeStart) / totalSpan) * 100;
  const showToday = todayPercent >= 0 && todayPercent <= 100;

  return (
    <div>
      <div className="flex items-center justify-between text-xs text-text-secondary mb-3">
        <span>{formatDateShort(new Date(rangeStart).toISOString())}</span>
        <span>{formatDateShort(new Date(rangeEnd).toISOString())}</span>
      </div>

      <div className="relative space-y-3">
        {showToday && (
          <div
            className="absolute top-0 bottom-0 w-px bg-terracotta z-10"
            style={{ left: `${todayPercent}%` }}
          >
            <span className="absolute -top-4 -translate-x-1/2 text-[10px] font-medium text-terracotta whitespace-nowrap">
              Hôm nay
            </span>
          </div>
        )}

        {withDates.map(({ stage, start, end }) => {
          const left = ((start - rangeStart) / totalSpan) * 100;
          const width = Math.max(((end - start) / totalSpan) * 100, 2);
          return (
            <div key={stage.id} className="flex items-center gap-3">
              <span className="w-20 shrink-0 text-xs font-medium truncate">{stage.name}</span>
              <div className="relative flex-1 h-6 rounded-md bg-surface-2/50">
                <div
                  className={cn("absolute top-0 h-full rounded-md", BAR_TONE[stage.status])}
                  style={{ left: `${left}%`, width: `${width}%` }}
                  title={`${formatDateShort(stage.startDate!)} - ${formatDateShort(stage.endDate!)}`}
                />
              </div>
            </div>
          );
        })}
      </div>

      {missingDates.length > 0 && (
        <p className="text-xs text-text-secondary mt-4">
          Chưa có ngày: {missingDates.map((s) => s.name).join(", ")}
        </p>
      )}

      <div className="flex items-center gap-4 mt-4">
        {(Object.keys(STAGE_STATUS_META) as Stage["status"][]).map((status) => (
          <div key={status} className="flex items-center gap-1.5">
            <span className={cn("h-2.5 w-2.5 rounded-full", BAR_TONE[status])} />
            <span className="text-xs text-text-secondary">{STAGE_STATUS_META[status].label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

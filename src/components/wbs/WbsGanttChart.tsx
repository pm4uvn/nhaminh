import { useMemo } from "react";
import { WbsTask } from "@/lib/types";
import { formatDateShort } from "@/lib/format";
import { cn } from "@/lib/utils";

const DAY_MS = 24 * 60 * 60 * 1000;

const BAR_TONE: Record<WbsTask["status"], string> = {
  "Chưa thực hiện": "bg-surface-2",
  "Đang thực hiện": "bg-primary",
  "Đang bị chặn": "bg-danger",
  "Chờ nghiệm thu": "bg-warning",
  "Hoàn thành": "bg-success",
  "Bỏ qua": "bg-surface-2",
};

/**
 * Gantt đơn giản cho task WBS — chỉ vẽ được khi task có ĐỦ cả plannedStart và
 * plannedEnd (do NGƯỜI DÙNG nhập ở WbsTaskDetailSheet, không tự suy ra thời
 * lượng/khối lượng). Không hiển thị critical path giả khi thiếu dependency
 * hoặc ngày — chỉ xếp các thanh theo thời gian, không tự nối tiếp các task.
 */
export function WbsGanttChart({ tasks }: { tasks: WbsTask[] }) {
  const withDates = tasks
    .filter((t) => t.plannedStart && t.plannedEnd)
    .map((t) => ({
      task: t,
      start: new Date(t.plannedStart!).getTime(),
      end: new Date(t.plannedEnd!).getTime(),
    }))
    .filter((t) => !Number.isNaN(t.start) && !Number.isNaN(t.end) && t.end >= t.start)
    .sort((a, b) => a.start - b.start);

  const missingDatesCount = tasks.length - withDates.length;

  // eslint-disable-next-line react-hooks/purity -- chỉ cần mốc "hôm nay" khi mount
  const today = useMemo(() => Date.now(), []);

  if (withDates.length === 0) {
    return (
      <p className="text-sm text-text-secondary text-center py-6">
        Chưa có công việc nào được nhập đủ ngày bắt đầu/kết thúc kế hoạch — mở từng công việc để
        khai báo ngày.
      </p>
    );
  }

  const rangeStart = Math.min(...withDates.map((t) => t.start));
  const rangeEnd = Math.max(...withDates.map((t) => t.end));
  const totalSpan = Math.max(rangeEnd - rangeStart, DAY_MS);
  const todayPercent = ((today - rangeStart) / totalSpan) * 100;
  const showToday = todayPercent >= 0 && todayPercent <= 100;

  return (
    <div>
      <div className="flex items-center justify-between text-xs text-text-secondary mb-3">
        <span>{formatDateShort(new Date(rangeStart).toISOString())}</span>
        <span>{formatDateShort(new Date(rangeEnd).toISOString())}</span>
      </div>

      <div className="relative space-y-2.5 max-h-80 overflow-y-auto">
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

        {withDates.map(({ task, start, end }) => {
          const left = ((start - rangeStart) / totalSpan) * 100;
          const width = Math.max(((end - start) / totalSpan) * 100, 2);
          return (
            <div key={task.id} className="flex items-center gap-3">
              <span className="w-24 shrink-0 text-xs font-medium truncate">{task.name}</span>
              <div className="relative flex-1 h-5 rounded-md bg-surface-2/50">
                <div
                  className={cn("absolute top-0 h-full rounded-md", BAR_TONE[task.status])}
                  style={{ left: `${left}%`, width: `${width}%` }}
                  title={`${formatDateShort(task.plannedStart!)} - ${formatDateShort(task.plannedEnd!)}`}
                />
              </div>
            </div>
          );
        })}
      </div>

      {missingDatesCount > 0 && (
        <p className="text-xs text-text-secondary mt-4">
          {missingDatesCount} công việc chưa có đủ ngày kế hoạch nên không hiển thị ở đây.
        </p>
      )}
    </div>
  );
}

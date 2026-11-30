import { WbsTask } from "./types";

/**
 * Tổng hợp tiến độ WBS theo số công việc (equal-weight), KHÔNG phải % khối
 * lượng thi công thực tế — luôn ghi rõ "theo số công việc" ở UI khi hiển thị
 * con số này. Loại "Bỏ qua" khỏi mẫu số (không tính là việc cần làm, cũng
 * không tính là đã xong). Không double-count: mỗi task chỉ được đếm ở đúng 1
 * phase/vị trí của chính nó (không cộng dồn lên node cha riêng — phase card
 * chỉ lọc theo `phaseCode`, không có khái niệm task cha/con trong P0/P1 này).
 */
export interface WbsProgressSummary {
  /** null khi mẫu số = 0 (không có task nào áp dụng) — hiển thị "Chưa có dữ liệu", không phải 0%. */
  percent: number | null;
  totalCount: number;
  completedCount: number;
  pendingCount: number;
  blockedCount: number;
  pendingInspectionCount: number;
  skippedCount: number;
}

export function summarizeWbsProgress(tasks: WbsTask[]): WbsProgressSummary {
  const counted = tasks.filter((t) => t.status !== "Bỏ qua");
  const completedCount = counted.filter((t) => t.status === "Hoàn thành").length;
  const blockedCount = counted.filter((t) => t.status === "Đang bị chặn").length;
  const pendingInspectionCount = counted.filter((t) => t.status === "Chờ nghiệm thu").length;
  const pendingCount = counted.length - completedCount;
  const skippedCount = tasks.length - counted.length;

  return {
    percent: counted.length === 0 ? null : Math.round((completedCount / counted.length) * 100),
    totalCount: counted.length,
    completedCount,
    pendingCount,
    blockedCount,
    pendingInspectionCount,
    skippedCount,
  };
}

export function summarizeWbsProgressByPhase(
  tasks: WbsTask[],
  phaseCode: string
): WbsProgressSummary {
  return summarizeWbsProgress(tasks.filter((t) => t.phaseCode === phaseCode));
}

export function summarizeWbsProgressByLocation(
  tasks: WbsTask[],
  sourceLocationKey: string
): WbsProgressSummary {
  return summarizeWbsProgress(tasks.filter((t) => t.sourceLocationKey === sourceLocationKey));
}

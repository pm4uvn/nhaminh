import { ContractRecord, Expense, ExpenseCategory, Stage } from "./types";
import { contractValueWithVat } from "./contracts";

export function totalPaid(expenses: Expense[]): number {
  return expenses.reduce((sum, e) => sum + e.amount, 0);
}

export function remainingBudget(budget: number, expenses: Expense[]): number {
  return budget - totalPaid(expenses);
}

export function budgetUtilization(budget: number, expenses: Expense[]): number {
  if (budget <= 0) return 0;
  return Math.min(100, Math.round((totalPaid(expenses) / budget) * 100));
}

export function overallProgress(stages: Stage[]): number {
  const total = stages.reduce((sum, s) => sum + s.checklist.length, 0);
  if (total === 0) return 0;
  const done = stages.reduce(
    (sum, s) => sum + s.checklist.filter((c) => c.done).length,
    0
  );
  return Math.round((done / total) * 100);
}

export function completedStagesCount(stages: Stage[]): number {
  return stages.filter((s) => s.status === "done").length;
}

export function currentStage(stages: Stage[]): Stage | undefined {
  return (
    stages.find((s) => s.status === "doing") ??
    stages.slice().reverse().find((s) => s.status === "done")
  );
}

export function stageProgress(stage: Stage): number {
  if (stage.checklist.length === 0) return stage.status === "done" ? 100 : 0;
  const done = stage.checklist.filter((c) => c.done).length;
  return Math.round((done / stage.checklist.length) * 100);
}

export type CompletionEstimateStatus = "ok" | "insufficient_data" | "completed";

export interface CompletionEstimate {
  status: CompletionEstimateStatus;
  weeksRemaining?: number;
  estimatedDate?: string; // ISO date
}

/**
 * Ước tính ngày hoàn thành dựa trên tốc độ tiến độ trung bình từ ngày bắt đầu
 * tới hiện tại, ngoại suy tới 100%. Không dựa trên lịch sử ngày của từng mốc
 * (dữ liệu demo không lưu), nên cần ít nhất 7 ngày trôi qua và 3% tiến độ để
 * tránh ngoại suy sai lệch khi vừa mới bắt đầu.
 */
export function estimateCompletion(stages: Stage[], startDate?: string): CompletionEstimate {
  const progress = overallProgress(stages);
  if (progress >= 100) return { status: "completed" };
  if (!startDate) return { status: "insufficient_data" };

  const start = new Date(startDate);
  if (Number.isNaN(start.getTime())) return { status: "insufficient_data" };

  const daysElapsed = Math.floor((Date.now() - start.getTime()) / 86_400_000);
  if (daysElapsed < 7 || progress < 3) return { status: "insufficient_data" };

  const pacePerDay = progress / daysElapsed;
  const remainingDays = Math.round((100 - progress) / pacePerDay);
  const weeksRemaining = Math.max(1, Math.round(remainingDays / 7));
  const estimatedDate = new Date(Date.now() + remainingDays * 86_400_000)
    .toISOString()
    .slice(0, 10);

  return { status: "ok", weeksRemaining, estimatedDate };
}

export type BudgetPaceLevel = "ok" | "insufficient_data" | "ahead_spending" | "over_budget";

export interface BudgetPace {
  level: BudgetPaceLevel;
  progress: number; // % tiến độ thi công
  spentPercent: number; // % ngân sách đã chi, không giới hạn ở 100 (để phát hiện vượt)
  gap: number; // spentPercent - progress, điểm phần trăm
  projectedTotal?: number; // tổng chi phí ước tính nếu giữ nguyên tốc độ tới khi hoàn thành
  projectedOverrun?: number; // projectedTotal - budget (âm nghĩa là vẫn trong ngân sách)
}

const AHEAD_GAP_THRESHOLD = 15; // điểm phần trăm
const PROJECTED_OVERRUN_THRESHOLD_RATIO = 0.05; // 5% ngân sách

/**
 * So sánh % ngân sách đã chi với % tiến độ thi công để phát hiện sớm nguy cơ
 * vượt ngân sách. Việc "đã chi >= 100% ngân sách" luôn được báo ngay bất kể
 * tiến độ, vì đây là tín hiệu nghiêm trọng không được phép bị che bởi
 * ngưỡng "chưa đủ dữ liệu". Chỉ khi CHƯA vượt ngân sách, mới cần tiến độ tối
 * thiểu 5% để tránh báo động giả ở giai đoạn đầu, khi các khoản cọc (đất,
 * vật liệu, nội thất...) thường được trả trước khi tiến độ thi công vật lý
 * chưa thể hiện rõ.
 */
export function budgetPace(stages: Stage[], budget: number, expenses: Expense[]): BudgetPace {
  const progress = overallProgress(stages);
  const paid = totalPaid(expenses);

  if (budget <= 0) {
    return { level: "insufficient_data", progress, spentPercent: 0, gap: 0 };
  }

  const spentPercent = (paid / budget) * 100;
  const gap = spentPercent - progress;
  const projectedTotal = progress > 0 ? paid / (progress / 100) : undefined;
  const projectedOverrun = projectedTotal !== undefined ? projectedTotal - budget : undefined;

  if (spentPercent >= 100) {
    return { level: "over_budget", progress, spentPercent, gap, projectedTotal, projectedOverrun };
  }

  if (progress < 5) {
    return { level: "insufficient_data", progress, spentPercent, gap };
  }

  if (
    gap >= AHEAD_GAP_THRESHOLD ||
    (projectedOverrun !== undefined && projectedOverrun > budget * PROJECTED_OVERRUN_THRESHOLD_RATIO)
  ) {
    return {
      level: "ahead_spending",
      progress,
      spentPercent,
      gap,
      projectedTotal,
      projectedOverrun,
    };
  }
  return { level: "ok", progress, spentPercent, gap, projectedTotal, projectedOverrun };
}

export interface MonthlyTotal {
  month: string; // "YYYY-MM"
  label: string; // "Tháng 11/2026"
  total: number;
}

/**
 * Tổng chi phí theo từng tháng dương lịch (dựa vào `expense.date`), tính lùi
 * từ tháng hiện tại, dùng để so sánh "tháng này chi nhiều hơn tháng trước
 * không".
 */
export function monthlyExpenseTotals(expenses: Expense[], monthsBack = 3): MonthlyTotal[] {
  const now = new Date();
  const result: MonthlyTotal[] = [];
  for (let i = monthsBack - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const month = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const total = expenses
      .filter((e) => e.date.slice(0, 7) === month)
      .reduce((sum, e) => sum + e.amount, 0);
    result.push({ month, label: `Tháng ${d.getMonth() + 1}/${d.getFullYear()}`, total });
  }
  return result;
}

export type ExpensePeriod = "week" | "month" | "quarter" | "year";

export interface ExpensePeriodTotal {
  key: string;
  /** Nhãn đầy đủ, dùng cho tooltip — vd "Tháng 11/2026", "Quý 4/2026" */
  label: string;
  /** Nhãn ngắn, dùng cho trục biểu đồ — vd "T11", "Q4", "2026" */
  shortLabel: string;
  total: number;
}

function startOfWeek(d: Date): Date {
  const date = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const day = date.getDay(); // 0 = CN
  date.setDate(date.getDate() + (day === 0 ? -6 : 1 - day)); // về Thứ Hai
  return date;
}

function startOfQuarter(d: Date): Date {
  return new Date(d.getFullYear(), Math.floor(d.getMonth() / 3) * 3, 1);
}

function addPeriod(d: Date, period: ExpensePeriod, amount: number): Date {
  const date = new Date(d);
  if (period === "week") date.setDate(date.getDate() + amount * 7);
  else if (period === "month") date.setMonth(date.getMonth() + amount);
  else if (period === "quarter") date.setMonth(date.getMonth() + amount * 3);
  else date.setFullYear(date.getFullYear() + amount);
  return date;
}

function shortDate(d: Date): string {
  return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}`;
}

/**
 * Tổng chi phí theo từng mốc thời gian (tuần/tháng/quý/năm), tính lùi từ mốc
 * hiện tại — dùng cho biểu đồ "Chi phí theo..." có thể đổi độ chi tiết thời
 * gian. Mỗi mốc lấy đúng khoảng [start, end) theo lịch dương, không suy đoán.
 */
export function expensePeriodTotals(
  expenses: Expense[],
  period: ExpensePeriod,
  periodsBack: number
): ExpensePeriodTotal[] {
  const now = new Date();
  const currentStart =
    period === "week"
      ? startOfWeek(now)
      : period === "month"
        ? new Date(now.getFullYear(), now.getMonth(), 1)
        : period === "quarter"
          ? startOfQuarter(now)
          : new Date(now.getFullYear(), 0, 1);

  const result: ExpensePeriodTotal[] = [];
  for (let i = periodsBack - 1; i >= 0; i--) {
    const start = addPeriod(currentStart, period, -i);
    const end = addPeriod(start, period, 1);
    const total = expenses
      .filter((e) => {
        const d = new Date(e.date);
        return d >= start && d < end;
      })
      .reduce((sum, e) => sum + e.amount, 0);

    let key: string;
    let label: string;
    let shortLabel: string;
    if (period === "week") {
      const endDisplay = new Date(end);
      endDisplay.setDate(endDisplay.getDate() - 1);
      key = start.toISOString().slice(0, 10);
      label = `Tuần ${shortDate(start)} - ${shortDate(endDisplay)}/${start.getFullYear()}`;
      shortLabel = shortDate(start);
    } else if (period === "month") {
      key = `${start.getFullYear()}-${String(start.getMonth() + 1).padStart(2, "0")}`;
      label = `Tháng ${start.getMonth() + 1}/${start.getFullYear()}`;
      shortLabel = `T${start.getMonth() + 1}`;
    } else if (period === "quarter") {
      const q = Math.floor(start.getMonth() / 3) + 1;
      key = `${start.getFullYear()}-Q${q}`;
      label = `Quý ${q}/${start.getFullYear()}`;
      shortLabel = `Q${q}`;
    } else {
      key = `${start.getFullYear()}`;
      label = `Năm ${start.getFullYear()}`;
      shortLabel = `${start.getFullYear()}`;
    }

    result.push({ key, label, shortLabel, total });
  }
  return result;
}

export function expenseCategoryTotal(
  expenses: Expense[],
  category: Expense["category"]
): number {
  return expenses
    .filter((e) => e.category === category)
    .reduce((sum, e) => sum + e.amount, 0);
}

/** Tổng giá trị (gồm VAT) các hợp đồng đã gắn nhóm chi phí này. */
export function contractTotalForCategory(
  contractRecords: ContractRecord[],
  category: ExpenseCategory
): number {
  return contractRecords
    .filter((c) => c.category === category)
    .reduce((sum, c) => sum + contractValueWithVat(c), 0);
}

/**
 * Ngân sách dự kiến cho 1 nhóm chi phí = tổng hợp đồng đã gắn nhóm (gồm VAT)
 * + số tự nhập tay cho phần chưa có hợp đồng — CỘNG DỒN, không thay thế nhau.
 * Trả `undefined` khi chưa có cả 2 nguồn — KHÔNG trả 0, tránh ngầm hiểu là đã
 * chốt ngân sách bằng 0 cho nhóm đó.
 */
export function estimatedForCategory(
  contractRecords: ContractRecord[],
  categoryEstimates: Partial<Record<ExpenseCategory, number>> | undefined,
  category: ExpenseCategory
): number | undefined {
  const contractTotal = contractTotalForCategory(contractRecords, category);
  const manual = categoryEstimates?.[category] ?? 0;
  const total = contractTotal + manual;
  return total > 0 ? total : undefined;
}

/** Tổng các khoản chi được đánh dấu "phát sinh ngoài dự toán". */
export function changeOrderTotal(expenses: Expense[]): number {
  return expenses.filter((e) => e.isChangeOrder).reduce((sum, e) => sum + e.amount, 0);
}

import { ContractRecord, ExpenseCategory, Stage } from "./types";
import { EXPENSE_CATEGORIES } from "./meta";

export interface ForecastItem {
  contractId: string;
  contractTitle: string;
  installmentId: string;
  label: string;
  amount: number;
  dueDate?: string;
  stageId?: string;
  /** Nhóm chi phí hợp đồng được gắn — undefined nếu hợp đồng chưa gắn nhóm nào */
  category?: ExpenseCategory;
}

/** Các đợt thanh toán CHƯA trả của mọi hợp đồng — input cho dự báo chi phí sắp tới */
export function unpaidInstallments(contracts: ContractRecord[]): ForecastItem[] {
  return contracts.flatMap((c) =>
    c.installments
      .filter((i) => !i.paid)
      .map((i) => ({
        contractId: c.id,
        contractTitle: c.title,
        installmentId: i.id,
        label: i.label,
        amount: i.amount,
        dueDate: i.dueDate,
        stageId: i.stageId,
        category: c.category,
      }))
  );
}

export type ForecastGroupBy = "stage" | "month" | "week";

export interface ForecastGroup {
  key: string;
  label: string;
  total: number;
  items: ForecastItem[];
}

const NONE_KEY = "__none__";

function monthLabel(key: string): string {
  const [y, m] = key.split("-");
  return `Tháng ${Number(m)}/${y}`;
}

/** Thứ Hai của tuần chứa ngày này, dạng YYYY-MM-DD */
function startOfWeekIso(dateIso: string): string {
  const d = new Date(dateIso);
  const day = d.getDay(); // 0 = CN
  const diff = day === 0 ? -6 : 1 - day; // về Thứ Hai
  d.setDate(d.getDate() + diff);
  return d.toISOString().slice(0, 10);
}

function weekLabel(startIso: string): string {
  const start = new Date(startIso);
  const end = new Date(start);
  end.setDate(end.getDate() + 6);
  const fmt = (d: Date) => `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}`;
  return `Tuần ${fmt(start)} - ${fmt(end)}`;
}

function groupTotal(items: ForecastItem[]): number {
  return items.reduce((sum, i) => sum + i.amount, 0);
}

export function groupForecast(
  items: ForecastItem[],
  groupBy: ForecastGroupBy,
  stages: Stage[]
): ForecastGroup[] {
  const map = new Map<string, ForecastItem[]>();

  for (const item of items) {
    let key: string;
    if (groupBy === "stage") {
      key = item.stageId ?? NONE_KEY;
    } else if (groupBy === "month") {
      key = item.dueDate ? item.dueDate.slice(0, 7) : NONE_KEY;
    } else {
      key = item.dueDate ? startOfWeekIso(item.dueDate) : NONE_KEY;
    }
    map.set(key, [...(map.get(key) ?? []), item]);
  }

  const dated = [...map.entries()].filter(([key]) => key !== NONE_KEY);
  const none = map.get(NONE_KEY);

  dated.sort(([a], [b]) => {
    if (groupBy === "stage") {
      const sa = stages.find((s) => s.id === a)?.order ?? Infinity;
      const sb = stages.find((s) => s.id === b)?.order ?? Infinity;
      return sa - sb;
    }
    return a.localeCompare(b);
  });

  const groups: ForecastGroup[] = dated.map(([key, its]) => ({
    key,
    label:
      groupBy === "stage"
        ? (stages.find((s) => s.id === key)?.name ?? "Giai đoạn đã xóa")
        : groupBy === "month"
          ? monthLabel(key)
          : weekLabel(key),
    total: groupTotal(its),
    items: its,
  }));

  if (none && none.length > 0) {
    groups.push({
      key: NONE_KEY,
      label:
        groupBy === "stage"
          ? "Chưa gắn giai đoạn"
          : "Chưa có ngày dự kiến",
      total: groupTotal(none),
      items: none,
    });
  }

  return groups;
}

export interface ForecastCategoryGroup {
  /** undefined = hợp đồng chưa gắn nhóm nào, hiện dưới nhãn chung "Hợp đồng" */
  category?: ExpenseCategory;
  label: string;
  total: number;
  items: ForecastItem[];
}

export interface MonthlyForecastGroup {
  key: string; // "YYYY-MM"
  label: string;
  total: number;
  categoryGroups: ForecastCategoryGroup[];
}

/** Thứ tự + nhãn CỐ ĐỊNH cho từng "dòng tiền" — giữ đúng 1 số thứ tự xuyên
 * suốt mọi tháng (vd "Chi phí phát sinh khác" luôn là dòng tiền cuối cùng, dù
 * tháng đó có xuất hiện hay không), để người dùng nhận diện quen mắt qua các
 * tháng thay vì số thứ tự nhảy lung tung theo tháng nào có gì xuất hiện trước. */
const CATEGORY_GROUP_ORDER: { category?: ExpenseCategory; label: string }[] = [
  { category: undefined, label: "Hợp đồng" },
  ...EXPENSE_CATEGORIES.map((c) => ({ category: c.value, label: c.label })),
];

/**
 * Dự báo dòng tiền theo tháng — mỗi tháng tách theo "dòng tiền" (nhóm chi phí
 * hợp đồng đã gắn, xem ContractRecord.category; hợp đồng chưa gắn nhóm nào
 * rơi vào mục "Hợp đồng" chung). Chỉ dựa trên các đợt thanh toán CHƯA trả có
 * ngày dự kiến — không suy đoán ngày cho đợt chưa có `dueDate` (loại khỏi kết
 * quả thay vì xếp nhầm tháng).
 */
export function groupForecastByMonth(items: ForecastItem[]): MonthlyForecastGroup[] {
  const dated = items.filter((i) => i.dueDate);
  const monthKeys = new Map<string, ForecastItem[]>();
  for (const item of dated) {
    const key = item.dueDate!.slice(0, 7);
    monthKeys.set(key, [...(monthKeys.get(key) ?? []), item]);
  }

  return [...monthKeys.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, monthItems]) => {
      const categoryGroups: ForecastCategoryGroup[] = CATEGORY_GROUP_ORDER.map((def) => {
        const groupItems = monthItems.filter((i) => i.category === def.category);
        return { category: def.category, label: def.label, total: groupTotal(groupItems), items: groupItems };
      }).filter((g) => g.items.length > 0);

      return {
        key,
        label: monthLabel(key),
        total: groupTotal(monthItems),
        categoryGroups,
      };
    });
}

"use client";

import { useState } from "react";
import { Pencil, Plus } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { useAppStore } from "@/lib/store";
import {
  changeOrderTotal,
  estimatedForCategory,
  expenseCategoryTotal,
  remainingBudget,
  totalPaid,
} from "@/lib/calculations";
import { formatCurrency } from "@/lib/format";
import { EXPENSE_CATEGORIES } from "@/lib/meta";
import { ContractRecord, Expense, ExpenseCategory } from "@/lib/types";
import { ExpenseFormSheet } from "./ExpenseFormSheet";
import { CategoryEstimateSheet } from "./CategoryEstimateSheet";

/**
 * Tổng quan dòng tiền theo từng nhóm Chi phí — bổ sung TRÊN trang /expenses,
 * KHÔNG thay thế Card ngân sách tổng hiện có. "Ước tính" mỗi nhóm = hợp đồng
 * đã gắn nhóm (xem ContractRecord.category) + số tự nhập tay, cộng dồn; nhóm
 * chưa có nguồn nào thì không hiện dòng so sánh (tránh ngầm hiểu ngân sách = 0).
 */
export function CategoryBudgetDashboard() {
  const homeProfile = useAppStore((s) => s.homeProfile);
  const expenses = useAppStore((s) => s.expenses);
  const contractRecords = useAppStore((s) => s.contractRecords);

  const [changeOrderFormOpen, setChangeOrderFormOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<ExpenseCategory | null>(null);

  const budget = homeProfile?.budget ?? 0;
  const paid = totalPaid(expenses);
  const remaining = remainingBudget(budget, expenses);
  const changeOrders = changeOrderTotal(expenses);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold">Dòng tiền & Ngân sách</p>
        <Button variant="outline" size="sm" onClick={() => setChangeOrderFormOpen(true)}>
          <Plus size={14} /> Chi phí phát sinh
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <StatTile label="Ngân sách dự kiến" value={formatCurrency(budget)} />
        <StatTile label="Đã chi" value={formatCurrency(paid)} />
        <StatTile label="Còn lại" value={formatCurrency(remaining)} tone={remaining < 0 ? "danger" : "success"} />
        <StatTile label="Phát sinh đã duyệt" value={formatCurrency(changeOrders)} tone="warning" />
      </div>

      <CategorySpendChart
        expenses={expenses}
        contractRecords={contractRecords}
        categoryEstimates={homeProfile?.categoryEstimates}
        onEditCategory={setEditingCategory}
      />

      <ExpenseFormSheet
        open={changeOrderFormOpen}
        onClose={() => setChangeOrderFormOpen(false)}
        defaultChangeOrder
      />
      <CategoryEstimateSheet category={editingCategory} onClose={() => setEditingCategory(null)} />
    </div>
  );
}

/**
 * So sánh thực chi giữa 6 nhóm — cột ngang xếp hạng, 1 màu duy nhất (đây là
 * bài toán so sánh ĐỘ LỚN giữa các nhóm, không phải phân biệt danh tính nhiều
 * chuỗi số liệu, nên không cần mỗi nhóm 1 màu riêng — tên nhóm đã đủ để nhận
 * diện). Biểu đồ tròn/donut không phù hợp ở đây vì khó so sánh chính xác các
 * phần có giá trị gần bằng nhau, nhất là khi có tới 6 nhóm.
 */
function CategorySpendChart({
  expenses,
  contractRecords,
  categoryEstimates,
  onEditCategory,
}: {
  expenses: Expense[];
  contractRecords: ContractRecord[];
  categoryEstimates: Partial<Record<ExpenseCategory, number>> | undefined;
  onEditCategory: (category: ExpenseCategory) => void;
}) {
  const rows = EXPENSE_CATEGORIES.map((c) => ({
    ...c,
    total: expenseCategoryTotal(expenses, c.value),
    estimated: estimatedForCategory(contractRecords, categoryEstimates, c.value),
  })).sort((a, b) => b.total - a.total);
  const maxTotal = Math.max(...rows.map((r) => r.total), 1);

  return (
    <Card className="p-4">
      <p className="text-sm font-semibold mb-3">Thực chi theo nhóm</p>
      <div className="space-y-3">
        {rows.map((r) => {
          const Icon = r.icon;
          const over = r.estimated != null && r.total > r.estimated;
          const widthPercent = Math.max((r.total / maxTotal) * 100, r.total > 0 ? 3 : 1);
          return (
            <div key={r.value}>
              <div className="flex items-center gap-2">
                <div className="w-[88px] shrink-0 flex items-center gap-1.5">
                  <Icon size={13} className="text-text-secondary shrink-0" />
                  <span className="text-xs text-text-secondary truncate">{r.label}</span>
                </div>
                <div className="flex-1 h-5 rounded-sm bg-surface-2 relative min-w-0">
                  <div
                    className="h-full rounded-r-[4px]"
                    style={{ width: `${widthPercent}%`, backgroundColor: "var(--color-primary)" }}
                  />
                </div>
                <span className="w-24 shrink-0 text-right text-xs font-medium tabular-nums">
                  {formatCurrency(r.total)}
                </span>
              </div>
              <div className="flex items-center justify-between pl-[96px] mt-0.5">
                {r.estimated != null ? (
                  <p className={`text-[11px] font-medium ${over ? "text-danger" : "text-success"}`}>
                    {over
                      ? `Vượt ${formatCurrency(r.total - r.estimated)}`
                      : `Còn ${formatCurrency(r.estimated - r.total)}`}
                  </p>
                ) : (
                  <p className="text-[11px] text-text-secondary">Chưa có ước tính</p>
                )}
                <button
                  onClick={() => onEditCategory(r.value)}
                  className="text-text-secondary shrink-0 p-1 -m-1"
                  aria-label={`Sửa ước tính ${r.label}`}
                >
                  <Pencil size={13} />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}

function StatTile({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone?: "success" | "danger" | "warning";
}) {
  const toneClass =
    tone === "danger"
      ? "text-danger"
      : tone === "success"
        ? "text-success"
        : tone === "warning"
          ? "text-warning"
          : "text-text-primary";
  return (
    <Card className="p-3">
      <p className="text-[11px] text-text-secondary mb-1">{label}</p>
      <p className={`text-sm font-semibold tabular-nums ${toneClass}`}>{value}</p>
    </Card>
  );
}

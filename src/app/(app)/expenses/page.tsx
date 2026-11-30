"use client";

import { useMemo, useState } from "react";
import { Plus, Search } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/Card";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { ExpenseListItem } from "@/components/expense/ExpenseListItem";
import { ExpenseFormSheet } from "@/components/expense/ExpenseFormSheet";
import { ExpenseDetailSheet } from "@/components/expense/ExpenseDetailSheet";
import { CategoryBudgetDashboard } from "@/components/expense/CategoryBudgetDashboard";
import { MonthlyExpenseChart } from "@/components/expense/MonthlyExpenseChart";
import { BudgetPaceBanner } from "@/components/dashboard/BudgetPaceBanner";
import { CashflowForecastSheet } from "@/components/expense/CashflowForecastSheet";
import { useAppStore } from "@/lib/store";
import { formatCurrency } from "@/lib/format";
import { budgetUtilization, remainingBudget, totalPaid } from "@/lib/calculations";
import { unpaidInstallments } from "@/lib/cashflow-forecast";
import { EXPENSE_CATEGORIES } from "@/lib/meta";
import { Expense, ExpenseCategory } from "@/lib/types";
import { cn } from "@/lib/utils";
import { TrendingUp, Wallet } from "lucide-react";

export default function ExpensesPage() {
  const homeProfile = useAppStore((s) => s.homeProfile);
  const expenses = useAppStore((s) => s.expenses);
  const stages = useAppStore((s) => s.stages);
  const contractRecords = useAppStore((s) => s.contractRecords);

  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<ExpenseCategory | "all">("all");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Expense | undefined>(undefined);
  const [detail, setDetail] = useState<Expense | null>(null);
  const [forecastOpen, setForecastOpen] = useState(false);

  const forecastTotal = useMemo(
    () => unpaidInstallments(contractRecords).reduce((sum, i) => sum + i.amount, 0),
    [contractRecords]
  );

  const budget = homeProfile?.budget ?? 0;
  const paid = totalPaid(expenses);
  const remaining = remainingBudget(budget, expenses);
  const utilization = budgetUtilization(budget, expenses);

  const filtered = useMemo(() => {
    return expenses
      .filter((e) => categoryFilter === "all" || e.category === categoryFilter)
      .filter((e) => e.description.toLowerCase().includes(query.toLowerCase()))
      .sort((a, b) => (a.date < b.date ? 1 : -1));
  }, [expenses, categoryFilter, query]);

  return (
    <div className="pb-6">
      <PageHeader title="Chi phí xây nhà" />

      <div className="px-5 space-y-4">
        <Card className="p-4">
          <div className="grid grid-cols-3 gap-2 mb-3 text-center">
            <div>
              <p className="text-[11px] text-text-secondary mb-1">Ngân sách</p>
              <p className="text-sm font-semibold tabular-nums">{formatCurrency(budget)}</p>
            </div>
            <div>
              <p className="text-[11px] text-text-secondary mb-1">Đã thanh toán</p>
              <p className="text-sm font-semibold tabular-nums">{formatCurrency(paid)}</p>
            </div>
            <div>
              <p className="text-[11px] text-text-secondary mb-1">Còn lại</p>
              <p className="text-sm font-semibold tabular-nums text-success">
                {formatCurrency(remaining)}
              </p>
            </div>
          </div>
          <ProgressBar value={utilization} barClassName={utilization >= 90 ? "bg-warning" : "bg-primary"} />
        </Card>

        <CategoryBudgetDashboard />

        <MonthlyExpenseChart />

        <BudgetPaceBanner stages={stages} budget={budget} expenses={expenses} />

        {forecastTotal > 0 && (
          <button
            onClick={() => setForecastOpen(true)}
            className="w-full flex items-center gap-3 bg-primary-light rounded-2xl p-4 text-left"
          >
            <div className="h-11 w-11 rounded-2xl bg-surface text-primary-dark flex items-center justify-center shrink-0">
              <TrendingUp size={20} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-[15px] text-primary-dark">Dự báo chi phí sắp tới</p>
              <p className="text-xs text-primary-dark/70 truncate">
                {formatCurrency(forecastTotal)} từ các đợt thanh toán chưa trả
              </p>
            </div>
          </button>
        )}

        <Button className="w-full" size="lg" onClick={() => { setEditing(undefined); setFormOpen(true); }}>
          <Plus size={18} /> Thêm khoản chi
        </Button>

        <div className="relative">
          <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-secondary" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm khoản chi..."
            className="w-full h-11 rounded-2xl bg-surface-2 border border-border pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <FilterChip
            active={categoryFilter === "all"}
            label="Tất cả"
            onClick={() => setCategoryFilter("all")}
          />
          {EXPENSE_CATEGORIES.map((c) => (
            <FilterChip
              key={c.value}
              active={categoryFilter === c.value}
              label={c.label}
              onClick={() => setCategoryFilter(c.value)}
            />
          ))}
        </div>

        <Card className="p-4">
          {filtered.length === 0 ? (
            <EmptyState
              icon={Wallet}
              title="Chưa có khoản chi nào"
              description="Thêm khoản chi đầu tiên của bạn. Mọi khoản chi đều được lưu lại rõ ràng."
            />
          ) : (
            <div className="divide-y divide-border">
              {filtered.map((e) => (
                <ExpenseListItem key={e.id} expense={e} onClick={() => setDetail(e)} />
              ))}
            </div>
          )}
        </Card>
      </div>

      <ExpenseFormSheet
        open={formOpen}
        onClose={() => setFormOpen(false)}
        editing={editing}
      />
      <ExpenseDetailSheet
        expense={detail}
        onClose={() => setDetail(null)}
        onEdit={(e) => {
          setDetail(null);
          setEditing(e);
          setFormOpen(true);
        }}
      />
      <CashflowForecastSheet
        open={forecastOpen}
        onClose={() => setForecastOpen(false)}
        contractRecords={contractRecords}
        stages={stages}
      />
    </div>
  );
}

function FilterChip({
  active,
  label,
  onClick,
}: {
  active: boolean;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "shrink-0 px-3.5 py-1.5 rounded-full text-sm font-medium border transition-colors",
        active
          ? "bg-primary text-white border-primary"
          : "bg-surface text-text-secondary border-border"
      )}
    >
      {label}
    </button>
  );
}

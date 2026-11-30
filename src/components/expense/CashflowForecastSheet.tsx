"use client";

import { useMemo, useState } from "react";
import { Sheet } from "@/components/ui/Sheet";
import { EmptyState } from "@/components/ui/EmptyState";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { ChevronDown, Receipt, TrendingUp } from "lucide-react";
import { ContractRecord, Stage } from "@/lib/types";
import {
  ForecastGroupBy,
  groupForecast,
  groupForecastByMonth,
  unpaidInstallments,
} from "@/lib/cashflow-forecast";
import { formatCurrency } from "@/lib/format";
import { EXPENSE_CATEGORIES } from "@/lib/meta";
import { cn } from "@/lib/utils";

const TABS: { value: ForecastGroupBy; label: string }[] = [
  { value: "stage", label: "Theo giai đoạn" },
  { value: "month", label: "Theo tháng" },
  { value: "week", label: "Theo tuần" },
];

export function CashflowForecastSheet({
  open,
  onClose,
  contractRecords,
  stages,
}: {
  open: boolean;
  onClose: () => void;
  contractRecords: ContractRecord[];
  stages: Stage[];
}) {
  const [groupBy, setGroupBy] = useState<ForecastGroupBy>("month");
  const [expandedKeys, setExpandedKeys] = useState<Set<string>>(new Set());

  const items = useMemo(() => unpaidInstallments(contractRecords), [contractRecords]);
  const groups = useMemo(() => groupForecast(items, groupBy, stages), [items, groupBy, stages]);
  const monthlyGroups = useMemo(() => groupForecastByMonth(items), [items]);
  const total = useMemo(() => items.reduce((sum, i) => sum + i.amount, 0), [items]);
  const maxMonthTotal = Math.max(...monthlyGroups.map((g) => g.total), 1);

  const toggleExpanded = (key: string) => {
    setExpandedKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  return (
    <Sheet open={open} onClose={onClose} title="Dự báo chi phí sắp tới">
      <div className="pt-1 space-y-5">
        <div className="rounded-2xl bg-primary-light p-4">
          <p className="text-xs text-primary-dark/70 mb-1">
            Tổng các đợt thanh toán chưa trả ({items.length} đợt)
          </p>
          <p className="text-2xl font-bold text-primary-dark tabular-nums">
            {formatCurrency(total)}
          </p>
          <p className="text-xs text-primary-dark/70 mt-1">
            Dựa trên các đợt thanh toán chưa đánh dấu &quot;đã trả&quot; ở mục Hợp đồng — không
            phải số thực tế sẽ chi, chỉ là dự kiến theo hợp đồng.
          </p>
        </div>

        <div className="flex gap-2">
          {TABS.map((t) => (
            <button
              key={t.value}
              onClick={() => setGroupBy(t.value)}
              className={cn(
                "flex-1 text-sm font-medium py-2 rounded-xl",
                groupBy === t.value ? "bg-primary text-white" : "bg-surface-2 text-text-secondary"
              )}
            >
              {t.label}
            </button>
          ))}
        </div>

        {groupBy === "month" ? (
          monthlyGroups.length === 0 ? (
            <EmptyState
              icon={TrendingUp}
              title="Chưa có đợt thanh toán nào có ngày dự kiến"
              description="Thêm ngày dự kiến thanh toán ở mục Hợp đồng để xem dự báo theo tháng ở đây."
            />
          ) : (
            <div className="space-y-5">
              {monthlyGroups.map((month) => (
                <div key={month.key}>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <p className="text-sm font-semibold">{month.label}</p>
                    <span className="text-sm font-semibold tabular-nums shrink-0">
                      {formatCurrency(month.total)}
                    </span>
                  </div>
                  <ProgressBar value={(month.total / maxMonthTotal) * 100} className="mb-2.5" />
                  <div className="space-y-1.5">
                    {month.categoryGroups.map((cg) => {
                      const groupKey = `${month.key}::${cg.category ?? "none"}`;
                      const expanded = expandedKeys.has(groupKey);
                      const Icon =
                        EXPENSE_CATEGORIES.find((c) => c.value === cg.category)?.icon ?? Receipt;
                      return (
                        <div key={groupKey}>
                          <button
                            onClick={() => toggleExpanded(groupKey)}
                            className="w-full flex items-center gap-2 py-1 text-left"
                          >
                            <Icon size={15} className="text-text-secondary shrink-0" />
                            <span className="text-sm flex-1 min-w-0 truncate">{cg.label}</span>
                            <span className="text-sm font-medium tabular-nums shrink-0">
                              {formatCurrency(cg.total)}
                            </span>
                            <span className="text-xs text-text-secondary shrink-0">
                              ({cg.items.length})
                            </span>
                            <ChevronDown
                              size={14}
                              className={cn(
                                "text-text-secondary shrink-0 transition-transform",
                                expanded && "rotate-180"
                              )}
                            />
                          </button>
                          {expanded && (
                            <div className="space-y-1.5 mt-1.5 pl-[23px]">
                              {cg.items.map((i) => (
                                <div
                                  key={i.installmentId}
                                  className="flex items-center justify-between gap-2 bg-surface-2 rounded-xl px-3 py-2"
                                >
                                  <div className="min-w-0">
                                    <p className="text-sm truncate">{i.label}</p>
                                    <p className="text-xs text-text-secondary truncate">
                                      {i.contractTitle}
                                    </p>
                                  </div>
                                  <span className="text-sm font-medium tabular-nums shrink-0">
                                    {formatCurrency(i.amount)}
                                  </span>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )
        ) : groups.length === 0 ? (
          <EmptyState
            icon={TrendingUp}
            title="Chưa có đợt thanh toán nào chưa trả"
            description="Thêm đợt thanh toán ở mục Hợp đồng để xem dự báo chi phí ở đây."
          />
        ) : (
          <div className="space-y-4">
            {groups.map((g) => (
              <div key={g.key}>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm font-semibold">{g.label}</p>
                  <span className="text-sm font-semibold tabular-nums">
                    {formatCurrency(g.total)}
                  </span>
                </div>
                <div className="space-y-1.5">
                  {g.items.map((i) => (
                    <div
                      key={i.installmentId}
                      className="flex items-center justify-between gap-2 bg-surface-2 rounded-xl px-3 py-2"
                    >
                      <div className="min-w-0">
                        <p className="text-sm truncate">{i.label}</p>
                        <p className="text-xs text-text-secondary truncate">{i.contractTitle}</p>
                      </div>
                      <span className="text-sm font-medium tabular-nums shrink-0">
                        {formatCurrency(i.amount)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Sheet>
  );
}

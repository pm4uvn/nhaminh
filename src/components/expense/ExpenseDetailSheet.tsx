"use client";

import { useState } from "react";
import { Sheet } from "@/components/ui/Sheet";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Badge } from "@/components/ui/Badge";
import { expenseCategoryMeta } from "@/lib/meta";
import { formatCurrency, formatDate } from "@/lib/format";
import { useAppStore } from "@/lib/store";
import { Expense } from "@/lib/types";
import { notify } from "@/lib/toast";
import { ListChecks, Landmark, Paperclip, Pencil, Trash2 } from "lucide-react";

export function ExpenseDetailSheet({
  expense,
  onClose,
  onEdit,
}: {
  expense: Expense | null;
  onClose: () => void;
  onEdit: (expense: Expense) => void;
}) {
  const deleteExpense = useAppStore((s) => s.deleteExpense);
  const bankAccounts = useAppStore((s) => s.bankAccounts);
  const stages = useAppStore((s) => s.stages);
  const [confirmDelete, setConfirmDelete] = useState(false);

  if (!expense) return null;
  const meta = expenseCategoryMeta(expense.category);
  const Icon = meta.icon;
  const bankAccount = bankAccounts.find((a) => a.id === expense.bankAccountId);
  const linkedStage = stages.find((s) => s.id === expense.stageId);
  const linkedChecklistItem = linkedStage?.checklist.find((c) => c.id === expense.checklistItemId);

  return (
    <>
      <Sheet open={!!expense} onClose={onClose} title="Chi tiết khoản chi">
        <div className="pt-1">
          <div className="flex items-center gap-3 mb-5">
            <div className="h-12 w-12 rounded-2xl bg-primary-light text-primary-dark flex items-center justify-center">
              <Icon size={22} />
            </div>
            <div className="min-w-0">
              <p className="font-semibold text-[16px] truncate">{expense.description}</p>
              <div className="flex items-center gap-1.5 flex-wrap">
                <Badge tone="primary">{meta.label}</Badge>
                {expense.sepayTransactionId && <Badge tone="success">Đồng bộ từ SePay</Badge>}
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-surface-2 p-4 mb-4">
            <p className="text-xs text-text-secondary mb-1">Số tiền</p>
            <p className="text-2xl font-bold tabular-nums">{formatCurrency(expense.amount)}</p>
          </div>

          <div className="space-y-3 mb-6">
            <div className="flex items-center justify-between text-sm">
              <span className="text-text-secondary">Ngày chi</span>
              <span className="font-medium">{formatDate(expense.date)}</span>
            </div>
            {expense.attachmentName && (
              <div className="flex items-center justify-between text-sm">
                <span className="text-text-secondary">Đính kèm</span>
                <span className="font-medium flex items-center gap-1.5">
                  <Paperclip size={14} />
                  {expense.attachmentName}
                </span>
              </div>
            )}
            {bankAccount && (
              <div className="flex items-center justify-between text-sm">
                <span className="text-text-secondary">Chi từ tài khoản</span>
                <span className="font-medium flex items-center gap-1.5">
                  <Landmark size={14} />
                  {bankAccount.bankName} · {bankAccount.accountNumber}
                </span>
              </div>
            )}
            {(linkedStage || linkedChecklistItem) && (
              <div className="flex items-center justify-between text-sm gap-2">
                <span className="text-text-secondary shrink-0">Việc cần làm</span>
                <span className="font-medium flex items-center gap-1.5 text-right min-w-0">
                  <ListChecks size={14} className="shrink-0" />
                  <span className="truncate">
                    {linkedChecklistItem?.title ?? linkedStage?.name}
                    {linkedChecklistItem && linkedStage ? ` (${linkedStage.name})` : ""}
                  </span>
                </span>
              </div>
            )}
          </div>

          <div className="flex gap-2">
            <Button variant="outline" className="flex-1" onClick={() => onEdit(expense)}>
              <Pencil size={16} /> Sửa
            </Button>
            <Button
              variant="danger"
              className="flex-1"
              onClick={() => setConfirmDelete(true)}
            >
              <Trash2 size={16} /> Xóa
            </Button>
          </div>
        </div>
      </Sheet>

      <ConfirmDialog
        open={confirmDelete}
        title="Xóa khoản chi này?"
        description="Hành động này không thể hoàn tác."
        onCancel={() => setConfirmDelete(false)}
        onConfirm={() => {
          deleteExpense(expense.id);
          setConfirmDelete(false);
          onClose();
          notify.success("Đã xóa khoản chi");
        }}
      />
    </>
  );
}

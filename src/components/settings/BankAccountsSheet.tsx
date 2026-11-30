"use client";

import { useState } from "react";
import { Landmark, Pencil, Plus, RefreshCw, Trash2 } from "lucide-react";
import { Sheet } from "@/components/ui/Sheet";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { BankAccountFormSheet } from "./BankAccountFormSheet";
import { SepaySyncSheet } from "./SepaySyncSheet";
import { useAppStore } from "@/lib/store";
import { BankAccount } from "@/lib/types";
import { formatCurrency } from "@/lib/format";
import { notify } from "@/lib/toast";

export function BankAccountsSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const bankAccounts = useAppStore((s) => s.bankAccounts);
  const expenses = useAppStore((s) => s.expenses);
  const deleteBankAccount = useAppStore((s) => s.deleteBankAccount);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<BankAccount | undefined>(undefined);
  const [confirmDelete, setConfirmDelete] = useState<BankAccount | null>(null);
  const [sepayOpen, setSepayOpen] = useState(false);

  const spentByAccount = (accountId: string) =>
    expenses
      .filter((e) => e.bankAccountId === accountId)
      .reduce((sum, e) => sum + e.amount, 0);

  return (
    <>
      <Sheet open={open} onClose={onClose} title="🏦 Tài khoản ngân hàng">
        <div className="pt-1 space-y-4">
          <p className="text-sm text-text-secondary leading-relaxed">
            Thêm tài khoản bạn dùng để chuyển khoản thanh toán — khi ghi khoản chi, chọn tài khoản
            đã chi để biết dòng tiền ra vào từng tài khoản.
          </p>

          {bankAccounts.length === 0 ? (
            <EmptyState
              icon={Landmark}
              title="Chưa có tài khoản nào"
              description="Thêm tài khoản ngân hàng đầu tiên để theo dõi dòng tiền chi ra."
            />
          ) : (
            <div className="space-y-3">
              {bankAccounts.map((a) => (
                <div key={a.id} className="rounded-2xl border border-border p-3.5">
                  <div className="flex items-start gap-3">
                    <div className="h-10 w-10 rounded-2xl bg-primary-light text-primary-dark flex items-center justify-center shrink-0">
                      <Landmark size={18} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-[15px] truncate">{a.bankName}</p>
                      <p className="text-sm text-text-secondary truncate">{a.accountNumber}</p>
                      {a.accountHolder && (
                        <p className="text-xs text-text-secondary truncate">{a.accountHolder}</p>
                      )}
                    </div>
                    <div className="flex gap-1 shrink-0">
                      <button
                        onClick={() => {
                          setEditing(a);
                          setFormOpen(true);
                        }}
                        aria-label="Sửa tài khoản"
                        className="h-8 w-8 rounded-full flex items-center justify-center bg-surface-2 text-text-secondary"
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        onClick={() => setConfirmDelete(a)}
                        aria-label="Xóa tài khoản"
                        className="h-8 w-8 rounded-full flex items-center justify-center bg-surface-2 text-danger"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                  <div className="mt-2.5 pt-2.5 border-t border-border flex items-center justify-between text-sm">
                    <span className="text-text-secondary">Đã chi qua tài khoản này</span>
                    <span className="font-semibold tabular-nums">
                      {formatCurrency(spentByAccount(a.id))}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}

          <Button
            variant="outline"
            className="w-full"
            onClick={() => {
              setEditing(undefined);
              setFormOpen(true);
            }}
          >
            <Plus size={16} /> Thêm tài khoản
          </Button>

          <Button variant="outline" className="w-full" onClick={() => setSepayOpen(true)}>
            <RefreshCw size={16} /> Đồng bộ giao dịch từ SePay
          </Button>
        </div>
      </Sheet>

      <BankAccountFormSheet open={formOpen} onClose={() => setFormOpen(false)} editing={editing} />
      <SepaySyncSheet open={sepayOpen} onClose={() => setSepayOpen(false)} />

      <ConfirmDialog
        open={!!confirmDelete}
        title="Xóa tài khoản này?"
        description="Các khoản chi đã gắn với tài khoản này sẽ không còn liên kết, nhưng vẫn giữ nguyên dữ liệu chi phí."
        onCancel={() => setConfirmDelete(null)}
        onConfirm={() => {
          if (confirmDelete) {
            deleteBankAccount(confirmDelete.id);
            notify.success("Đã xóa tài khoản");
          }
          setConfirmDelete(null);
        }}
      />
    </>
  );
}

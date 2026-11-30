"use client";

import { useState } from "react";
import { Eye, EyeOff, Landmark, RefreshCw, Trash2 } from "lucide-react";
import { Sheet } from "@/components/ui/Sheet";
import { Button } from "@/components/ui/Button";
import { FieldLabel, Input } from "@/components/ui/Field";
import { useSepayKeyStore } from "@/lib/sepay-key-store";
import { useAppStore } from "@/lib/store";
import { formatCurrency, formatDate } from "@/lib/format";
import { notify } from "@/lib/toast";
import type { SyncedTransaction } from "@/lib/sepay-types";

export function SepaySyncSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const apiToken = useSepayKeyStore((s) => s.apiToken);
  const setApiToken = useSepayKeyStore((s) => s.setApiToken);
  const clearApiToken = useSepayKeyStore((s) => s.clearApiToken);

  const expenses = useAppStore((s) => s.expenses);
  const bankAccounts = useAppStore((s) => s.bankAccounts);
  const addExpense = useAppStore((s) => s.addExpense);

  const [draftToken, setDraftToken] = useState(apiToken);
  const [visible, setVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [transactions, setTransactions] = useState<SyncedTransaction[] | null>(null);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [importing, setImporting] = useState(false);

  const hasToken = apiToken.length > 0;
  const isDirty = draftToken.trim() !== apiToken;
  const importedIds = new Set(
    expenses.map((e) => e.sepayTransactionId).filter((id): id is string => !!id)
  );

  const fetchTransactions = async () => {
    setLoading(true);
    setTransactions(null);
    try {
      const res = await fetch("/api/sepay-transactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ apiToken }),
      });
      const data = await res.json();
      if (!data.ok) {
        notify.error(data.message ?? "Không lấy được giao dịch từ SePay.");
        return;
      }
      const list: SyncedTransaction[] = data.transactions ?? [];
      setTransactions(list);
      setSelected(new Set(list.filter((t) => !importedIds.has(t.id)).map((t) => t.id)));
    } catch {
      notify.error("Không thể kết nối tới SePay lúc này.");
    } finally {
      setLoading(false);
    }
  };

  const toggle = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleImport = () => {
    if (!transactions) return;
    setImporting(true);
    let count = 0;
    for (const t of transactions) {
      if (!selected.has(t.id) || importedIds.has(t.id)) continue;
      const matchedAccount = bankAccounts.find((a) => a.accountNumber === t.accountNumber);
      addExpense({
        amount: t.amount,
        description: t.content,
        category: "khac",
        date: t.date,
        bankAccountId: matchedAccount?.id,
        sepayTransactionId: t.id,
      });
      count += 1;
    }
    setImporting(false);
    if (count > 0) {
      notify.success(`Đã nhập ${count} khoản chi từ SePay`);
    }
    onClose();
  };

  return (
    <Sheet open={open} onClose={onClose} title="Đồng bộ SePay">
      <div className="pt-1 space-y-5">
        {!hasToken || isDirty ? (
          <>
            <p className="text-sm text-text-secondary leading-relaxed">
              Dán SePay API token (tạo tại my.sepay.vn → Cấu hình công ty → API Access) để đồng bộ
              lịch sử giao dịch chuyển tiền ra thành các khoản chi.
            </p>
            <div>
              <FieldLabel optional>API token</FieldLabel>
              <div className="relative">
                <Input
                  type={visible ? "text" : "password"}
                  value={draftToken}
                  onChange={(e) => setDraftToken(e.target.value)}
                  placeholder="Dán API token tại đây"
                  className="pr-11"
                  autoComplete="off"
                />
                <button
                  type="button"
                  onClick={() => setVisible((v) => !v)}
                  aria-label={visible ? "Ẩn token" : "Hiện token"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-text-secondary"
                >
                  {visible ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>
            <Button
              className="w-full"
              size="lg"
              disabled={!draftToken.trim()}
              onClick={() => {
                setApiToken(draftToken);
                notify.success("Đã lưu SePay API token");
              }}
            >
              Lưu token
            </Button>
            <p className="text-xs text-text-secondary leading-relaxed">
              Token chỉ được lưu trên thiết bị này (localStorage), chỉ dùng để lấy giao dịch khi
              bạn bấm đồng bộ — không đồng bộ lên máy chủ nào khác ngoài SePay.
            </p>
          </>
        ) : (
          <>
            <div className="flex items-center justify-between">
              <p className="text-sm text-text-secondary">Đã kết nối SePay</p>
              <button
                onClick={() => {
                  clearApiToken();
                  setDraftToken("");
                  setTransactions(null);
                }}
                className="text-xs font-medium text-danger flex items-center gap-1"
              >
                <Trash2 size={13} /> Ngắt kết nối
              </button>
            </div>

            <Button className="w-full" disabled={loading} onClick={fetchTransactions}>
              <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
              {loading ? "Đang tải giao dịch..." : "Tải giao dịch gần đây"}
            </Button>

            {transactions && transactions.length === 0 && (
              <p className="text-sm text-text-secondary text-center py-4">
                Không có giao dịch chuyển ra nào gần đây.
              </p>
            )}

            {transactions && transactions.length > 0 && (
              <div className="space-y-2">
                {transactions.map((t) => {
                  const already = importedIds.has(t.id);
                  return (
                    <label
                      key={t.id}
                      className={`flex items-center gap-3 rounded-2xl border p-3 ${
                        already ? "border-border bg-surface-2 opacity-60" : "border-border"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={already || selected.has(t.id)}
                        disabled={already}
                        onChange={() => toggle(t.id)}
                        className="h-4 w-4 shrink-0"
                      />
                      <Landmark size={16} className="text-text-secondary shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{t.content}</p>
                        <p className="text-xs text-text-secondary">
                          {formatDate(t.date)} · {t.bankBrandName}
                          {already && " · Đã nhập"}
                        </p>
                      </div>
                      <span className="text-sm font-semibold tabular-nums shrink-0">
                        {formatCurrency(t.amount)}
                      </span>
                    </label>
                  );
                })}

                <Button
                  className="w-full"
                  size="lg"
                  disabled={importing || selected.size === 0}
                  onClick={handleImport}
                >
                  Nhập {selected.size > 0 ? `${selected.size} ` : ""}giao dịch đã chọn
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </Sheet>
  );
}

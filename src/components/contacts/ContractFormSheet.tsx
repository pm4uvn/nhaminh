"use client";

import { useEffect, useState } from "react";
import { Sparkles } from "lucide-react";
import { Sheet } from "@/components/ui/Sheet";
import { FieldLabel, Input, Textarea } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { CurrencyInput } from "@/components/ui/CurrencyInput";
import { ContractScanSheet, ContractScanValues } from "./ContractScanSheet";
import { useAppStore } from "@/lib/store";
import { ContractRecord, ContractStatus, ExpenseCategory } from "@/lib/types";
import { CONTRACT_STATUS_META, contractValueWithVat } from "@/lib/contracts";
import { EXPENSE_CATEGORIES } from "@/lib/meta";
import { formatCurrency } from "@/lib/format";
import { notify } from "@/lib/toast";
import { cn } from "@/lib/utils";

const STATUS_OPTIONS: ContractStatus[] = ["draft", "signed", "completed"];
const VAT_OPTIONS = [0, 5, 8, 10];

export function ContractFormSheet({
  open,
  onClose,
  editing,
}: {
  open: boolean;
  onClose: () => void;
  editing?: ContractRecord;
}) {
  const contacts = useAppStore((s) => s.contacts);
  const addContractRecord = useAppStore((s) => s.addContractRecord);
  const updateContractRecord = useAppStore((s) => s.updateContractRecord);
  const addInstallment = useAppStore((s) => s.addInstallment);

  const [contractNumber, setContractNumber] = useState("");
  const [title, setTitle] = useState("");
  const [contactId, setContactId] = useState("");
  const [value, setValue] = useState(0);
  const [vatPercent, setVatPercent] = useState(0);
  const [signedDate, setSignedDate] = useState("");
  const [completionDate, setCompletionDate] = useState("");
  const [status, setStatus] = useState<ContractStatus>("draft");
  const [note, setNote] = useState("");
  const [category, setCategory] = useState<ExpenseCategory | "">("");
  const [scanOpen, setScanOpen] = useState(false);
  const [pendingInstallments, setPendingInstallments] = useState<
    { label: string; amount: number }[]
  >([]);

  useEffect(() => {
    if (open) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- resets form fields each time the sheet opens
      setContractNumber(editing?.contractNumber ?? "");
      setTitle(editing?.title ?? "");
      setContactId(editing?.contactId ?? "");
      setValue(editing?.value ?? 0);
      setVatPercent(editing?.vatPercent ?? 0);
      setSignedDate(editing?.signedDate ?? "");
      setCompletionDate(editing?.completionDate ?? "");
      setStatus(editing?.status ?? "draft");
      setNote(editing?.note ?? "");
      setCategory(editing?.category ?? "");
      setPendingInstallments([]);
    }
  }, [open, editing]);

  const canSave = title.trim().length > 0 && contractNumber.trim().length > 0;

  const applyScan = (values: ContractScanValues) => {
    if (values.contractNumber !== undefined) setContractNumber(values.contractNumber);
    if (values.title !== undefined) setTitle(values.title);
    if (values.contactId !== undefined) setContactId(values.contactId);
    if (values.value !== undefined) setValue(values.value);
    if (values.vatPercent !== undefined) setVatPercent(values.vatPercent);
    if (values.signedDate !== undefined) setSignedDate(values.signedDate);
    if (values.completionDate !== undefined) setCompletionDate(values.completionDate);
    // Luôn CHỜ tới khi bấm "Lưu" mới thật sự ghi vào store — kể cả khi đang
    // SỬA hợp đồng có sẵn. Trước đây chế độ sửa ghi thẳng ngay khi quét
    // xong, nên nếu người dùng thoát ra mà không bấm "Lưu" (vd đổi ý không
    // sửa gì khác), các đợt thanh toán vừa quét vẫn bị lưu lại — không đúng
    // với hành vi "Lưu/Hủy" người dùng mong đợi.
    if (values.installments && values.installments.length > 0) {
      setPendingInstallments((prev) => [...prev, ...values.installments!]);
    }
  };

  const handleSave = () => {
    if (!canSave) return;
    const patch = {
      contractNumber: contractNumber.trim(),
      title: title.trim(),
      contactId: contactId || undefined,
      value,
      vatPercent,
      signedDate: signedDate || undefined,
      completionDate: completionDate || undefined,
      status,
      note: note.trim() || undefined,
      category: category || undefined,
    };
    if (editing) {
      updateContractRecord(editing.id, patch);
      for (const inst of pendingInstallments) addInstallment(editing.id, inst);
      notify.success("Đã cập nhật hợp đồng");
    } else {
      const newId = addContractRecord(patch);
      for (const inst of pendingInstallments) addInstallment(newId, inst);
      notify.success("Đã thêm hợp đồng mới");
    }
    onClose();
  };

  return (
    <>
      <Sheet open={open} onClose={onClose} title={editing ? "Sửa hợp đồng" : "Thêm hợp đồng"}>
      <div className="space-y-5 pt-1">
        <button
          type="button"
          onClick={() => setScanOpen(true)}
          className="w-full flex items-center gap-3 bg-primary-light rounded-2xl px-4 py-3 text-left"
        >
          <div className="h-9 w-9 rounded-xl bg-surface text-primary-dark flex items-center justify-center shrink-0">
            <Sparkles size={16} />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-primary-dark">Quét hợp đồng (AI)</p>
            <p className="text-xs text-primary-dark/70">Tự điền thông tin và lịch thanh toán từ ảnh/PDF</p>
          </div>
        </button>

        <div>
          <FieldLabel>Số hợp đồng</FieldLabel>
          <Input
            autoFocus
            placeholder="Ví dụ: HĐTC-2026/01"
            value={contractNumber}
            onChange={(e) => setContractNumber(e.target.value)}
          />
        </div>

        <div>
          <FieldLabel>Tên hợp đồng</FieldLabel>
          <Input
            placeholder="Ví dụ: Hợp đồng thi công phần thô"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>

        <div>
          <FieldLabel optional>Nhà thầu / NCC</FieldLabel>
          <select
            value={contactId}
            onChange={(e) => setContactId(e.target.value)}
            className="w-full h-12 rounded-2xl bg-surface-2 border border-border px-4 text-[15px] focus:outline-none focus:ring-2 focus:ring-primary/40"
          >
            <option value="">Chưa gắn</option>
            {contacts.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} · {c.role}
              </option>
            ))}
          </select>
        </div>

        <div>
          <FieldLabel optional>Giá trị hợp đồng (chưa gồm VAT)</FieldLabel>
          <CurrencyInput value={value} onChange={setValue} />
        </div>

        <div>
          <FieldLabel optional>Thuế VAT</FieldLabel>
          <div className="flex gap-2">
            {VAT_OPTIONS.map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setVatPercent(v)}
                className={cn(
                  "flex-1 text-sm font-medium py-2 rounded-xl",
                  vatPercent === v ? "bg-primary text-white" : "bg-surface-2 text-text-secondary"
                )}
              >
                {v}%
              </button>
            ))}
          </div>
          {value > 0 && (
            <p className="text-xs text-text-secondary mt-1.5">
              Giá trị gồm VAT: {formatCurrency(contractValueWithVat({ value, vatPercent }))}
            </p>
          )}
        </div>

        <div>
          <FieldLabel optional>Gắn vào nhóm chi phí</FieldLabel>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as ExpenseCategory | "")}
            className="w-full h-12 rounded-2xl bg-surface-2 border border-border px-4 text-[15px] focus:outline-none focus:ring-2 focus:ring-primary/40"
          >
            <option value="">Không gắn</option>
            {EXPENSE_CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
          <p className="text-xs text-text-secondary mt-1.5">
            Giá trị hợp đồng sẽ cộng vào &quot;Ước tính&quot; của nhóm này trên dashboard Chi phí.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <FieldLabel optional>Ngày ký</FieldLabel>
            <Input type="date" value={signedDate} onChange={(e) => setSignedDate(e.target.value)} />
          </div>
          <div>
            <FieldLabel optional>Ngày hoàn thành</FieldLabel>
            <Input
              type="date"
              value={completionDate}
              onChange={(e) => setCompletionDate(e.target.value)}
            />
          </div>
        </div>

        <div>
          <FieldLabel optional>Trạng thái</FieldLabel>
          <div className="flex gap-2">
            {STATUS_OPTIONS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setStatus(s)}
                className={cn(
                  "flex-1 text-sm font-medium py-2 rounded-xl",
                  status === s ? "bg-primary text-white" : "bg-surface-2 text-text-secondary"
                )}
              >
                {CONTRACT_STATUS_META[s].label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <FieldLabel optional>Ghi chú</FieldLabel>
          <Textarea value={note} onChange={(e) => setNote(e.target.value)} />
        </div>

        {pendingInstallments.length > 0 && (
          <div>
            <FieldLabel>
              Các đợt thanh toán sẽ thêm sau khi lưu ({pendingInstallments.length})
            </FieldLabel>
            <div className="space-y-1.5">
              {pendingInstallments.map((inst, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between bg-surface-2 rounded-xl px-3 py-2 text-sm"
                >
                  <span className="truncate">{inst.label}</span>
                  <span className="font-medium tabular-nums shrink-0 ml-2">
                    {formatCurrency(inst.amount)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        <Button className="w-full" size="lg" disabled={!canSave} onClick={handleSave}>
          Lưu
        </Button>
      </div>
      </Sheet>

      <ContractScanSheet open={scanOpen} onClose={() => setScanOpen(false)} onApply={applyScan} />
    </>
  );
}

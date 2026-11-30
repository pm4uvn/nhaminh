"use client";

import { useEffect, useState } from "react";
import { Sheet } from "@/components/ui/Sheet";
import { FieldLabel, Input } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { useAppStore } from "@/lib/store";
import { BankAccount } from "@/lib/types";
import { notify } from "@/lib/toast";

export function BankAccountFormSheet({
  open,
  onClose,
  editing,
}: {
  open: boolean;
  onClose: () => void;
  editing?: BankAccount;
}) {
  const addBankAccount = useAppStore((s) => s.addBankAccount);
  const updateBankAccount = useAppStore((s) => s.updateBankAccount);

  const [bankName, setBankName] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [accountHolder, setAccountHolder] = useState("");

  useEffect(() => {
    if (open) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- resets form fields each time the sheet opens
      setBankName(editing?.bankName ?? "");
      setAccountNumber(editing?.accountNumber ?? "");
      setAccountHolder(editing?.accountHolder ?? "");
    }
  }, [open, editing]);

  const canSave = bankName.trim().length > 0 && accountNumber.trim().length > 0;

  const handleSave = () => {
    if (!canSave) return;
    if (editing) {
      updateBankAccount(editing.id, {
        bankName: bankName.trim(),
        accountNumber: accountNumber.trim(),
        accountHolder: accountHolder.trim() || undefined,
      });
      notify.success("Đã cập nhật tài khoản");
    } else {
      addBankAccount({
        bankName: bankName.trim(),
        accountNumber: accountNumber.trim(),
        accountHolder: accountHolder.trim() || undefined,
      });
      notify.success("Đã thêm tài khoản ngân hàng");
    }
    onClose();
  };

  return (
    <Sheet open={open} onClose={onClose} title={editing ? "Sửa tài khoản" : "Thêm tài khoản ngân hàng"}>
      <div className="space-y-5 pt-1">
        <div>
          <FieldLabel>Ngân hàng</FieldLabel>
          <Input
            autoFocus
            placeholder="Ví dụ: Vietcombank"
            value={bankName}
            onChange={(e) => setBankName(e.target.value)}
          />
        </div>

        <div>
          <FieldLabel>Số tài khoản</FieldLabel>
          <Input
            placeholder="Ví dụ: 0071000123456"
            inputMode="numeric"
            value={accountNumber}
            onChange={(e) => setAccountNumber(e.target.value)}
          />
        </div>

        <div>
          <FieldLabel optional>Chủ tài khoản</FieldLabel>
          <Input
            placeholder="Tên trên tài khoản"
            value={accountHolder}
            onChange={(e) => setAccountHolder(e.target.value)}
          />
        </div>

        <Button className="w-full" size="lg" disabled={!canSave} onClick={handleSave}>
          Lưu
        </Button>
      </div>
    </Sheet>
  );
}

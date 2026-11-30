"use client";

import { useEffect, useState } from "react";
import { Sheet } from "@/components/ui/Sheet";
import { FieldLabel } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { CurrencyInput } from "@/components/ui/CurrencyInput";
import { useAppStore } from "@/lib/store";
import { contractTotalForCategory } from "@/lib/calculations";
import { formatCurrency } from "@/lib/format";
import { EXPENSE_CATEGORIES } from "@/lib/meta";
import { ExpenseCategory } from "@/lib/types";
import { notify } from "@/lib/toast";

export function CategoryEstimateSheet({
  category,
  onClose,
}: {
  category: ExpenseCategory | null;
  onClose: () => void;
}) {
  const homeProfile = useAppStore((s) => s.homeProfile);
  const contractRecords = useAppStore((s) => s.contractRecords);
  const updateHomeProfile = useAppStore((s) => s.updateHomeProfile);

  const [amount, setAmount] = useState(0);

  useEffect(() => {
    if (category) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reset mỗi lần mở sheet cho 1 nhóm khác
      setAmount(homeProfile?.categoryEstimates?.[category] ?? 0);
    }
  }, [category, homeProfile]);

  if (!category) return null;

  const label = EXPENSE_CATEGORIES.find((c) => c.value === category)?.label ?? category;
  const fromContracts = contractTotalForCategory(contractRecords, category);

  const handleSave = () => {
    updateHomeProfile({
      categoryEstimates: { ...(homeProfile?.categoryEstimates ?? {}), [category]: amount },
    });
    notify.success("Đã lưu ước tính");
    onClose();
  };

  return (
    <Sheet open={!!category} onClose={onClose} title={`Ước tính — ${label}`}>
      <div className="space-y-5 pt-1">
        {fromContracts > 0 && (
          <p className="text-xs text-text-secondary">
            Đã có {formatCurrency(fromContracts)} từ hợp đồng gắn nhóm này (sửa ở mục Hợp đồng) — số bạn
            nhập dưới đây sẽ cộng thêm vào, dành cho phần chưa có hợp đồng.
          </p>
        )}
        <div>
          <FieldLabel optional>Ước tính thêm (chưa có hợp đồng)</FieldLabel>
          <CurrencyInput value={amount} onChange={setAmount} autoFocus />
        </div>
        <Button className="w-full" size="lg" onClick={handleSave}>
          Lưu ước tính
        </Button>
      </div>
    </Sheet>
  );
}

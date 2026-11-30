import { FileSignature } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Contact, ContractRecord } from "@/lib/types";
import { CONTRACT_STATUS_META, contractProgressPercent, contractValueWithVat } from "@/lib/contracts";
import { formatCurrency, formatDate } from "@/lib/format";

export function ContractCard({
  contract,
  contact,
  onClick,
}: {
  contract: ContractRecord;
  contact?: Contact;
  onClick: () => void;
}) {
  const statusMeta = CONTRACT_STATUS_META[contract.status];
  const progress = contractProgressPercent(contract);

  return (
    <button
      onClick={onClick}
      className="w-full text-left rounded-2xl border border-border bg-surface p-4 active:bg-surface-2 transition-colors"
    >
      <div className="flex items-start justify-between gap-2 mb-1">
        <div className="flex items-center gap-2 min-w-0">
          <FileSignature size={15} className="text-text-secondary shrink-0" />
          <p className="text-sm font-semibold truncate">{contract.contractNumber}</p>
        </div>
        <Badge tone={statusMeta.tone}>{statusMeta.label}</Badge>
      </div>

      <p className="text-[15px] font-medium mb-0.5">{contract.title}</p>
      <p className="text-xs text-text-secondary mb-3">{contact?.name ?? "Chưa gắn nhà thầu"}</p>

      <div className="flex items-center justify-between text-sm mb-1.5">
        <span className="text-text-secondary">Giá trị gồm VAT</span>
        <span className="font-semibold tabular-nums">
          {formatCurrency(contractValueWithVat(contract))}
        </span>
      </div>

      <ProgressBar value={progress} className="h-2 mb-1.5" />
      <div className="flex items-center justify-between text-xs text-text-secondary">
        <span>Đã thanh toán {progress}%</span>
        {contract.completionDate && <span>Hoàn thành {formatDate(contract.completionDate)}</span>}
      </div>
    </button>
  );
}

import { ContractRecord, ContractStatus } from "./types";

export const CONTRACT_STATUS_META: Record<
  ContractStatus,
  { label: string; tone: "neutral" | "primary" | "success" }
> = {
  draft: { label: "Nháp", tone: "neutral" },
  signed: { label: "Đã ký", tone: "primary" },
  completed: { label: "Hoàn thành", tone: "success" },
};

/** Giá trị hợp đồng gồm VAT, làm tròn đến đồng */
export function contractValueWithVat(contract: Pick<ContractRecord, "value" | "vatPercent">): number {
  return Math.round(contract.value * (1 + contract.vatPercent / 100));
}

export function contractPaidAmount(contract: ContractRecord): number {
  return contract.installments.filter((i) => i.paid).reduce((sum, i) => sum + i.amount, 0);
}

export function contractPaidCount(contract: ContractRecord): number {
  return contract.installments.filter((i) => i.paid).length;
}

/** % đã thanh toán trên giá trị hợp đồng gồm VAT */
export function contractProgressPercent(contract: ContractRecord): number {
  const total = contractValueWithVat(contract);
  if (total <= 0) return 0;
  return Math.min(100, Math.round((contractPaidAmount(contract) / total) * 100));
}

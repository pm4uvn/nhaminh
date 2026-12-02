"use client";

import { useState } from "react";
import Link from "next/link";
import { KeyRound, ScanLine, Sparkles } from "lucide-react";
import { Sheet } from "@/components/ui/Sheet";
import { Button } from "@/components/ui/Button";
import { FieldLabel, Input } from "@/components/ui/Field";
import { useAppStore } from "@/lib/store";
import { useGeminiKeyStore } from "@/lib/gemini-key-store";
import { useGeminiModelStore } from "@/lib/gemini-model-store";
import { notify } from "@/lib/toast";

export interface ContractScanValues {
  contractNumber?: string;
  title?: string;
  contactId?: string;
  value?: number;
  vatPercent?: number;
  signedDate?: string;
  completionDate?: string;
  installments?: { label: string; amount: number }[];
}

interface ScanInstallment {
  label: string;
  amount: string; // chuỗi để còn sửa tay
  selected: boolean;
}

interface ContractField {
  key: "contractNumber" | "title" | "value" | "vatPercent" | "signedDate" | "completionDate";
  label: string;
  suffix?: string;
}

const CONTRACT_FIELDS: ContractField[] = [
  { key: "contractNumber", label: "Số hợp đồng" },
  { key: "title", label: "Tên hợp đồng" },
  { key: "value", label: "Giá trị (chưa VAT)", suffix: "đ" },
  { key: "vatPercent", label: "% VAT", suffix: "%" },
  { key: "signedDate", label: "Ngày ký" },
  { key: "completionDate", label: "Ngày hoàn thành" },
];

export function ContractScanSheet({
  open,
  onClose,
  onApply,
}: {
  open: boolean;
  onClose: () => void;
  onApply: (values: ContractScanValues) => void;
}) {
  const contacts = useAppStore((s) => s.contacts);
  const geminiApiKey = useGeminiKeyStore((s) => s.apiKey);
  const geminiModel = useGeminiModelStore((s) => s.selectedModel);

  const [scanning, setScanning] = useState(false);
  const [needsKey, setNeedsKey] = useState(false);
  const [result, setResult] = useState<Partial<Record<ContractField["key"], string>>>({});
  const [selected, setSelected] = useState<Set<ContractField["key"]>>(new Set());
  const [contractorName, setContractorName] = useState<string | null>(null);
  const [matchedContactId, setMatchedContactId] = useState<string | undefined>(undefined);
  const [installments, setInstallments] = useState<ScanInstallment[]>([]);
  const [rawText, setRawText] = useState<string | null>(null);

  const reset = () => {
    setResult({});
    setSelected(new Set());
    setContractorName(null);
    setMatchedContactId(undefined);
    setInstallments([]);
    setNeedsKey(false);
    setRawText(null);
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const scanContract = async (file: File) => {
    setScanning(true);
    setNeedsKey(false);
    setRawText(null);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
      const [, base64] = dataUrl.split(",");
      const res = await fetch("/api/ocr-contract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64: base64,
          mimeType: file.type,
          apiKey: geminiApiKey,
          model: geminiModel,
        }),
      });
      const data = await res.json();

      if (!data.ok) {
        if (data.code === "missing_key" || data.code === "invalid_key") setNeedsKey(true);
        notify.info(data.message ?? "Không đọc được hợp đồng này.");
        return;
      }

      if (data.source === "offline" && typeof data.rawText === "string") {
        setRawText(data.rawText);
        setNeedsKey(true);
        notify.info("Chưa có Gemini key nên chỉ đọc được chữ thô — xem bên dưới và nhập tay vào form.");
        return;
      }

      const next: Partial<Record<ContractField["key"], string>> = {};
      const found = new Set<ContractField["key"]>();
      for (const f of CONTRACT_FIELDS) {
        const v = data[f.key];
        if (v !== null && v !== undefined) {
          next[f.key] = String(v);
          found.add(f.key);
        }
      }
      setResult(next);
      setSelected(found);

      if (data.contractorName) {
        setContractorName(data.contractorName);
        const match = contacts.find(
          (c) => c.name.trim().toLowerCase() === String(data.contractorName).trim().toLowerCase()
        );
        setMatchedContactId(match?.id);
      }

      const scannedValue = typeof data.value === "number" ? data.value : undefined;
      const scannedVat = typeof data.vatPercent === "number" ? data.vatPercent : 0;
      const base = scannedValue !== undefined ? scannedValue * (1 + scannedVat / 100) : undefined;

      const insts: ScanInstallment[] = Array.isArray(data.installments)
        ? data.installments.map((i: { label: string; amount: number | null; percent: number | null }) => {
            const amount =
              i.amount ?? (i.percent != null && base !== undefined ? Math.round((base * i.percent) / 100) : null);
            return {
              label: i.label,
              amount: amount != null ? String(amount) : "",
              selected: amount != null,
            };
          })
        : [];
      setInstallments(insts);

      if (found.size === 0 && insts.length === 0) {
        notify.info("Không đọc được thông tin rõ ràng từ file này, bạn nhập tay giúp nhé.");
      } else {
        notify.success("Đã đọc được một số thông tin — kiểm tra lại rồi áp dụng nhé.");
      }
    } catch {
      notify.info("Không đọc được hợp đồng, bạn nhập tay giúp nhé.");
    } finally {
      setScanning(false);
    }
  };

  const toggleField = (key: ContractField["key"]) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const hasResult = Object.keys(result).length > 0 || installments.length > 0;

  const handleApply = () => {
    const values: ContractScanValues = {};
    for (const f of CONTRACT_FIELDS) {
      if (!selected.has(f.key) || result[f.key] === undefined) continue;
      if (f.key === "contractNumber" || f.key === "title" || f.key === "signedDate" || f.key === "completionDate") {
        (values as Record<string, string>)[f.key] = result[f.key]!;
      } else {
        const n = Number(result[f.key]);
        if (Number.isFinite(n)) (values as Record<string, number>)[f.key] = n;
      }
    }
    if (matchedContactId) values.contactId = matchedContactId;

    const selectedInstallments = installments
      .filter((i) => i.selected && i.label.trim() && Number(i.amount) > 0)
      .map((i) => ({ label: i.label.trim(), amount: Number(i.amount) }));
    if (selectedInstallments.length > 0) values.installments = selectedInstallments;

    onApply(values);
    notify.success("Đã điền các giá trị đã chọn — kiểm tra lại trước khi lưu.");
    handleClose();
  };

  return (
    <Sheet open={open} onClose={handleClose} title="Quét hợp đồng">
      <div className="space-y-5 pt-1">
        <p className="text-sm text-text-secondary leading-relaxed">
          Chụp ảnh, chọn ảnh hoặc file PDF hợp đồng — AI sẽ thử đọc số hợp đồng, giá trị, VAT,
          ngày ký/hoàn thành và lịch thanh toán để điền giúp bạn. Luôn kiểm tra lại trước khi áp
          dụng.
        </p>

        <label className="flex items-center gap-2 h-12 rounded-2xl bg-surface-2 border border-dashed border-border px-4 text-sm text-text-secondary cursor-pointer">
          {scanning ? (
            <ScanLine size={16} className="animate-pulse text-primary" />
          ) : (
            <Sparkles size={16} />
          )}
          <span className="truncate">
            {scanning ? "Đang đọc hợp đồng..." : "Chụp ảnh, chọn ảnh hoặc PDF hợp đồng"}
          </span>
          <input
            type="file"
            accept="image/*,application/pdf"
            capture="environment"
            className="hidden"
            disabled={scanning}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) scanContract(file);
            }}
          />
        </label>

        {needsKey && (
          <Link
            href="/settings"
            onClick={handleClose}
            className="flex items-center justify-center gap-2 rounded-2xl bg-warning/10 text-warning font-medium text-sm py-2.5"
          >
            <KeyRound size={15} /> Mở Cài đặt để thêm/sửa Gemini API key
          </Link>
        )}

        {rawText && (
          <div>
            <FieldLabel>Nội dung đọc được (chế độ miễn phí) — đọc và nhập tay vào form bên dưới</FieldLabel>
            <pre className="whitespace-pre-wrap text-xs text-text-secondary bg-surface-2 rounded-xl p-3 max-h-64 overflow-y-auto">
              {rawText}
            </pre>
          </div>
        )}

        {contractorName && (
          <p className="text-xs text-text-secondary">
            Nhà thầu/NCC đọc được: <span className="font-medium">{contractorName}</span>
            {matchedContactId
              ? " — đã khớp với nhà thầu có sẵn, sẽ tự gắn khi áp dụng."
              : " — chưa có trong danh sách, bạn thêm ở mục Nhà thầu & NCC nếu cần."}
          </p>
        )}

        {hasResult && (
          <div className="space-y-3">
            <p className="text-xs font-medium text-text-secondary">
              Chọn những thông tin muốn áp dụng — bạn có thể sửa lại trước khi dùng:
            </p>
            {CONTRACT_FIELDS.filter((f) => result[f.key] !== undefined).map((f) => (
              <div key={f.key} className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={selected.has(f.key)}
                  onChange={() => toggleField(f.key)}
                  className="h-5 w-5 shrink-0 accent-[var(--color-primary)]"
                  aria-label={`Áp dụng ${f.label}`}
                />
                <div className="flex-1 min-w-0">
                  <FieldLabel>{f.label}</FieldLabel>
                  <div className="relative">
                    <Input
                      value={result[f.key] ?? ""}
                      onChange={(e) => setResult((prev) => ({ ...prev, [f.key]: e.target.value }))}
                      className={f.suffix ? "pr-10" : undefined}
                    />
                    {f.suffix && (
                      <span className="absolute right-4 top-1/2 -translate-y-1/2 text-text-secondary text-sm">
                        {f.suffix}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}

            {installments.length > 0 && (
              <div>
                <FieldLabel>Lịch thanh toán đọc được ({installments.length} đợt)</FieldLabel>
                <div className="space-y-2">
                  {installments.map((inst, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={inst.selected}
                        onChange={() =>
                          setInstallments((prev) =>
                            prev.map((p, i) => (i === idx ? { ...p, selected: !p.selected } : p))
                          )
                        }
                        className="h-5 w-5 shrink-0 accent-[var(--color-primary)]"
                        aria-label={`Áp dụng đợt ${idx + 1}`}
                      />
                      <Input
                        value={inst.label}
                        onChange={(e) =>
                          setInstallments((prev) =>
                            prev.map((p, i) => (i === idx ? { ...p, label: e.target.value } : p))
                          )
                        }
                        className="flex-1"
                      />
                      <Input
                        value={inst.amount}
                        onChange={(e) =>
                          setInstallments((prev) =>
                            prev.map((p, i) =>
                              i === idx ? { ...p, amount: e.target.value.replace(/[^\d]/g, "") } : p
                            )
                          )
                        }
                        className="w-28 shrink-0"
                        placeholder="Số tiền"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            <Button
              className="w-full"
              size="lg"
              disabled={selected.size === 0 && installments.every((i) => !i.selected)}
              onClick={handleApply}
            >
              Áp dụng các mục đã chọn
            </Button>
          </div>
        )}
      </div>
    </Sheet>
  );
}

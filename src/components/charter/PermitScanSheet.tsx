"use client";

import { useState } from "react";
import Link from "next/link";
import { KeyRound, ScanLine, Sparkles } from "lucide-react";
import { Sheet } from "@/components/ui/Sheet";
import { Button } from "@/components/ui/Button";
import { FieldLabel, Input } from "@/components/ui/Field";
import { useGeminiKeyStore } from "@/lib/gemini-key-store";
import { useGeminiModelStore } from "@/lib/gemini-model-store";
import { notify } from "@/lib/toast";

export interface PermitScanValues {
  representative?: string;
  landAreaM2?: number;
  groundFloorAreaM2?: number;
  totalFloorAreaM2?: number;
  aboveGroundFloors?: number;
  basementFloors?: number;
}

interface PermitField {
  key: keyof PermitScanValues;
  label: string;
  suffix?: string;
}

const PERMIT_FIELDS: PermitField[] = [
  { key: "representative", label: "Chủ đầu tư / chủ hộ" },
  { key: "landAreaM2", label: "Diện tích đất", suffix: "m²" },
  { key: "groundFloorAreaM2", label: "Diện tích xây dựng tầng 1", suffix: "m²" },
  { key: "totalFloorAreaM2", label: "Tổng diện tích sàn", suffix: "m²" },
  { key: "aboveGroundFloors", label: "Số tầng được phép xây" },
  { key: "basementFloors", label: "Số tầng hầm" },
];

export function PermitScanSheet({
  open,
  onClose,
  onApply,
}: {
  open: boolean;
  onClose: () => void;
  onApply: (values: PermitScanValues) => void;
}) {
  const geminiApiKey = useGeminiKeyStore((s) => s.apiKey);
  const geminiModel = useGeminiModelStore((s) => s.selectedModel);

  const [scanning, setScanning] = useState(false);
  const [needsKey, setNeedsKey] = useState(false);
  const [result, setResult] = useState<Partial<Record<keyof PermitScanValues, string>>>({});
  const [selected, setSelected] = useState<Set<keyof PermitScanValues>>(new Set());
  const [rawText, setRawText] = useState<string | null>(null);

  const reset = () => {
    setResult({});
    setSelected(new Set());
    setNeedsKey(false);
    setRawText(null);
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const scanPermit = async (file: File) => {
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
      const res = await fetch("/api/ocr-permit", {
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
        notify.info(data.message ?? "Không đọc được giấy phép này.");
        return;
      }

      if (data.source === "offline" && typeof data.rawText === "string") {
        setRawText(data.rawText);
        setNeedsKey(true);
        notify.info("Chưa có Gemini key nên chỉ đọc được chữ thô — xem bên dưới và nhập tay vào form.");
        return;
      }

      const next: Partial<Record<keyof PermitScanValues, string>> = {};
      const found = new Set<keyof PermitScanValues>();
      for (const f of PERMIT_FIELDS) {
        const v = data[f.key];
        if (v !== null && v !== undefined) {
          next[f.key] = String(v);
          found.add(f.key);
        }
      }
      setResult(next);
      setSelected(found);

      if (found.size === 0) {
        notify.info("Không đọc được thông tin rõ ràng từ ảnh này, bạn nhập tay giúp nhé.");
      } else {
        notify.success("Đã đọc được một số thông tin — kiểm tra lại rồi áp dụng nhé.");
      }
    } catch {
      notify.info("Không đọc được giấy phép, bạn nhập tay giúp nhé.");
    } finally {
      setScanning(false);
    }
  };

  const toggle = (key: keyof PermitScanValues) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const hasResult = Object.keys(result).length > 0;

  const handleApply = () => {
    const values: PermitScanValues = {};
    for (const f of PERMIT_FIELDS) {
      if (!selected.has(f.key) || result[f.key] === undefined) continue;
      if (f.key === "representative") {
        values.representative = result[f.key];
      } else {
        const n = Number(result[f.key]);
        if (Number.isFinite(n)) (values as Record<string, number>)[f.key] = n;
      }
    }
    onApply(values);
    notify.success("Đã điền các giá trị đã chọn — kiểm tra lại trước khi lưu.");
    handleClose();
  };

  return (
    <Sheet open={open} onClose={handleClose} title="Quét giấy phép xây dựng">
      <div className="space-y-5 pt-1">
        <p className="text-sm text-text-secondary leading-relaxed">
          Chụp ảnh, chọn ảnh hoặc file PDF giấy phép xây dựng — AI sẽ thử đọc diện tích, số tầng
          và tên chủ đầu tư để điền giúp bạn. Luôn kiểm tra lại trước khi áp dụng.
        </p>

        <label className="flex items-center gap-2 h-12 rounded-2xl bg-surface-2 border border-dashed border-border px-4 text-sm text-text-secondary cursor-pointer">
          {scanning ? (
            <ScanLine size={16} className="animate-pulse text-primary" />
          ) : (
            <Sparkles size={16} />
          )}
          <span className="truncate">
            {scanning ? "Đang đọc giấy phép..." : "Chụp ảnh, chọn ảnh hoặc PDF giấy phép"}
          </span>
          <input
            type="file"
            accept="image/*,application/pdf"
            capture="environment"
            className="hidden"
            disabled={scanning}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) scanPermit(file);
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

        {hasResult && (
          <div className="space-y-3">
            <p className="text-xs font-medium text-text-secondary">
              Chọn những thông tin muốn áp dụng — bạn có thể sửa lại trước khi dùng:
            </p>
            {PERMIT_FIELDS.filter((f) => result[f.key] !== undefined).map((f) => (
              <div key={f.key} className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={selected.has(f.key)}
                  onChange={() => toggle(f.key)}
                  className="h-5 w-5 shrink-0 accent-[var(--color-primary)]"
                  aria-label={`Áp dụng ${f.label}`}
                />
                <div className="flex-1 min-w-0">
                  <FieldLabel>{f.label}</FieldLabel>
                  <div className="relative">
                    <Input
                      value={result[f.key] ?? ""}
                      onChange={(e) =>
                        setResult((prev) => ({ ...prev, [f.key]: e.target.value }))
                      }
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

            <Button className="w-full" size="lg" disabled={selected.size === 0} onClick={handleApply}>
              Áp dụng các mục đã chọn
            </Button>
          </div>
        )}
      </div>
    </Sheet>
  );
}

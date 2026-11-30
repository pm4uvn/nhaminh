"use client";

import { FieldLabel } from "@/components/ui/Field";
import { cn } from "@/lib/utils";

export function NumberField({
  label,
  optional = true,
  value,
  onChange,
  suffix,
  integer,
  error,
  placeholder = "Chưa bổ sung",
}: {
  label: string;
  optional?: boolean;
  value: number | undefined;
  onChange: (value: number | undefined) => void;
  suffix?: string;
  integer?: boolean;
  error?: string;
  placeholder?: string;
}) {
  return (
    <div>
      <FieldLabel optional={optional}>{label}</FieldLabel>
      <div className="relative">
        <input
          type="text"
          inputMode={integer ? "numeric" : "decimal"}
          value={value ?? ""}
          placeholder={placeholder}
          onChange={(e) => {
            const raw = e.target.value.replace(integer ? /[^\d]/g : /[^\d.]/g, "");
            if (raw === "") {
              onChange(undefined);
              return;
            }
            const n = Number(raw);
            onChange(Number.isFinite(n) ? n : undefined);
          }}
          className={cn(
            "w-full h-12 rounded-2xl bg-surface-2 border px-4 text-[15px] focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary placeholder:text-text-secondary",
            suffix && "pr-12",
            error ? "border-danger" : "border-border"
          )}
        />
        {suffix && (
          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-text-secondary text-sm">
            {suffix}
          </span>
        )}
      </div>
      {error && <p className="text-xs text-danger mt-1">{error}</p>}
    </div>
  );
}

"use client";

import { useEffect, useMemo, useState } from "react";
import { Sheet } from "@/components/ui/Sheet";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { FieldLabel, Input } from "@/components/ui/Field";
import { CurrencyInput } from "@/components/ui/CurrencyInput";
import { EmptyState } from "@/components/ui/EmptyState";
import { Info, Search } from "lucide-react";
import { useAppStore } from "@/lib/store";
import { formatCurrency } from "@/lib/format";
import {
  MATERIAL_CATEGORY_LABELS,
  MaterialOption,
  loadMaterialOptionsForCategory,
} from "@/lib/wbs-material-adapter";
import { cn } from "@/lib/utils";

export function WbsMaterialPickerSheet({
  open,
  onClose,
  taskId,
  categories,
}: {
  open: boolean;
  onClose: () => void;
  taskId: string;
  /** material_categories gợi ý từ template (có thể rỗng — khi đó chỉ nhập thủ công) */
  categories: string[];
}) {
  const addWbsTaskMaterial = useAppStore((s) => s.addWbsTaskMaterial);

  const [mode, setMode] = useState<"catalog" | "manual">(categories.length > 0 ? "catalog" : "manual");
  const [activeCategory, setActiveCategory] = useState<string | undefined>(categories[0]);
  const [options, setOptions] = useState<MaterialOption[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<MaterialOption | null>(null);
  const [quantity, setQuantity] = useState<string>("");

  const [manualName, setManualName] = useState("");
  const [manualUnit, setManualUnit] = useState("");
  const [manualPrice, setManualPrice] = useState(0);
  const [manualQuantity, setManualQuantity] = useState("");

  useEffect(() => {
    if (!open) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reset mỗi lần mở sheet
    setMode(categories.length > 0 ? "catalog" : "manual");
    setActiveCategory(categories[0]);
    setSelected(null);
    setQuantity("");
    setSearch("");
    setManualName("");
    setManualUnit("");
    setManualPrice(0);
    setManualQuantity("");
  }, [open, categories]);

  useEffect(() => {
    if (!open || mode !== "catalog" || !activeCategory) return;
    let cancelled = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- bắt đầu tải mỗi lần đổi nhóm vật liệu
    setLoading(true);
    loadMaterialOptionsForCategory(activeCategory).then((rows) => {
      if (!cancelled) {
        setOptions(rows);
        setLoading(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [open, mode, activeCategory]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return options;
    return options.filter((o) => o.nameSnapshot.toLowerCase().includes(q));
  }, [options, search]);

  function handleAddFromCatalog() {
    if (!selected || !activeCategory) return;
    const qty = quantity ? Number(quantity) : undefined;
    addWbsTaskMaterial(
      taskId,
      {
        categoryKey: activeCategory,
        sourceNamespace: selected.sourceNamespace,
        sourceProductId: selected.sourceProductId,
        sourcePriceId: selected.sourcePriceId,
        nameSnapshot: selected.nameSnapshot,
        unit: selected.unit,
        priceExVatVnd: selected.priceExVatVnd,
        region: selected.region,
        effectiveDate: selected.effectiveDate,
        sourceStatus: selected.sourceStatus,
      },
      qty
    );
    onClose();
  }

  function handleAddManual() {
    if (!manualName.trim()) return;
    const qty = manualQuantity ? Number(manualQuantity) : undefined;
    addWbsTaskMaterial(
      taskId,
      {
        categoryKey: activeCategory ?? "manual",
        sourceNamespace: "manual",
        sourceProductId: "manual",
        sourcePriceId: "manual",
        nameSnapshot: manualName,
        unit: manualUnit || "cái",
        priceExVatVnd: manualPrice,
      },
      qty
    );
    onClose();
  }

  return (
    <Sheet open={open} onClose={onClose} title="Thêm vật liệu">
      <div className="space-y-4 pt-1">
        {categories.length > 0 && (
          <div className="flex gap-2">
            <button
              onClick={() => setMode("catalog")}
              className={cn(
                "flex-1 rounded-xl border px-3 py-2 text-sm font-medium transition-colors",
                mode === "catalog"
                  ? "border-primary bg-primary-light text-primary-dark"
                  : "border-border bg-surface text-text-secondary"
              )}
            >
              Chọn từ bảng giá
            </button>
            <button
              onClick={() => setMode("manual")}
              className={cn(
                "flex-1 rounded-xl border px-3 py-2 text-sm font-medium transition-colors",
                mode === "manual"
                  ? "border-primary bg-primary-light text-primary-dark"
                  : "border-border bg-surface text-text-secondary"
              )}
            >
              Nhập thủ công
            </button>
          </div>
        )}

        {mode === "catalog" ? (
          <>
            {categories.length > 1 && (
              <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
                {categories.map((c) => (
                  <button
                    key={c}
                    onClick={() => setActiveCategory(c)}
                    className={cn(
                      "shrink-0 px-3.5 py-1.5 rounded-full text-sm font-medium border transition-colors",
                      activeCategory === c
                        ? "bg-primary text-white border-primary"
                        : "bg-surface text-text-secondary border-border"
                    )}
                  >
                    {MATERIAL_CATEGORY_LABELS[c] ?? c}
                  </button>
                ))}
              </div>
            )}

            <Card className="p-3.5 bg-primary-light border-none">
              <div className="flex items-start gap-2">
                <Info size={16} className="text-primary-dark mt-0.5 shrink-0" />
                <p className="text-xs text-primary-dark leading-relaxed">
                  Giá tham khảo từ bảng giá VLXD do nhà cung cấp tự kê khai, chưa xác minh hiệu lực
                  hiện tại. Giá được LƯU LẠI tại thời điểm chọn — nếu bảng giá đổi sau này, dự toán
                  đã chốt không đổi theo.
                </p>
              </div>
            </Card>

            <div className="relative">
              <Search
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-secondary"
              />
              <Input
                className="pl-10"
                placeholder="Tìm sản phẩm..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            {loading ? (
              <p className="text-sm text-text-secondary text-center py-6">Đang tải...</p>
            ) : filtered.length === 0 ? (
              <Card className="p-4">
                <EmptyState
                  icon={Info}
                  title="Chưa có dữ liệu giá cho nhóm này"
                  description="Thử nhóm khác hoặc chuyển sang nhập thủ công."
                />
              </Card>
            ) : (
              <div className="max-h-64 overflow-y-auto space-y-1.5">
                {filtered.map((o) => (
                  <button
                    key={`${o.sourceNamespace}-${o.sourcePriceId}`}
                    onClick={() => setSelected(o)}
                    className={cn(
                      "w-full text-left rounded-xl border p-3 transition-colors",
                      selected === o
                        ? "border-primary bg-primary-light"
                        : "border-border bg-surface"
                    )}
                  >
                    <p className="text-sm font-medium truncate">{o.nameSnapshot}</p>
                    <div className="flex items-center justify-between gap-2 mt-1">
                      <span className="text-xs text-text-secondary">{o.region}</span>
                      <span className="text-sm font-semibold tabular-nums">
                        {formatCurrency(o.priceExVatVnd)}/{o.unit}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            )}

            {selected && (
              <>
                <div>
                  <FieldLabel optional>Số lượng ({selected.unit})</FieldLabel>
                  <Input
                    type="number"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    placeholder="Để trống nếu chưa rõ khối lượng"
                  />
                </div>
                <Button className="w-full" onClick={handleAddFromCatalog}>
                  Thêm vật liệu này
                </Button>
              </>
            )}
          </>
        ) : (
          <div className="space-y-3">
            <div>
              <FieldLabel>Tên vật liệu</FieldLabel>
              <Input value={manualName} onChange={(e) => setManualName(e.target.value)} />
            </div>
            <div>
              <FieldLabel optional>Đơn vị</FieldLabel>
              <Input
                placeholder="m2, kg, cái..."
                value={manualUnit}
                onChange={(e) => setManualUnit(e.target.value)}
              />
            </div>
            <div>
              <FieldLabel optional>Đơn giá</FieldLabel>
              <CurrencyInput value={manualPrice} onChange={setManualPrice} />
            </div>
            <div>
              <FieldLabel optional>Số lượng</FieldLabel>
              <Input
                type="number"
                value={manualQuantity}
                onChange={(e) => setManualQuantity(e.target.value)}
              />
            </div>
            <Button className="w-full" disabled={!manualName.trim()} onClick={handleAddManual}>
              Thêm vật liệu này
            </Button>
          </div>
        )}
      </div>
    </Sheet>
  );
}

export function MaterialCategoryBadge({ categoryKey }: { categoryKey: string }) {
  return <Badge tone="neutral">{MATERIAL_CATEGORY_LABELS[categoryKey] ?? categoryKey}</Badge>;
}

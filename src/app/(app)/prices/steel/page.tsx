"use client";

import { useEffect, useMemo, useState } from "react";
import { Info, TrendingUp, TrendingDown } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import {
  listSteelCatalog,
  SteelCatalogRow,
  SteelCategory,
  SteelRegion,
  STEEL_CATEGORY_LABELS,
  STEEL_REGION_LABELS,
} from "@/lib/steel-prices";
import { formatCurrency, formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";

const REGIONS = Object.keys(STEEL_REGION_LABELS) as SteelRegion[];
const CATEGORIES = Object.keys(STEEL_CATEGORY_LABELS) as SteelCategory[];

interface ProductGroup {
  productCode: string;
  brandName: string;
  grade?: string;
  sizeDescription: string;
  category: SteelCategory;
  rows: SteelCatalogRow[];
}

export default function SteelPricesPage() {
  const [region, setRegion] = useState<SteelRegion>("HCM");
  const [brandCode, setBrandCode] = useState<string | null>(null);
  const [category, setCategory] = useState<SteelCategory | null>(null);
  const [rows, setRows] = useState<SteelCatalogRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- bắt đầu tải mỗi lần đổi bộ lọc
    setLoading(true);
    listSteelCatalog({ regionCode: region, brandCode: brandCode ?? undefined, category: category ?? undefined })
      .then((data) => {
        if (!cancelled) setRows(data);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [region, brandCode, category]);

  const brands = useMemo(() => {
    const map = new Map<string, string>();
    rows.forEach((r) => map.set(r.brandCode, r.brandName));
    return Array.from(map, ([code, name]) => ({ code, name }));
  }, [rows]);

  const groups = useMemo<ProductGroup[]>(() => {
    const byProduct = new Map<string, ProductGroup>();
    for (const r of rows) {
      const existing = byProduct.get(r.productCode);
      if (existing) {
        existing.rows.push(r);
      } else {
        byProduct.set(r.productCode, {
          productCode: r.productCode,
          brandName: r.brandName,
          grade: r.grade,
          sizeDescription: r.sizeDescription,
          category: r.category,
          rows: [r],
        });
      }
    }
    return Array.from(byProduct.values());
  }, [rows]);

  // Văn bản bảng giá đang hiển thị (có thể nhiều hơn 1 nếu trộn nhiều hãng) — hiện ghi chú nguồn gốc rõ ràng, tránh người dùng tưởng đây là giá bán lẻ tại công trình.
  const documents = useMemo(() => {
    const map = new Map<string, SteelCatalogRow>();
    rows.forEach((r) => {
      if (!map.has(r.priceDocumentCode)) map.set(r.priceDocumentCode, r);
    });
    return Array.from(map.values());
  }, [rows]);

  return (
    <div className="pb-6">
      <PageHeader title="Báo giá thép" onBack subtitle="Giá niêm yết nhà máy — tham khảo, chưa gồm VAT" />

      <div className="px-5 space-y-4">
        <Card className="p-3.5 bg-primary-light border-none">
          <div className="flex items-start gap-2">
            <Info size={16} className="text-primary-dark mt-0.5 shrink-0" />
            <p className="text-xs text-primary-dark leading-relaxed">
              Đây là giá niêm yết tại nhà máy/kho theo văn bản công bố của nhà sản xuất — <b>không phải giá bán lẻ
              giao tại công trình</b> (đại lý thường cộng thêm phí vận chuyển, chiết khấu...). Dùng để tham khảo khi
              đàm phán với nhà cung cấp, không dùng để chốt hợp đồng.
            </p>
          </div>
        </Card>

        <div>
          <p className="text-xs font-semibold text-text-secondary uppercase tracking-wide mb-2">Khu vực</p>
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
            {REGIONS.map((r) => (
              <Chip key={r} active={region === r} label={STEEL_REGION_LABELS[r]} onClick={() => setRegion(r)} />
            ))}
          </div>
        </div>

        <div>
          <p className="text-xs font-semibold text-text-secondary uppercase tracking-wide mb-2">Loại thép</p>
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
            <Chip active={category === null} label="Tất cả" onClick={() => setCategory(null)} />
            {CATEGORIES.map((c) => (
              <Chip
                key={c}
                active={category === c}
                label={STEEL_CATEGORY_LABELS[c]}
                onClick={() => setCategory(c)}
              />
            ))}
          </div>
        </div>

        {brands.length > 1 && (
          <div>
            <p className="text-xs font-semibold text-text-secondary uppercase tracking-wide mb-2">Thương hiệu</p>
            <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
              <Chip active={brandCode === null} label="Tất cả" onClick={() => setBrandCode(null)} />
              {brands.map((b) => (
                <Chip key={b.code} active={brandCode === b.code} label={b.name} onClick={() => setBrandCode(b.code)} />
              ))}
            </div>
          </div>
        )}

        {loading ? (
          <p className="text-sm text-text-secondary text-center py-8">Đang tải bảng giá...</p>
        ) : groups.length === 0 ? (
          <Card className="p-4">
            <EmptyState
              icon={Info}
              title="Chưa có giá cho lựa chọn này"
              description="Thử đổi khu vực hoặc loại thép khác."
            />
          </Card>
        ) : (
          <div className="space-y-3">
            {groups.map((g) => (
              <Card key={g.productCode} className="p-4">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="min-w-0">
                    <p className="font-semibold text-[15px] truncate">{g.sizeDescription}</p>
                    <p className="text-xs text-text-secondary">
                      {g.brandName}
                      {g.grade ? ` · Mác ${g.grade}` : ""}
                    </p>
                  </div>
                  <Badge tone="neutral" className="shrink-0">
                    {STEEL_CATEGORY_LABELS[g.category]}
                  </Badge>
                </div>
                <div className="divide-y divide-border">
                  {g.rows.map((r) => (
                    <div key={r.variantCode} className="flex items-center justify-between py-2">
                      <span className="text-sm text-text-secondary">{r.sizeLabel}</span>
                      <div className="flex items-center gap-2">
                        {r.changePercent != null && (
                          <span
                            className={cn(
                              "flex items-center gap-0.5 text-xs font-medium",
                              r.changePercent >= 0 ? "text-danger" : "text-success"
                            )}
                          >
                            {r.changePercent >= 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                            {Math.abs(r.changePercent).toLocaleString("vi-VN", { maximumFractionDigits: 2 })}%
                          </span>
                        )}
                        <span className="font-semibold tabular-nums text-[15px]">
                          {formatCurrency(r.priceVndPerTon)}
                          <span className="text-xs font-normal text-text-secondary">/tấn</span>
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
                {g.rows[0].verificationStatus === "transcribed" && (
                  <p className="text-[11px] text-text-secondary mt-2">
                    Số liệu nhập tay từ văn bản scan — chưa đối chiếu xác minh.
                  </p>
                )}
              </Card>
            ))}
          </div>
        )}

        {documents.length > 0 && (
          <div className="space-y-2 pt-2">
            <p className="text-xs font-semibold text-text-secondary uppercase tracking-wide">Nguồn bảng giá</p>
            {documents.map((d) => (
              <p key={d.priceDocumentCode} className="text-xs text-text-secondary leading-relaxed">
                <b>{d.priceDocumentCode}</b>
                {d.validFrom ? ` — hiệu lực từ ${formatDate(d.validFrom)}` : ""}
                {d.isVatIncluded ? " (đã gồm VAT)" : " (chưa gồm VAT)"}
                {d.priceBasis ? `. ${d.priceBasis}` : ""}
              </p>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function Chip({ active, label, onClick }: { active: boolean; label: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "shrink-0 px-3.5 py-1.5 rounded-full text-sm font-medium border transition-colors",
        active ? "bg-primary text-white border-primary" : "bg-surface text-text-secondary border-border"
      )}
    >
      {label}
    </button>
  );
}

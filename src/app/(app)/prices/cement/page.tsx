"use client";

import { useEffect, useMemo, useState } from "react";
import { Info } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Input } from "@/components/ui/Field";
import { EmptyState } from "@/components/ui/EmptyState";
import { listCementCatalog, CementCatalogRow } from "@/lib/cement-prices";
import { formatCurrency, formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";

const PACKAGING_OPTIONS = ["Bao", "Rời / xá"];

interface ProductGroup {
  key: string;
  brand: string;
  productName: string;
  grade?: string;
  packaging?: string;
  bagWeightKg?: number;
  rows: CementCatalogRow[];
}

function formatPriceLine(r: CementCatalogRow): string {
  if (r.priceUnit === "bao") {
    const bag = r.bagWeightKg ? `/bao ${r.bagWeightKg}kg` : "/bao";
    return `${formatCurrency(r.priceExVatVnd)}${bag}`;
  }
  return `${formatCurrency(r.priceExVatVnd)}/tấn`;
}

export default function CementPricesPage() {
  const [brand, setBrand] = useState<string | null>(null);
  const [packaging, setPackaging] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [rows, setRows] = useState<CementCatalogRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- bắt đầu tải mỗi lần đổi bộ lọc
    setLoading(true);
    listCementCatalog({ brand: brand ?? undefined, packaging: packaging ?? undefined })
      .then((data) => {
        if (!cancelled) setRows(data);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [brand, packaging]);

  const brands = useMemo(() => {
    const set = new Set<string>();
    rows.forEach((r) => set.add(r.brand));
    return Array.from(set).sort();
  }, [rows]);

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter(
      (r) =>
        r.productName.toLowerCase().includes(q) ||
        r.brand.toLowerCase().includes(q) ||
        (r.deliveryArea ?? "").toLowerCase().includes(q) ||
        (r.grade ?? "").toLowerCase().includes(q)
    );
  }, [rows, search]);

  const groups = useMemo<ProductGroup[]>(() => {
    const byKey = new Map<string, ProductGroup>();
    for (const r of filteredRows) {
      const key = `${r.brand}__${r.productName}__${r.grade ?? ""}__${r.packaging ?? ""}`;
      const existing = byKey.get(key);
      if (existing) {
        existing.rows.push(r);
      } else {
        byKey.set(key, {
          key,
          brand: r.brand,
          productName: r.productName,
          grade: r.grade,
          packaging: r.packaging,
          bagWeightKg: r.bagWeightKg,
          rows: [r],
        });
      }
    }
    return Array.from(byKey.values());
  }, [filteredRows]);

  return (
    <div className="pb-6">
      <PageHeader title="Báo giá xi măng" onBack subtitle="Tổng hợp từ nhiều nguồn — tham khảo, chưa gồm VAT" />

      <div className="px-5 space-y-4">
        <Card className="p-3.5 bg-primary-light border-none">
          <div className="flex items-start gap-2">
            <Info size={16} className="text-primary-dark mt-0.5 shrink-0" />
            <p className="text-xs text-primary-dark leading-relaxed">
              Số liệu tổng hợp từ nhiều văn bản/biểu mẫu khác nhau, <b>mức độ xác minh không đồng đều</b> (có bảng đã
              xác minh ngày hiệu lực, có bảng chỉ là file mẫu chưa xác minh — xem nhãn ở mỗi dòng giá). Dùng để tham
              khảo khi đàm phán, <b>không dùng để chốt hợp đồng</b>.
            </p>
          </div>
        </Card>

        <Input
          placeholder="Tìm theo tên xi măng, hãng, khu vực giao..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        {brands.length > 1 && (
          <div>
            <p className="text-xs font-semibold text-text-secondary uppercase tracking-wide mb-2">Thương hiệu</p>
            <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
              <Chip active={brand === null} label="Tất cả" onClick={() => setBrand(null)} />
              {brands.map((b) => (
                <Chip key={b} active={brand === b} label={b} onClick={() => setBrand(b)} />
              ))}
            </div>
          </div>
        )}

        <div>
          <p className="text-xs font-semibold text-text-secondary uppercase tracking-wide mb-2">Đóng gói</p>
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
            <Chip active={packaging === null} label="Tất cả" onClick={() => setPackaging(null)} />
            {PACKAGING_OPTIONS.map((p) => (
              <Chip key={p} active={packaging === p} label={p} onClick={() => setPackaging(p)} />
            ))}
          </div>
        </div>

        {loading ? (
          <p className="text-sm text-text-secondary text-center py-8">Đang tải bảng giá...</p>
        ) : groups.length === 0 ? (
          <Card className="p-4">
            <EmptyState
              icon={Info}
              title="Chưa có giá cho lựa chọn này"
              description="Thử đổi hãng, loại đóng gói hoặc từ khoá tìm kiếm khác."
            />
          </Card>
        ) : (
          <div className="space-y-3">
            {groups.map((g) => (
              <Card key={g.key} className="p-4">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="min-w-0">
                    <p className="font-semibold text-[15px] truncate">{g.productName}</p>
                    <p className="text-xs text-text-secondary">
                      {g.brand}
                      {g.grade && g.grade !== "Chưa rõ" ? ` · Mác ${g.grade}` : ""}
                    </p>
                  </div>
                  {g.packaging && (
                    <Badge tone="neutral" className="shrink-0">
                      {g.packaging}
                      {g.bagWeightKg ? ` ${g.bagWeightKg}kg` : ""}
                    </Badge>
                  )}
                </div>
                <div className="divide-y divide-border">
                  {g.rows.map((r) => (
                    <div key={r.priceId} className="py-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm text-text-secondary truncate">
                          {r.deliveryArea || "Chưa rõ khu vực"}
                        </span>
                        <span className="font-semibold tabular-nums text-[15px] shrink-0">
                          {formatPriceLine(r)}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 flex-wrap mt-1">
                        {r.shippingIncluded === "Có" && (
                          <Badge tone="success">Đã gồm vận chuyển</Badge>
                        )}
                        {r.effectiveDate && (
                          <span className="text-[11px] text-text-secondary">
                            Hiệu lực {formatDate(r.effectiveDate)}
                          </span>
                        )}
                        {r.sourceStatus && (
                          <span
                            className={cn(
                              "text-[11px]",
                              r.sourceStatus.includes("chưa xác minh") ||
                                r.sourceStatus.includes("Mâu thuẫn") ||
                                r.sourceStatus.includes("không nhất quán")
                                ? "text-terracotta"
                                : "text-text-secondary"
                            )}
                          >
                            {r.sourceStatus}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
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

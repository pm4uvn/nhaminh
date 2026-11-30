"use client";

import { useEffect, useMemo, useState } from "react";
import { Info, TrendingUp, TrendingDown } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Input } from "@/components/ui/Field";
import { EmptyState } from "@/components/ui/EmptyState";
import { listTilingCatalog, listTilingBrands, TilingCatalogRow } from "@/lib/tiling-prices";
import { formatCurrency, formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";

interface ProductGroup {
  key: string;
  productName: string;
  brand?: string;
  specification?: string;
  surface?: string;
  rows: TilingCatalogRow[];
}

export default function TilingPricesPage() {
  const [brand, setBrand] = useState<string | null>(null);
  const [brands, setBrands] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  const [rows, setRows] = useState<TilingCatalogRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    listTilingBrands().then(setBrands);
  }, []);

  useEffect(() => {
    let cancelled = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- bắt đầu tải mỗi lần đổi bộ lọc
    setLoading(true);
    listTilingCatalog({ brand: brand ?? undefined })
      .then((data) => {
        if (!cancelled) setRows(data);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [brand]);

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter(
      (r) =>
        r.productName.toLowerCase().includes(q) ||
        (r.specification ?? "").toLowerCase().includes(q) ||
        (r.brand ?? "").toLowerCase().includes(q)
    );
  }, [rows, search]);

  const groups = useMemo<ProductGroup[]>(() => {
    const byKey = new Map<string, ProductGroup>();
    for (const r of filteredRows) {
      const key = `${r.productName}__${r.brand ?? ""}__${r.specification ?? ""}`;
      const existing = byKey.get(key);
      if (existing) {
        existing.rows.push(r);
      } else {
        byKey.set(key, {
          key,
          productName: r.productName,
          brand: r.brand,
          specification: r.specification,
          surface: r.surface,
          rows: [r],
        });
      }
    }
    return Array.from(byKey.values());
  }, [filteredRows]);

  return (
    <div className="pb-6">
      <PageHeader
        title="Báo giá vật liệu ốp lát"
        onBack
        subtitle="Tổng hợp từ nhiều nguồn — tham khảo, chưa gồm VAT"
      />

      <div className="px-5 space-y-4">
        <Card className="p-3.5 bg-primary-light border-none">
          <div className="flex items-start gap-2">
            <Info size={16} className="text-primary-dark mt-0.5 shrink-0" />
            <p className="text-xs text-primary-dark leading-relaxed">
              Giá do nhà cung cấp tự kê khai (<b>chưa xác minh độc lập</b>), áp dụng theo khu vực
              giao hàng và điều kiện vận chuyển riêng của từng hãng. Dùng để tham khảo khi đàm
              phán, <b>không dùng để chốt hợp đồng</b>.
            </p>
          </div>
        </Card>

        <Input
          placeholder="Tìm theo tên gạch/đá, quy cách, thương hiệu..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        {brands.length > 1 && (
          <div>
            <p className="text-xs font-semibold text-text-secondary uppercase tracking-wide mb-2">
              Thương hiệu
            </p>
            <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
              <Chip active={brand === null} label="Tất cả" onClick={() => setBrand(null)} />
              {brands.map((b) => (
                <Chip key={b} active={brand === b} label={b} onClick={() => setBrand(b)} />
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
              description="Thử đổi thương hiệu hoặc từ khoá tìm kiếm khác."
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
                      {g.specification ? ` · ${g.specification}` : ""}
                    </p>
                  </div>
                  {g.surface && (
                    <Badge tone="neutral" className="shrink-0">
                      {g.surface}
                    </Badge>
                  )}
                </div>
                <div className="divide-y divide-border">
                  {g.rows.map((r) => {
                    const up = r.changeRatio != null && r.changeRatio > 0;
                    const down = r.changeRatio != null && r.changeRatio < 0;
                    return (
                      <div key={r.priceId} className="py-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm text-text-secondary truncate">{r.region}</span>
                          <span className="font-semibold tabular-nums text-[15px] shrink-0">
                            {formatCurrency(r.priceExVatVnd)}/{r.unit}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 flex-wrap mt-1">
                          {r.changeRatio != null && (up || down) && (
                            <span
                              className={cn(
                                "inline-flex items-center gap-0.5 text-[11px] font-medium",
                                up ? "text-terracotta" : "text-primary-dark"
                              )}
                            >
                              {up ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
                              {Math.abs(r.changeRatio * 100).toFixed(1)}%
                            </span>
                          )}
                          {r.priceIncVatVnd && (
                            <span className="text-[11px] text-text-secondary">
                              Đã VAT {formatCurrency(r.priceIncVatVnd)}
                            </span>
                          )}
                          {r.effectiveDate && (
                            <span className="text-[11px] text-text-secondary">
                              Hiệu lực {formatDate(r.effectiveDate)}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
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

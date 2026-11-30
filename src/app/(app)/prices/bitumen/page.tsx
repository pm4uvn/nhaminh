"use client";

import { useEffect, useMemo, useState } from "react";
import { Info, TrendingUp, TrendingDown } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Input } from "@/components/ui/Field";
import { EmptyState } from "@/components/ui/EmptyState";
import { listBitumenCatalog, listBitumenProductFamilies, BitumenCatalogRow } from "@/lib/bitumen-prices";
import { formatCurrency, formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";

interface ProductGroup {
  key: string;
  productName: string;
  brand: string;
  productFamily: string;
  specification?: string;
  unit: string;
  rows: BitumenCatalogRow[];
}

export default function BitumenPricesPage() {
  const [productFamily, setProductFamily] = useState<string | null>(null);
  const [families, setFamilies] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  const [rows, setRows] = useState<BitumenCatalogRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    listBitumenProductFamilies().then(setFamilies);
  }, []);

  useEffect(() => {
    let cancelled = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- bắt đầu tải mỗi lần đổi bộ lọc
    setLoading(true);
    listBitumenCatalog({ productFamily: productFamily ?? undefined })
      .then((data) => {
        if (!cancelled) setRows(data);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [productFamily]);

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter(
      (r) =>
        r.productName.toLowerCase().includes(q) ||
        (r.specification ?? "").toLowerCase().includes(q) ||
        r.brand.toLowerCase().includes(q) ||
        r.productFamily.toLowerCase().includes(q)
    );
  }, [rows, search]);

  const groups = useMemo<ProductGroup[]>(() => {
    const byKey = new Map<string, ProductGroup>();
    for (const r of filteredRows) {
      const key = `${r.productName}__${r.brand}`;
      const existing = byKey.get(key);
      if (existing) {
        existing.rows.push(r);
      } else {
        byKey.set(key, {
          key,
          productName: r.productName,
          brand: r.brand,
          productFamily: r.productFamily,
          specification: r.specification,
          unit: r.unit,
          rows: [r],
        });
      }
    }
    return Array.from(byKey.values());
  }, [filteredRows]);

  return (
    <div className="pb-6">
      <PageHeader
        title="Báo giá nhựa đường, nhũ tương"
        onBack
        subtitle="ADCo, GTSG — tham khảo, chưa gồm VAT"
      />

      <div className="px-5 space-y-4">
        <Card className="p-3.5 bg-primary-light border-none">
          <div className="flex items-start gap-2">
            <Info size={16} className="text-primary-dark mt-0.5 shrink-0" />
            <p className="text-xs text-primary-dark leading-relaxed">
              Giá do nhà cung cấp tự kê khai (<b>chưa xác minh hiệu lực hiện tại</b>), giao tại
              trạm/kho hoặc bơm lên xe bồn tuỳ nhà cung cấp. Dùng để tham khảo khi đàm phán,{" "}
              <b>không dùng để chốt hợp đồng</b>.
            </p>
          </div>
        </Card>

        <Input
          placeholder="Tìm theo tên sản phẩm, mác, nhà cung cấp..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        {families.length > 1 && (
          <div>
            <p className="text-xs font-semibold text-text-secondary uppercase tracking-wide mb-2">
              Nhóm sản phẩm
            </p>
            <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
              <Chip active={productFamily === null} label="Tất cả" onClick={() => setProductFamily(null)} />
              {families.map((f) => (
                <Chip key={f} active={productFamily === f} label={f} onClick={() => setProductFamily(f)} />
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
              description="Thử đổi nhóm sản phẩm hoặc từ khoá tìm kiếm khác."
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
                      {g.brand} · {g.productFamily}
                    </p>
                  </div>
                  <Badge tone="neutral" className="shrink-0">
                    /{g.unit}
                  </Badge>
                </div>
                <div className="divide-y divide-border">
                  {g.rows.map((r) => {
                    const up = r.changePercent != null && r.changePercent > 0;
                    const down = r.changePercent != null && r.changePercent < 0;
                    return (
                      <div key={r.priceId} className="py-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm text-text-secondary truncate">
                            {r.region || "Chưa rõ khu vực"}
                          </span>
                          <span className="font-semibold tabular-nums text-[15px] shrink-0">
                            {formatCurrency(r.priceExVatVnd)}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 flex-wrap mt-1">
                          {r.changePercent != null && (up || down) && (
                            <span
                              className={cn(
                                "inline-flex items-center gap-0.5 text-[11px] font-medium",
                                up ? "text-terracotta" : "text-primary-dark"
                              )}
                            >
                              {up ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
                              {Math.abs(r.changePercent).toFixed(1)}%
                            </span>
                          )}
                          {r.transportTerms && (
                            <span className="text-[11px] text-text-secondary">{r.transportTerms}</span>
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

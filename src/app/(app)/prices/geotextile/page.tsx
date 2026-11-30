"use client";

import { useEffect, useMemo, useState } from "react";
import { Info } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Input } from "@/components/ui/Field";
import { EmptyState } from "@/components/ui/EmptyState";
import { listGeotextileCatalog, GeotextileCatalogRow } from "@/lib/geotextile-prices";
import { formatCurrency, formatDate } from "@/lib/format";

export default function GeotextilePricesPage() {
  const [search, setSearch] = useState("");
  const [rows, setRows] = useState<GeotextileCatalogRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    listGeotextileCatalog()
      .then(setRows)
      .finally(() => setLoading(false));
  }, []);

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter(
      (r) =>
        r.productName.toLowerCase().includes(q) ||
        (r.model ?? "").toLowerCase().includes(q) ||
        r.brand.toLowerCase().includes(q)
    );
  }, [rows, search]);

  return (
    <div className="pb-6">
      <PageHeader
        title="Báo giá vải địa kỹ thuật"
        onBack
        subtitle="Polyfelt — tham khảo, chưa gồm VAT"
      />

      <div className="px-5 space-y-4">
        <Card className="p-3.5 bg-primary-light border-none">
          <div className="flex items-start gap-2">
            <Info size={16} className="text-primary-dark mt-0.5 shrink-0" />
            <p className="text-xs text-primary-dark leading-relaxed">
              Giá do nhà cung cấp tự kê khai (<b>chưa xác minh hiệu lực hiện tại</b>), áp dụng cho
              số lượng nguyên cuộn, <b>chưa gồm VAT, thí nghiệm và vận chuyển</b> (cắt lẻ cộng
              thêm phụ phí). Dùng để tham khảo khi đàm phán, <b>không dùng để chốt hợp đồng</b>.
            </p>
          </div>
        </Card>

        <Input
          placeholder="Tìm theo tên, model vải địa kỹ thuật..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        {loading ? (
          <p className="text-sm text-text-secondary text-center py-8">Đang tải bảng giá...</p>
        ) : filteredRows.length === 0 ? (
          <Card className="p-4">
            <EmptyState
              icon={Info}
              title="Chưa có giá cho lựa chọn này"
              description="Thử đổi từ khoá tìm kiếm khác."
            />
          </Card>
        ) : (
          <div className="space-y-3">
            {filteredRows.map((r) => (
              <Card key={r.priceId} className="p-4">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="min-w-0">
                    <p className="font-semibold text-[15px] truncate">{r.productName}</p>
                    <p className="text-xs text-text-secondary">
                      {r.model}
                      {r.rollWidthM && r.rollLengthM ? ` · Cuộn ${r.rollWidthM}m x ${r.rollLengthM}m` : ""}
                      {r.tensileStrengthKnM ? ` · ${r.tensileStrengthKnM}kN/m` : ""}
                    </p>
                  </div>
                  <Badge tone="neutral" className="shrink-0">
                    /{r.unit}
                  </Badge>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm text-text-secondary truncate">
                    {r.region || "Chưa rõ khu vực"}
                  </span>
                  <span className="font-semibold tabular-nums text-[15px] shrink-0">
                    {formatCurrency(r.priceExVatVnd)}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 flex-wrap mt-1">
                  {r.cutSurchargeExVatVndPerM2 != null && (
                    <span className="text-[11px] text-text-secondary">
                      Cắt lẻ +{formatCurrency(r.cutSurchargeExVatVndPerM2)}/m²
                    </span>
                  )}
                  {r.transportIncluded && <Badge tone="success">Đã gồm vận chuyển</Badge>}
                  {r.effectiveDate && (
                    <span className="text-[11px] text-text-secondary">
                      Hiệu lực {formatDate(r.effectiveDate)}
                    </span>
                  )}
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

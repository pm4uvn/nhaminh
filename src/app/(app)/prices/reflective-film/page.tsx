"use client";

import { useEffect, useMemo, useState } from "react";
import { Info } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Input } from "@/components/ui/Field";
import { EmptyState } from "@/components/ui/EmptyState";
import { listReflectiveFilmCatalog, ReflectiveFilmCatalogRow } from "@/lib/reflective-film-prices";
import { formatCurrency, formatDate } from "@/lib/format";

export default function ReflectiveFilmPricesPage() {
  const [search, setSearch] = useState("");
  const [rows, setRows] = useState<ReflectiveFilmCatalogRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    listReflectiveFilmCatalog()
      .then(setRows)
      .finally(() => setLoading(false));
  }, []);

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter(
      (r) =>
        r.productName.toLowerCase().includes(q) ||
        r.productCode.toLowerCase().includes(q) ||
        (r.color ?? "").toLowerCase().includes(q)
    );
  }, [rows, search]);

  return (
    <div className="pb-6">
      <PageHeader
        title="Báo giá màng phản quang"
        onBack
        subtitle="3M (Đỉnh Phương Nam) — tham khảo, chưa gồm VAT"
      />

      <div className="px-5 space-y-4">
        <Card className="p-3.5 bg-primary-light border-none">
          <div className="flex items-start gap-2">
            <Info size={16} className="text-primary-dark mt-0.5 shrink-0" />
            <p className="text-xs text-primary-dark leading-relaxed">
              Giá do nhà cung cấp tự kê khai (<b>chưa xác minh hiệu lực hiện tại</b>), đã gồm vận
              chuyển trong địa bàn TP.HCM cho đơn hàng từ 1m². Dùng để tham khảo khi đàm phán,{" "}
              <b>không dùng để chốt hợp đồng</b>.
            </p>
          </div>
        </Card>

        <Input
          placeholder="Tìm theo tên, mã sản phẩm, màu..."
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
                      Serie {r.productCode}
                      {r.color ? ` · Màu ${r.color}` : ""}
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

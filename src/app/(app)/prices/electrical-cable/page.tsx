"use client";

import { useEffect, useMemo, useState } from "react";
import { Info } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Input } from "@/components/ui/Field";
import { EmptyState } from "@/components/ui/EmptyState";
import {
  listElectricalCableCatalog,
  listElectricalCableFamilies,
  ElectricalCableCatalogRow,
} from "@/lib/electrical-cable-prices";
import { formatCurrency, formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";

interface ProductGroup {
  key: string;
  productName: string;
  cableFamily?: string;
  rows: ElectricalCableCatalogRow[];
}

export default function ElectricalCablePricesPage() {
  const [cableFamily, setCableFamily] = useState<string | null>(null);
  const [families, setFamilies] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  const [rows, setRows] = useState<ElectricalCableCatalogRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    listElectricalCableFamilies().then(setFamilies);
  }, []);

  useEffect(() => {
    let cancelled = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- bắt đầu tải mỗi lần đổi bộ lọc
    setLoading(true);
    listElectricalCableCatalog({ cableFamily: cableFamily ?? undefined })
      .then((data) => {
        if (!cancelled) setRows(data);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [cableFamily]);

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter(
      (r) =>
        r.productName.toLowerCase().includes(q) ||
        r.specification.toLowerCase().includes(q) ||
        (r.cableFamily ?? "").toLowerCase().includes(q)
    );
  }, [rows, search]);

  const groups = useMemo<ProductGroup[]>(() => {
    const byKey = new Map<string, ProductGroup>();
    for (const r of filteredRows) {
      const key = `${r.productName}__${r.cableFamily ?? ""}`;
      const existing = byKey.get(key);
      if (existing) {
        existing.rows.push(r);
      } else {
        byKey.set(key, { key, productName: r.productName, cableFamily: r.cableFamily, rows: [r] });
      }
    }
    return Array.from(byKey.values());
  }, [filteredRows]);

  return (
    <div className="pb-6">
      <PageHeader
        title="Báo giá dây, cáp điện"
        onBack
        subtitle="CADIVI — tham khảo, chưa gồm VAT"
      />

      <div className="px-5 space-y-4">
        <Card className="p-3.5 bg-primary-light border-none">
          <div className="flex items-start gap-2">
            <Info size={16} className="text-primary-dark mt-0.5 shrink-0" />
            <p className="text-xs text-primary-dark leading-relaxed">
              Giá niêm yết của CADIVI theo biểu mẫu cũ (Sở Xây dựng TP.HCM), <b>chưa xác minh hiệu
              lực hiện tại</b>. Dùng để tham khảo khi đàm phán, <b>không dùng để chốt hợp đồng</b>.
            </p>
          </div>
        </Card>

        <Input
          placeholder="Tìm theo tên sản phẩm, quy cách, nhóm cáp..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        {families.length > 1 && (
          <div>
            <p className="text-xs font-semibold text-text-secondary uppercase tracking-wide mb-2">
              Nhóm cáp
            </p>
            <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
              <Chip active={cableFamily === null} label="Tất cả" onClick={() => setCableFamily(null)} />
              {families.map((f) => (
                <Chip key={f} active={cableFamily === f} label={f} onClick={() => setCableFamily(f)} />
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
              description="Thử đổi nhóm cáp hoặc từ khoá tìm kiếm khác."
            />
          </Card>
        ) : (
          <div className="space-y-3">
            {groups.map((g) => (
              <Card key={g.key} className="p-4">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="min-w-0">
                    <p className="font-semibold text-[15px] truncate">{g.productName}</p>
                    <p className="text-xs text-text-secondary">CADIVI</p>
                  </div>
                  {g.cableFamily && (
                    <Badge tone="neutral" className="shrink-0">
                      {g.cableFamily}
                    </Badge>
                  )}
                </div>
                <div className="divide-y divide-border">
                  {g.rows.map((r) => (
                    <div key={r.priceId} className="py-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm text-text-secondary truncate">{r.specification}</span>
                        <span className="font-semibold tabular-nums text-[15px] shrink-0">
                          {formatCurrency(r.priceExVatVnd)}/{r.unit}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 flex-wrap mt-1">
                        {r.priceInclVatVnd && (
                          <span className="text-[11px] text-text-secondary">
                            Đã VAT {formatCurrency(r.priceInclVatVnd)}
                          </span>
                        )}
                        {r.province && (
                          <span className="text-[11px] text-text-secondary">{r.province}</span>
                        )}
                        {r.filenameDate && (
                          <span className="text-[11px] text-text-secondary">
                            Niêm yết {formatDate(r.filenameDate)}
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

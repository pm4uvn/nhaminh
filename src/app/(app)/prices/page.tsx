"use client";

import { useRouter } from "next/navigation";
import { Package, ChevronRight } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { useAppStore } from "@/lib/store";
import { PRICE_CATEGORIES } from "@/lib/price-categories";

export default function PricesHubPage() {
  const router = useRouter();
  const materials = useAppStore((s) => s.materials);

  return (
    <div className="pb-6">
      <PageHeader title="Bảng giá VLXD" onBack subtitle="Tham khảo giá vật liệu theo từng nhóm" />

      <div className="px-5 space-y-4">
        <button
          onClick={() => router.push("/profile")}
          className="w-full flex items-center gap-3 bg-surface border border-border rounded-2xl p-4 text-left"
        >
          <div className="h-11 w-11 rounded-2xl bg-primary-light text-primary-dark flex items-center justify-center shrink-0">
            <Package size={20} />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-[15px]">Vật liệu đã lưu ({materials.length})</p>
            <p className="text-xs text-text-secondary truncate">
              Các mẫu vật liệu bạn đang cân nhắc hoặc đã chốt cho nhà mình
            </p>
          </div>
          <ChevronRight size={18} className="text-text-secondary shrink-0" />
        </button>

        <Card className="p-4">
          <div className="grid grid-cols-2 gap-2">
            {PRICE_CATEGORIES.map(({ href, label, icon: Icon }) => (
              <Button key={href} variant="outline" onClick={() => router.push(href)}>
                <Icon size={16} /> {label}
              </Button>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

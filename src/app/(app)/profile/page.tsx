"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, FileText, Package, Users, Search, ScrollText, ChevronRight, TrendingUp, Upload } from "lucide-react";
import { PRICE_CATEGORIES } from "@/lib/price-categories";
import { FINISHING_MATERIALS_BOQ } from "@/lib/finishing-materials-boq";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { notify } from "@/lib/toast";
import { DocumentCard } from "@/components/profile/DocumentCard";
import { DocumentFormSheet } from "@/components/profile/DocumentFormSheet";
import { DocumentDetailSheet } from "@/components/profile/DocumentDetailSheet";
import { MaterialCard } from "@/components/profile/MaterialCard";
import { MaterialFormSheet } from "@/components/profile/MaterialFormSheet";
import { MaterialDetailSheet } from "@/components/profile/MaterialDetailSheet";
import { ContactCard } from "@/components/contacts/ContactCard";
import { ContactFormSheet } from "@/components/contacts/ContactFormSheet";
import { ContactDetailSheet } from "@/components/contacts/ContactDetailSheet";
import { ContractCard } from "@/components/contacts/ContractCard";
import { ContractFormSheet } from "@/components/contacts/ContractFormSheet";
import { ContractDetailSheet } from "@/components/contacts/ContractDetailSheet";
import { SupplierSearchSheet } from "@/components/profile/SupplierSearchSheet";
import { useAppStore } from "@/lib/store";
import { Contact, ContractRecord, DocumentRecord, Material } from "@/lib/types";
import { cn } from "@/lib/utils";

type Tab = "documents" | "materials" | "contacts";

export default function ProfilePage() {
  const router = useRouter();
  const documents = useAppStore((s) => s.documents);
  const materials = useAppStore((s) => s.materials);
  const contacts = useAppStore((s) => s.contacts);
  const contractRecords = useAppStore((s) => s.contractRecords);
  const addMaterial = useAppStore((s) => s.addMaterial);

  const [tab, setTab] = useState<Tab>("documents");
  const [importBoqConfirmOpen, setImportBoqConfirmOpen] = useState(false);

  const [docFormOpen, setDocFormOpen] = useState(false);
  const [docDetail, setDocDetail] = useState<DocumentRecord | null>(null);

  const [matFormOpen, setMatFormOpen] = useState(false);
  const [matEditing, setMatEditing] = useState<Material | undefined>(undefined);
  const [matDetail, setMatDetail] = useState<Material | null>(null);

  const [contactFormOpen, setContactFormOpen] = useState(false);
  const [contactEditing, setContactEditing] = useState<Contact | undefined>(undefined);
  // Lưu ID thay vì cả object — nếu giữ nguyên object lúc bấm mở sheet, sheet
  // sẽ hiện mãi dữ liệu CŨ (snapshot) dù store đã cập nhật (vd tick "đã
  // thanh toán" 1 đợt), vì state này không tự đồng bộ lại theo contacts/
  // contractRecords. Luôn tra cứu lại object MỚI NHẤT từ store theo id.
  const [contactDetailId, setContactDetailId] = useState<string | null>(null);

  const [contractFormOpen, setContractFormOpen] = useState(false);
  const [contractEditing, setContractEditing] = useState<ContractRecord | undefined>(undefined);
  const [contractDetailId, setContractDetailId] = useState<string | null>(null);
  const contactDetail = contacts.find((c) => c.id === contactDetailId) ?? null;
  const contractDetail = contractRecords.find((c) => c.id === contractDetailId) ?? null;

  const [supplierSearchOpen, setSupplierSearchOpen] = useState(false);

  return (
    <div className="pb-6">
      <PageHeader title="Hồ sơ" />

      <div className="px-5">
        <button
          onClick={() => router.push("/profile/charter")}
          className="w-full flex items-center gap-3 bg-surface border border-border rounded-2xl p-4 text-left mb-5"
        >
          <div className="h-11 w-11 rounded-2xl bg-primary-light text-primary-dark flex items-center justify-center shrink-0">
            <ScrollText size={20} />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-[15px]">Kế hoạch ngôi nhà</p>
            <p className="text-xs text-text-secondary truncate">
              Thông tin, mục tiêu, quy mô và các giai đoạn của ngôi nhà
            </p>
          </div>
          <ChevronRight size={18} className="text-text-secondary shrink-0" />
        </button>

        <div className="flex gap-1 mb-5 bg-surface-2 rounded-2xl p-1">
          <TabButton active={tab === "documents"} label="Tài liệu" onClick={() => setTab("documents")} />
          <TabButton active={tab === "materials"} label="Vật liệu" onClick={() => setTab("materials")} />
          <TabButton active={tab === "contacts"} label="Hợp đồng & NCC" onClick={() => setTab("contacts")} />
        </div>

        {tab === "documents" ? (
          <div className="space-y-4">
            <Button className="w-full" size="lg" onClick={() => setDocFormOpen(true)}>
              <Plus size={18} /> Thêm tài liệu
            </Button>
            <Card className="p-4">
              {documents.length === 0 ? (
                <EmptyState
                  icon={FileText}
                  title="Chưa có tài liệu nào"
                  description="Lưu lại bản vẽ, hợp đồng, báo giá... ngay trên điện thoại."
                />
              ) : (
                <div className="divide-y divide-border">
                  {documents.map((d) => (
                    <DocumentCard key={d.id} document={d} onClick={() => setDocDetail(d)} />
                  ))}
                </div>
              )}
            </Card>
          </div>
        ) : tab === "materials" ? (
          <div className="space-y-4">
            <Button
              className="w-full"
              size="lg"
              onClick={() => {
                setMatEditing(undefined);
                setMatFormOpen(true);
              }}
            >
              <Plus size={18} /> Thêm vật liệu
            </Button>
            <Button variant="outline" className="w-full" onClick={() => setSupplierSearchOpen(true)}>
              <Search size={16} /> Tìm nhà cung cấp
            </Button>
            <Button variant="outline" className="w-full" onClick={() => router.push("/prices")}>
              <TrendingUp size={16} /> Xem tất cả bảng giá VLXD
            </Button>
            <Button
              variant="outline"
              className="w-full"
              onClick={() => setImportBoqConfirmOpen(true)}
            >
              <Upload size={16} /> Nhập vật tư từ bảng chốt mẫu hoàn thiện
            </Button>
            <div className="grid grid-cols-2 gap-2">
              {PRICE_CATEGORIES.map(({ href, label, icon: Icon }) => (
                <Button key={href} variant="outline" onClick={() => router.push(href)}>
                  <Icon size={16} /> {label}
                </Button>
              ))}
            </div>
            {materials.length === 0 ? (
              <Card className="p-4">
                <EmptyState
                  icon={Package}
                  title="Chưa có vật liệu nào"
                  description="Lưu lại các mẫu vật liệu bạn đang cân nhắc hoặc đã chốt."
                />
              </Card>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                {materials.map((m) => (
                  <MaterialCard key={m.id} material={m} onClick={() => setMatDetail(m)} />
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-6">
            <div className="space-y-4">
              <p className="text-xs font-semibold text-text-secondary uppercase tracking-wide">
                Nhà thầu & NCC ({contacts.length})
              </p>
              <Button
                className="w-full"
                size="lg"
                onClick={() => {
                  setContactEditing(undefined);
                  setContactFormOpen(true);
                }}
              >
                <Plus size={18} /> Thêm thầu/nhà cung cấp
              </Button>
              <Card className="p-4">
                {contacts.length === 0 ? (
                  <EmptyState
                    icon={Users}
                    title="Chưa có thầu/nhà cung cấp nào"
                    description="Lưu lại thông tin và đánh giá ngắn gọn sau mỗi giai đoạn làm việc."
                  />
                ) : (
                  <div className="divide-y divide-border">
                    {contacts.map((c) => (
                      <ContactCard key={c.id} contact={c} onClick={() => setContactDetailId(c.id)} />
                    ))}
                  </div>
                )}
              </Card>
            </div>

            <div className="space-y-4">
              <p className="text-xs font-semibold text-text-secondary uppercase tracking-wide">
                Hợp đồng ({contractRecords.length})
              </p>
              <Button
                className="w-full"
                size="lg"
                onClick={() => {
                  setContractEditing(undefined);
                  setContractFormOpen(true);
                }}
              >
                <Plus size={18} /> Thêm hợp đồng
              </Button>
              {contractRecords.length === 0 ? (
                <Card className="p-4">
                  <EmptyState
                    icon={FileText}
                    title="Chưa có hợp đồng nào"
                    description="Lưu hợp đồng, giá trị và các đợt thanh toán để theo dõi tiến độ trả tiền."
                  />
                </Card>
              ) : (
                <div className="space-y-3">
                  {contractRecords.map((c) => (
                    <ContractCard
                      key={c.id}
                      contract={c}
                      contact={contacts.find((ct) => ct.id === c.contactId)}
                      onClick={() => setContractDetailId(c.id)}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      <DocumentFormSheet open={docFormOpen} onClose={() => setDocFormOpen(false)} />
      <DocumentDetailSheet document={docDetail} onClose={() => setDocDetail(null)} />

      <MaterialFormSheet open={matFormOpen} onClose={() => setMatFormOpen(false)} editing={matEditing} />
      <MaterialDetailSheet
        material={matDetail}
        onClose={() => setMatDetail(null)}
        onEdit={(m) => {
          setMatDetail(null);
          setMatEditing(m);
          setMatFormOpen(true);
        }}
      />

      <ContactFormSheet
        open={contactFormOpen}
        onClose={() => setContactFormOpen(false)}
        editing={contactEditing}
      />
      <ContactDetailSheet
        contact={contactDetail}
        onClose={() => setContactDetailId(null)}
        onEdit={(c) => {
          setContactDetailId(null);
          setContactEditing(c);
          setContactFormOpen(true);
        }}
      />

      <ContractFormSheet
        open={contractFormOpen}
        onClose={() => setContractFormOpen(false)}
        editing={contractEditing}
      />
      <ContractDetailSheet
        contract={contractDetail}
        onClose={() => setContractDetailId(null)}
        onEdit={(c) => {
          setContractDetailId(null);
          setContractEditing(c);
          setContractFormOpen(true);
        }}
      />

      <SupplierSearchSheet open={supplierSearchOpen} onClose={() => setSupplierSearchOpen(false)} />

      <ConfirmDialog
        open={importBoqConfirmOpen}
        danger={false}
        title="Nhập vật tư từ bảng chốt mẫu?"
        description={`Thêm ${FINISHING_MATERIALS_BOQ.length} vật liệu đã chốt (gạch ốp lát, sơn nước, cửa, trần thạch cao, đá granite, cầu thang - lan can, thiết bị điện, thiết bị vệ sinh, điện lạnh, mái lấy sáng) từ bảng chốt mẫu THIET THACH Group vào danh sách Vật liệu. Bạn có thể sửa hoặc xoá từng mục sau khi nhập.`}
        confirmLabel="Nhập"
        onCancel={() => setImportBoqConfirmOpen(false)}
        onConfirm={() => {
          FINISHING_MATERIALS_BOQ.forEach((m) => addMaterial(m));
          setImportBoqConfirmOpen(false);
          notify.success(`Đã nhập ${FINISHING_MATERIALS_BOQ.length} vật liệu`);
        }}
      />
    </div>
  );
}

function TabButton({
  active,
  label,
  onClick,
}: {
  active: boolean;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex-1 py-2 rounded-xl text-sm font-medium transition-colors",
        active ? "bg-surface shadow-sm text-text-primary" : "text-text-secondary"
      )}
    >
      {label}
    </button>
  );
}

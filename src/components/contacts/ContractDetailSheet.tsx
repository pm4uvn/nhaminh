"use client";

import { useState } from "react";
import {
  Phone,
  Pencil,
  Plus,
  Trash2,
  FileSignature,
  Check,
  ChevronDown,
  ChevronUp,
  CalendarClock,
  Paperclip,
  FileText,
  Image as ImageIcon,
} from "lucide-react";
import { Sheet } from "@/components/ui/Sheet";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { FieldLabel, Input } from "@/components/ui/Field";
import { CurrencyInput } from "@/components/ui/CurrencyInput";
import { useAppStore } from "@/lib/store";
import { ContractAttachmentKind, ContractRecord } from "@/lib/types";
import {
  CONTRACT_STATUS_META,
  contractPaidAmount,
  contractPaidCount,
  contractProgressPercent,
  contractValueWithVat,
} from "@/lib/contracts";
import { formatCurrency, formatDate, todayISO } from "@/lib/format";
import { notify } from "@/lib/toast";
import { cn } from "@/lib/utils";

// localStorage của cả app chỉ khoảng 5-10MB (tùy trình duyệt) và đã dùng
// cho ảnh nhật ký/bằng chứng — giữ giới hạn thấp để một file lớn không làm
// đầy toàn bộ dung lượng còn lại.
const MAX_ATTACHMENT_BYTES = 2 * 1024 * 1024; // ~2MB

const ATTACHMENT_KIND_LABEL: Record<ContractAttachmentKind, string> = {
  input: "Đính kèm",
  output: "Đầu ra",
};

export function ContractDetailSheet({
  contract,
  onClose,
  onEdit,
}: {
  contract: ContractRecord | null;
  onClose: () => void;
  onEdit: (contract: ContractRecord) => void;
}) {
  const contacts = useAppStore((s) => s.contacts);
  const stages = useAppStore((s) => s.stages);
  const deleteContractRecord = useAppStore((s) => s.deleteContractRecord);
  const addInstallment = useAppStore((s) => s.addInstallment);
  const updateInstallment = useAppStore((s) => s.updateInstallment);
  const deleteInstallment = useAppStore((s) => s.deleteInstallment);
  const toggleInstallmentPaid = useAppStore((s) => s.toggleInstallmentPaid);
  const addContractAttachment = useAppStore((s) => s.addContractAttachment);
  const deleteContractAttachment = useAppStore((s) => s.deleteContractAttachment);

  const [confirmDelete, setConfirmDelete] = useState(false);
  const [confirmDeleteInstallment, setConfirmDeleteInstallment] = useState<string | null>(null);
  const [confirmDeleteAttachment, setConfirmDeleteAttachment] = useState<string | null>(null);
  const [uploading, setUploading] = useState<ContractAttachmentKind | null>(null);
  const [newLabel, setNewLabel] = useState("");
  const [newAmount, setNewAmount] = useState(0);
  const [newDueDate, setNewDueDate] = useState("");
  const [newStageId, setNewStageId] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  if (!contract) return null;
  const contact = contacts.find((c) => c.id === contract.contactId);
  const statusMeta = CONTRACT_STATUS_META[contract.status];
  const valueWithVat = contractValueWithVat(contract);
  const paidAmount = contractPaidAmount(contract);
  const progress = contractProgressPercent(contract);

  const handleAddInstallment = () => {
    if (!newLabel.trim() || newAmount <= 0) return;
    addInstallment(contract.id, {
      label: newLabel.trim(),
      amount: newAmount,
      dueDate: newDueDate || undefined,
      stageId: newStageId || undefined,
    });
    setNewLabel("");
    setNewAmount(0);
    setNewDueDate("");
    setNewStageId("");
  };

  const handleUploadAttachment = (file: File, kind: ContractAttachmentKind) => {
    if (file.size > MAX_ATTACHMENT_BYTES) {
      notify.error("File quá lớn (tối đa 2MB), bạn chọn file nhỏ hơn giúp nhé.");
      return;
    }
    setUploading(kind);
    const reader = new FileReader();
    reader.onload = () => {
      const result = addContractAttachment(contract.id, {
        name: file.name,
        mimeType: file.type || "application/octet-stream",
        dataUrl: reader.result as string,
        kind,
        addedDate: todayISO(),
      });
      if (result.ok) {
        notify.success("Đã thêm tài liệu");
      } else {
        notify.error(
          "Bộ nhớ trên thiết bị đã đầy, không lưu được file này. Thử xóa bớt tài liệu/ảnh cũ hoặc chọn file nhỏ hơn."
        );
      }
      setUploading(null);
    };
    reader.onerror = () => {
      notify.error("Không đọc được file, bạn thử lại nhé.");
      setUploading(null);
    };
    reader.readAsDataURL(file);
  };

  return (
    <>
      <Sheet open={!!contract} onClose={onClose} title="Chi tiết hợp đồng">
        <div className="pt-1 space-y-5">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <FileSignature size={16} className="text-text-secondary shrink-0" />
              <p className="text-sm font-semibold">{contract.contractNumber}</p>
              <Badge tone={statusMeta.tone}>{statusMeta.label}</Badge>
            </div>
            <p className="text-[17px] font-semibold">{contract.title}</p>
          </div>

          {contact && (
            <div className="rounded-2xl bg-surface-2 p-4">
              <p className="text-sm font-medium">{contact.name}</p>
              <p className="text-xs text-text-secondary mb-2">{contact.role}</p>
              {contact.phone && (
                <a
                  href={`tel:${contact.phone}`}
                  className="flex items-center gap-2 text-sm font-medium text-primary-dark"
                >
                  <Phone size={14} /> {contact.phone}
                </a>
              )}
            </div>
          )}

          <div className="rounded-2xl border border-border p-4 space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-text-secondary">Giá trị hợp đồng</span>
              <span className="font-medium tabular-nums">{formatCurrency(contract.value)}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-text-secondary">VAT</span>
              <span className="font-medium">{contract.vatPercent}%</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-text-secondary">Giá trị gồm VAT</span>
              <span className="font-semibold tabular-nums">{formatCurrency(valueWithVat)}</span>
            </div>
            {contract.signedDate && (
              <div className="flex items-center justify-between text-sm">
                <span className="text-text-secondary">Ngày ký</span>
                <span className="font-medium">{formatDate(contract.signedDate)}</span>
              </div>
            )}
            {contract.completionDate && (
              <div className="flex items-center justify-between text-sm">
                <span className="text-text-secondary">Ngày hoàn thành</span>
                <span className="font-medium">{formatDate(contract.completionDate)}</span>
              </div>
            )}
          </div>

          {contract.note && (
            <p className="text-sm text-text-secondary leading-relaxed">{contract.note}</p>
          )}

          <div>
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm font-semibold">
                Các đợt thanh toán ({contractPaidCount(contract)}/{contract.installments.length})
              </p>
              <span className="text-xs text-text-secondary">
                Đã trả {formatCurrency(paidAmount)}
              </span>
            </div>
            <ProgressBar value={progress} className="h-2 mb-3" />

            {contract.installments.length > 0 && (
              <div className="space-y-2 mb-3">
                {contract.installments.map((inst) => {
                  const stage = stages.find((s) => s.id === inst.stageId);
                  const expanded = expandedId === inst.id;
                  return (
                    <div key={inst.id} className="rounded-2xl bg-surface-2 px-3.5 py-3">
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => toggleInstallmentPaid(contract.id, inst.id)}
                          aria-label={inst.paid ? "Bỏ đánh dấu đã trả" : "Đánh dấu đã trả"}
                          className={cn(
                            "h-6 w-6 rounded-full flex items-center justify-center shrink-0 border",
                            inst.paid
                              ? "bg-success border-success text-white"
                              : "bg-surface border-border text-transparent"
                          )}
                        >
                          <Check size={14} />
                        </button>
                        <button
                          className="flex-1 min-w-0 text-left"
                          onClick={() => setExpandedId(expanded ? null : inst.id)}
                        >
                          <p className="text-sm font-medium truncate">{inst.label}</p>
                          <p className="text-xs text-text-secondary truncate">
                            {formatCurrency(inst.amount)}
                            {inst.paid && inst.paidDate && ` · Đã trả ${formatDate(inst.paidDate)}`}
                            {!inst.paid && inst.dueDate && ` · Dự kiến ${formatDate(inst.dueDate)}`}
                            {!inst.paid && stage && ` · ${stage.name}`}
                          </p>
                        </button>
                        <button
                          onClick={() => setExpandedId(expanded ? null : inst.id)}
                          aria-label={expanded ? "Thu gọn" : "Sửa đợt thanh toán"}
                          className="text-text-secondary shrink-0"
                        >
                          {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                        </button>
                        <button
                          onClick={() => setConfirmDeleteInstallment(inst.id)}
                          aria-label="Xóa đợt thanh toán"
                          className="text-text-secondary shrink-0"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>

                      {expanded && (
                        <div className="mt-3 space-y-2.5 pt-3 border-t border-border">
                          <Input
                            value={inst.label}
                            onChange={(e) =>
                              updateInstallment(contract.id, inst.id, { label: e.target.value })
                            }
                            placeholder="Tên đợt"
                          />
                          <CurrencyInput
                            value={inst.amount}
                            onChange={(v) => updateInstallment(contract.id, inst.id, { amount: v })}
                          />
                          <div>
                            <FieldLabel optional>Ngày dự kiến thanh toán</FieldLabel>
                            <Input
                              type="date"
                              value={inst.dueDate ?? ""}
                              onChange={(e) =>
                                updateInstallment(contract.id, inst.id, {
                                  dueDate: e.target.value || undefined,
                                })
                              }
                            />
                          </div>
                          <div>
                            <FieldLabel optional>Thuộc giai đoạn</FieldLabel>
                            <select
                              value={inst.stageId ?? ""}
                              onChange={(e) =>
                                updateInstallment(contract.id, inst.id, {
                                  stageId: e.target.value || undefined,
                                })
                              }
                              className="w-full h-11 rounded-2xl bg-surface border border-border px-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                            >
                              <option value="">Không chọn</option>
                              {stages.map((s) => (
                                <option key={s.id} value={s.id}>
                                  {s.name}
                                </option>
                              ))}
                            </select>
                          </div>
                          <p className="text-xs text-text-secondary flex items-start gap-1.5">
                            <CalendarClock size={13} className="mt-0.5 shrink-0" />
                            Ngày dự kiến và giai đoạn dùng để dự báo chi phí sắp tới ở trang Chi
                            phí.
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            <div className="space-y-2">
              <Input
                placeholder="Tên đợt, vd: Đợt 1: Đặt cọc"
                value={newLabel}
                onChange={(e) => setNewLabel(e.target.value)}
              />
              <div className="flex gap-2">
                <CurrencyInput value={newAmount} onChange={setNewAmount} className="flex-1" />
                <Button
                  variant="outline"
                  size="icon"
                  onClick={handleAddInstallment}
                  disabled={!newLabel.trim() || newAmount <= 0}
                  aria-label="Thêm đợt thanh toán"
                >
                  <Plus size={18} />
                </Button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Input
                  type="date"
                  value={newDueDate}
                  onChange={(e) => setNewDueDate(e.target.value)}
                  className="h-11"
                />
                <select
                  value={newStageId}
                  onChange={(e) => setNewStageId(e.target.value)}
                  className="h-11 rounded-2xl bg-surface-2 border border-border px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                >
                  <option value="">Không chọn giai đoạn</option>
                  {stages.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div>
            <p className="text-sm font-semibold mb-2">
              Tài liệu đính kèm ({contract.attachments.length})
            </p>

            {contract.attachments.length > 0 && (
              <div className="space-y-2 mb-3">
                {contract.attachments.map((att) => {
                  const isImage = att.mimeType.startsWith("image/");
                  return (
                    <div
                      key={att.id}
                      className="flex items-center gap-3 rounded-2xl bg-surface-2 px-3.5 py-3"
                    >
                      <a
                        href={att.dataUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-3 flex-1 min-w-0"
                      >
                        <div className="h-10 w-10 rounded-xl bg-surface flex items-center justify-center shrink-0 overflow-hidden">
                          {isImage ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={att.dataUrl} alt="" className="h-full w-full object-cover" />
                          ) : (
                            <FileText size={18} className="text-text-secondary" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{att.name}</p>
                          <p className="text-xs text-text-secondary">
                            {ATTACHMENT_KIND_LABEL[att.kind]} · {formatDate(att.addedDate)}
                          </p>
                        </div>
                      </a>
                      <button
                        onClick={() => setConfirmDeleteAttachment(att.id)}
                        aria-label="Xóa tài liệu"
                        className="text-text-secondary shrink-0"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="grid grid-cols-2 gap-2">
              <label
                className={cn(
                  "flex items-center justify-center gap-1.5 h-11 rounded-2xl bg-surface-2 border border-dashed border-border text-sm font-medium text-text-secondary cursor-pointer",
                  uploading === "input" && "opacity-60 pointer-events-none"
                )}
              >
                <Paperclip size={14} />
                {uploading === "input" ? "Đang tải..." : "+ Tài liệu đính kèm"}
                <input
                  type="file"
                  accept="image/*,application/pdf"
                  className="hidden"
                  disabled={!!uploading}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleUploadAttachment(file, "input");
                    e.target.value = "";
                  }}
                />
              </label>
              <label
                className={cn(
                  "flex items-center justify-center gap-1.5 h-11 rounded-2xl bg-surface-2 border border-dashed border-border text-sm font-medium text-text-secondary cursor-pointer",
                  uploading === "output" && "opacity-60 pointer-events-none"
                )}
              >
                <ImageIcon size={14} />
                {uploading === "output" ? "Đang tải..." : "+ Tài liệu đầu ra"}
                <input
                  type="file"
                  accept="image/*,application/pdf"
                  className="hidden"
                  disabled={!!uploading}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleUploadAttachment(file, "output");
                    e.target.value = "";
                  }}
                />
              </label>
            </div>
            <p className="text-xs text-text-secondary mt-1.5">
              Đính kèm: hợp đồng gốc, phụ lục. Đầu ra: biên bản nghiệm thu, hóa đơn... Tối đa
              2MB/file, lưu trực tiếp trên thiết bị — bộ nhớ trình duyệt có hạn nên tránh ảnh/PDF
              quá nặng.
            </p>
          </div>

          <div className="flex gap-2">
            <Button variant="outline" className="flex-1" onClick={() => onEdit(contract)}>
              <Pencil size={16} /> Sửa
            </Button>
            <Button variant="danger" className="flex-1" onClick={() => setConfirmDelete(true)}>
              <Trash2 size={16} /> Xóa
            </Button>
          </div>
        </div>
      </Sheet>

      <ConfirmDialog
        open={confirmDelete}
        title="Xóa hợp đồng này?"
        description="Các khoản chi đã tạo từ đợt thanh toán đã trả của hợp đồng này cũng sẽ bị xóa khỏi Chi phí."
        onCancel={() => setConfirmDelete(false)}
        onConfirm={() => {
          deleteContractRecord(contract.id);
          setConfirmDelete(false);
          onClose();
          notify.success("Đã xóa hợp đồng");
        }}
      />

      <ConfirmDialog
        open={!!confirmDeleteInstallment}
        title="Xóa đợt thanh toán này?"
        description="Nếu đợt này đã đánh dấu đã trả, khoản chi tương ứng trong Chi phí cũng sẽ bị xóa."
        onCancel={() => setConfirmDeleteInstallment(null)}
        onConfirm={() => {
          if (confirmDeleteInstallment) deleteInstallment(contract.id, confirmDeleteInstallment);
          setConfirmDeleteInstallment(null);
          notify.success("Đã xóa đợt thanh toán");
        }}
      />

      <ConfirmDialog
        open={!!confirmDeleteAttachment}
        title="Xóa tài liệu này?"
        description="Hành động này không thể hoàn tác."
        onCancel={() => setConfirmDeleteAttachment(null)}
        onConfirm={() => {
          if (confirmDeleteAttachment) deleteContractAttachment(contract.id, confirmDeleteAttachment);
          setConfirmDeleteAttachment(null);
          notify.success("Đã xóa tài liệu");
        }}
      />
    </>
  );
}

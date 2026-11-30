"use client";

import { useEffect, useState } from "react";
import { Sheet } from "@/components/ui/Sheet";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { FieldLabel, Input, Textarea } from "@/components/ui/Field";
import { ImagePicker } from "@/components/ui/ImagePicker";
import { AlertTriangle, Package, Plus, Trash2 } from "lucide-react";
import { useAppStore } from "@/lib/store";
import { WbsTask, WbsTaskChecklistItem, WbsTaskStatus } from "@/lib/types";
import { canCompleteWbsTask } from "@/lib/wbs-engine";
import { formatCurrency } from "@/lib/format";
import { WbsMaterialPickerSheet } from "./WbsMaterialPickerSheet";
import { cn } from "@/lib/utils";

const STATUSES: WbsTaskStatus[] = [
  "Chưa thực hiện",
  "Đang thực hiện",
  "Đang bị chặn",
  "Chờ nghiệm thu",
  "Hoàn thành",
  "Bỏ qua",
];

const CHECKLIST_STATUS_LABEL: Record<WbsTaskChecklistItem["status"], string> = {
  pending: "Chưa kiểm tra",
  pass: "Đạt",
  fail: "Không đạt",
  not_applicable: "Không áp dụng",
};

const CHECKLIST_STATUS_TONE: Record<
  WbsTaskChecklistItem["status"],
  "neutral" | "success" | "danger" | "warning"
> = {
  pending: "neutral",
  pass: "success",
  fail: "danger",
  not_applicable: "warning",
};

export function WbsTaskDetailSheet({
  task,
  locationName,
  onClose,
}: {
  task: WbsTask | null;
  locationName?: string;
  onClose: () => void;
}) {
  const updateWbsTask = useAppStore((s) => s.updateWbsTask);
  const updateWbsTaskChecklistItem = useAppStore((s) => s.updateWbsTaskChecklistItem);
  const deleteWbsTask = useAppStore((s) => s.deleteWbsTask);
  const removeWbsTaskMaterial = useAppStore((s) => s.removeWbsTaskMaterial);
  const taskChecklists = useAppStore((s) => s.wbsTaskChecklists);
  const dependencies = useAppStore((s) => s.wbsTaskDependencies);
  const allTasks = useAppStore((s) => s.wbsTasks);
  const allMaterials = useAppStore((s) => s.wbsTaskMaterials);

  const [notes, setNotes] = useState("");
  const [progress, setProgress] = useState(0);
  const [materialPickerOpen, setMaterialPickerOpen] = useState(false);

  useEffect(() => {
    if (task) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- nạp lại khi mở task khác
      setNotes(task.notes ?? "");
      setProgress(task.progress);
    }
  }, [task]);

  if (!task) return null;

  const materials = allMaterials.filter((m) => m.taskId === task.id);
  const materialsTotal = materials.reduce(
    (sum, m) => sum + (m.priceSnapshot != null && m.quantity != null ? m.priceSnapshot * m.quantity : 0),
    0
  );
  const checklist = taskChecklists.filter((c) => c.taskId === task.id);
  const completionGate = canCompleteWbsTask(task.inspectionRequired, checklist);

  const incompletePredecessors = dependencies
    .filter((d) => d.successorTaskId === task.id)
    .map((d) => allTasks.find((t) => t.id === d.predecessorTaskId))
    .filter((t): t is WbsTask => !!t && t.status !== "Hoàn thành" && t.status !== "Bỏ qua");

  return (
    <Sheet open={!!task} onClose={onClose} title={task.name}>
      <div className="space-y-5 pt-1">
        {locationName && <Badge tone="neutral">{locationName}</Badge>}

        {incompletePredecessors.length > 0 && (
          <Card className="p-3.5 bg-danger/10 border-none">
            <div className="flex items-start gap-2">
              <AlertTriangle size={16} className="text-danger mt-0.5 shrink-0" />
              <div className="text-xs text-danger leading-relaxed">
                <p className="font-medium mb-1">Công việc này phụ thuộc vào:</p>
                {incompletePredecessors.map((p) => (
                  <p key={p.id}>• {p.name} ({p.status})</p>
                ))}
              </div>
            </div>
          </Card>
        )}

        <div>
          <FieldLabel>Trạng thái</FieldLabel>
          <div className="grid grid-cols-2 gap-2">
            {STATUSES.map((s) => {
              const disabled = s === "Hoàn thành" && !completionGate.allowed;
              return (
                <button
                  key={s}
                  disabled={disabled}
                  onClick={() => updateWbsTask(task.id, { status: s })}
                  className={cn(
                    "rounded-xl border px-3 py-2.5 text-sm font-medium transition-colors",
                    disabled && "opacity-40 cursor-not-allowed",
                    task.status === s
                      ? "border-primary bg-primary-light text-primary-dark"
                      : "border-border bg-surface-2 text-text-secondary"
                  )}
                >
                  {s}
                </button>
              );
            })}
          </div>
          {!completionGate.allowed && (
            <p className="text-xs text-terracotta mt-1.5">
              Chưa thể đánh dấu Hoàn thành: {completionGate.reason}
            </p>
          )}
        </div>

        <div>
          <FieldLabel optional>Tiến độ (%)</FieldLabel>
          <input
            type="range"
            min={0}
            max={100}
            value={progress}
            onChange={(e) => setProgress(Number(e.target.value))}
            onMouseUp={() => updateWbsTask(task.id, { progress })}
            onTouchEnd={() => updateWbsTask(task.id, { progress })}
            className="w-full"
          />
          <p className="text-sm text-text-secondary text-right">{progress}%</p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <FieldLabel optional>Bắt đầu (kế hoạch)</FieldLabel>
            <Input
              type="date"
              value={task.plannedStart ?? ""}
              onChange={(e) => updateWbsTask(task.id, { plannedStart: e.target.value || undefined })}
            />
          </div>
          <div>
            <FieldLabel optional>Kết thúc (kế hoạch)</FieldLabel>
            <Input
              type="date"
              value={task.plannedEnd ?? ""}
              onChange={(e) => updateWbsTask(task.id, { plannedEnd: e.target.value || undefined })}
            />
          </div>
          <div>
            <FieldLabel optional>Bắt đầu (thực tế)</FieldLabel>
            <Input
              type="date"
              value={task.actualStart ?? ""}
              onChange={(e) => updateWbsTask(task.id, { actualStart: e.target.value || undefined })}
            />
          </div>
          <div>
            <FieldLabel optional>Kết thúc (thực tế)</FieldLabel>
            <Input
              type="date"
              value={task.actualEnd ?? ""}
              onChange={(e) => updateWbsTask(task.id, { actualEnd: e.target.value || undefined })}
            />
          </div>
        </div>

        {task.inspectionRequired && <Badge tone="warning">Yêu cầu nghiệm thu</Badge>}

        {checklist.length > 0 && (
          <div>
            <FieldLabel optional>Hạng mục nghiệm thu</FieldLabel>
            <p className="text-xs text-text-secondary mb-2">
              Chỉ ghi nhận — không thay thế nghiệm thu chuyên môn thực tế.
            </p>
            <div className="space-y-3">
              {checklist.map((c) => (
                <ChecklistItemRow
                  key={c.id}
                  item={c}
                  onChangeStatus={(status) => updateWbsTaskChecklistItem(c.id, { status })}
                  onChangeReason={(naReason) => updateWbsTaskChecklistItem(c.id, { naReason })}
                  onChangeReviewer={(reviewer) => updateWbsTaskChecklistItem(c.id, { reviewer })}
                  onChangePhoto={(url) =>
                    updateWbsTaskChecklistItem(c.id, { evidencePhotoUrl: url })
                  }
                />
              ))}
            </div>
          </div>
        )}

        <div>
          <div className="flex items-center justify-between mb-2">
            <FieldLabel optional>Vật liệu</FieldLabel>
            <button
              onClick={() => setMaterialPickerOpen(true)}
              className="flex items-center gap-1 text-sm font-medium text-primary-dark"
            >
              <Plus size={14} /> Thêm
            </button>
          </div>
          {materials.length === 0 ? (
            <Card className="p-3 flex items-center gap-2">
              <Package size={16} className="text-text-secondary shrink-0" />
              <p className="text-xs text-text-secondary">Chưa gắn vật liệu nào vào công việc này.</p>
            </Card>
          ) : (
            <div className="space-y-2">
              {materials.map((m) => (
                <Card key={m.id} className="p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">{m.nameSnapshot}</p>
                      <p className="text-xs text-text-secondary">
                        {formatCurrency(m.priceSnapshot ?? 0)}/{m.unit}
                        {m.quantity != null && ` × ${m.quantity} = ${formatCurrency((m.priceSnapshot ?? 0) * m.quantity)}`}
                      </p>
                      {m.sourceStatus?.includes("unverified") && (
                        <p className="text-[11px] text-terracotta">Giá chưa xác minh</p>
                      )}
                    </div>
                    <button
                      onClick={() => removeWbsTaskMaterial(m.id)}
                      className="shrink-0 text-text-secondary"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </Card>
              ))}
              {materialsTotal > 0 && (
                <p className="text-sm font-semibold text-right">
                  Tổng dự toán: {formatCurrency(materialsTotal)}
                </p>
              )}
            </div>
          )}
        </div>

        <div>
          <FieldLabel optional>Ghi chú</FieldLabel>
          <Textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            onBlur={() => updateWbsTask(task.id, { notes })}
          />
        </div>

        {task.unit && (
          <div>
            <FieldLabel optional>Đơn vị</FieldLabel>
            <Input value={task.unit} disabled />
          </div>
        )}

        <Button
          variant={task.isCustom ? "danger" : "outline"}
          className="w-full"
          onClick={() => {
            deleteWbsTask(task.id);
            onClose();
          }}
        >
          <Trash2 size={16} />{" "}
          {task.isCustom ? "Xoá công việc này" : "Bỏ công việc này khỏi kế hoạch"}
        </Button>
      </div>

      <WbsMaterialPickerSheet
        open={materialPickerOpen}
        onClose={() => setMaterialPickerOpen(false)}
        taskId={task.id}
        categories={task.materialCategories}
      />
    </Sheet>
  );
}

function ChecklistItemRow({
  item,
  onChangeStatus,
  onChangeReason,
  onChangeReviewer,
  onChangePhoto,
}: {
  item: WbsTaskChecklistItem;
  onChangeStatus: (status: WbsTaskChecklistItem["status"]) => void;
  onChangeReason: (reason: string) => void;
  onChangeReviewer: (reviewer: string) => void;
  onChangePhoto: (url: string | undefined) => void;
}) {
  const [reason, setReason] = useState(item.naReason ?? "");
  const [reviewer, setReviewer] = useState(item.reviewer ?? "");

  return (
    <Card className="p-3">
      <div className="flex items-start justify-between gap-2 mb-2">
        <p className="text-sm font-medium flex-1">
          {item.nameVi} {item.required && <span className="text-terracotta">*</span>}
        </p>
        <Badge tone={CHECKLIST_STATUS_TONE[item.status]} className="shrink-0">
          {CHECKLIST_STATUS_LABEL[item.status]}
        </Badge>
      </div>
      <div className="flex gap-1.5 flex-wrap mb-2">
        {(["pending", "pass", "fail", "not_applicable"] as const).map((s) => (
          <button
            key={s}
            onClick={() => onChangeStatus(s)}
            className={cn(
              "px-2.5 py-1 rounded-full text-xs font-medium border transition-colors",
              item.status === s
                ? "bg-primary text-white border-primary"
                : "bg-surface text-text-secondary border-border"
            )}
          >
            {CHECKLIST_STATUS_LABEL[s]}
          </button>
        ))}
      </div>
      {item.status === "not_applicable" && (
        <Input
          placeholder="Lý do không áp dụng"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          onBlur={() => onChangeReason(reason)}
          className="mb-2"
        />
      )}
      <Input
        placeholder="Người kiểm tra (tuỳ chọn)"
        value={reviewer}
        onChange={(e) => setReviewer(e.target.value)}
        onBlur={() => onChangeReviewer(reviewer)}
        className="mb-2"
      />
      <ImagePicker value={item.evidencePhotoUrl} onChange={onChangePhoto} label="Ảnh nghiệm thu" />
    </Card>
  );
}

"use client";

import { useEffect, useMemo, useState } from "react";
import { Hammer, Paintbrush, Sofa, Home } from "lucide-react";
import { Sheet } from "@/components/ui/Sheet";
import { FieldLabel, Input } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { CurrencyInput } from "@/components/ui/CurrencyInput";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { UnsavedChangesDialog } from "./UnsavedChangesDialog";
import { useAppStore } from "@/lib/store";
import { JourneyPhase, ProjectType } from "@/lib/types";
import { journeyPhasesCustomized } from "@/lib/project-charter";
import { notify } from "@/lib/toast";
import { cn } from "@/lib/utils";

const PROJECT_TYPES: { value: ProjectType; label: string; icon: typeof Home }[] = [
  { value: "new", label: "Xây nhà mới", icon: Hammer },
  { value: "renovate", label: "Sửa chữa / cải tạo", icon: Paintbrush },
  { value: "interior", label: "Hoàn thiện nội thất", icon: Sofa },
];

// Tham chiếu ổn định — tránh selector zustand trả về mảng rỗng mới mỗi lần
// render (gây lỗi "getSnapshot should be cached").
const EMPTY_PHASES: JourneyPhase[] = [];

export function BasicInfoSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const homeProfile = useAppStore((s) => s.homeProfile);
  const journeyPhases = useAppStore((s) => s.projectCharter?.journeyPhases ?? EMPTY_PHASES);
  const updateHomeProfile = useAppStore((s) => s.updateHomeProfile);
  const regenerateJourneyPhases = useAppStore((s) => s.regenerateJourneyPhases);

  const [name, setName] = useState("");
  const [type, setType] = useState<ProjectType>("new");
  const [representative, setRepresentative] = useState("");
  const [startDate, setStartDate] = useState("");
  const [targetEndDate, setTargetEndDate] = useState("");
  const [budget, setBudget] = useState(0);
  const [contingency, setContingency] = useState(0);

  const [confirmLeave, setConfirmLeave] = useState(false);
  const [confirmTypeChange, setConfirmTypeChange] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (open && homeProfile) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- resets form fields each time the sheet opens
      setName(homeProfile.name);
      setType(homeProfile.type);
      setRepresentative(homeProfile.representative ?? "");
      setStartDate(homeProfile.startDate ?? "");
      setTargetEndDate(homeProfile.targetEndDate ?? "");
      setBudget(homeProfile.budget);
      setContingency(homeProfile.contingency ?? 0);
      setErrors({});
    }
  }, [open, homeProfile]);

  const isDirty = useMemo(() => {
    if (!homeProfile) return false;
    return (
      name !== homeProfile.name ||
      type !== homeProfile.type ||
      representative !== (homeProfile.representative ?? "") ||
      startDate !== (homeProfile.startDate ?? "") ||
      targetEndDate !== (homeProfile.targetEndDate ?? "") ||
      budget !== homeProfile.budget ||
      contingency !== (homeProfile.contingency ?? 0)
    );
  }, [homeProfile, name, type, representative, startDate, targetEndDate, budget, contingency]);

  const attemptClose = () => {
    if (isDirty) setConfirmLeave(true);
    else onClose();
  };

  const validate = (): Record<string, string> => {
    const e: Record<string, string> = {};
    if (!name.trim()) e.name = "Tên công trình không được để trống.";
    if (startDate && targetEndDate && targetEndDate < startDate) {
      e.targetEndDate = "Ngày hoàn thành không thể trước ngày bắt đầu.";
    }
    if (contingency < 0) e.contingency = "Khoản dự phòng không được âm.";
    if (budget > 0 && contingency > budget) {
      e.contingency = "Khoản dự phòng không thể lớn hơn tổng ngân sách.";
    }
    return e;
  };

  const doSave = () => {
    try {
      updateHomeProfile({
        name: name.trim(),
        type,
        representative: representative.trim() || undefined,
        startDate: startDate || undefined,
        targetEndDate: targetEndDate || undefined,
        budget,
        contingency: contingency || undefined,
      });
      notify.success("Đã lưu");
      onClose();
    } catch {
      notify.error("Lưu không thành công, thử lại nhé.");
    }
  };

  const handleSave = () => {
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length > 0) return;

    if (homeProfile && type !== homeProfile.type && journeyPhasesCustomized(journeyPhases, homeProfile.type)) {
      setConfirmTypeChange(true);
      return;
    }
    if (homeProfile && type !== homeProfile.type) {
      regenerateJourneyPhases(type);
    }
    doSave();
  };

  return (
    <>
      <Sheet open={open} onClose={attemptClose} title="Thông tin cơ bản">
        <div className="space-y-5 pt-1">
          <div>
            <FieldLabel>Tên công trình</FieldLabel>
            <Input value={name} onChange={(e) => setName(e.target.value)} />
            {errors.name && <p className="text-xs text-danger mt-1">{errors.name}</p>}
          </div>

          <div>
            <FieldLabel>Loại dự án</FieldLabel>
            <div className="flex gap-2">
              {PROJECT_TYPES.map((t) => {
                const Icon = t.icon;
                const active = type === t.value;
                return (
                  <button
                    key={t.value}
                    type="button"
                    onClick={() => setType(t.value)}
                    className={cn(
                      "flex-1 flex flex-col items-center gap-1.5 rounded-2xl border px-2 py-3 text-center",
                      active ? "border-primary bg-primary-light" : "border-border bg-surface"
                    )}
                  >
                    <Icon size={18} className={active ? "text-primary-dark" : "text-text-secondary"} />
                    <span className="text-xs font-medium leading-tight">{t.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <FieldLabel optional>Chủ nhà / người đại diện</FieldLabel>
            <Input
              placeholder="Ví dụ: Anh Minh"
              value={representative}
              onChange={(e) => setRepresentative(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <FieldLabel optional>Ngày bắt đầu dự kiến</FieldLabel>
              <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
            </div>
            <div>
              <FieldLabel optional>Ngày hoàn thành mong muốn</FieldLabel>
              <Input
                type="date"
                value={targetEndDate}
                onChange={(e) => setTargetEndDate(e.target.value)}
                className={errors.targetEndDate ? "border-danger" : undefined}
              />
              {errors.targetEndDate && (
                <p className="text-xs text-danger mt-1">{errors.targetEndDate}</p>
              )}
            </div>
          </div>

          <div>
            <FieldLabel optional>Tổng ngân sách dự kiến</FieldLabel>
            <CurrencyInput value={budget} onChange={setBudget} />
          </div>

          <div>
            <FieldLabel optional>Khoản dự phòng</FieldLabel>
            <CurrencyInput value={contingency} onChange={setContingency} />
            <p className="text-xs text-text-secondary mt-1.5">
              Nằm trong tổng ngân sách ở trên, không cộng thêm — dùng cho các chi phí phát sinh
              ngoài dự kiến.
            </p>
            {errors.contingency && <p className="text-xs text-danger mt-1">{errors.contingency}</p>}
          </div>

          <Button className="w-full" size="lg" onClick={handleSave}>
            Lưu
          </Button>
        </div>
      </Sheet>

      <UnsavedChangesDialog
        open={confirmLeave}
        onDiscard={() => {
          setConfirmLeave(false);
          onClose();
        }}
        onKeepEditing={() => setConfirmLeave(false)}
      />

      <ConfirmDialog
        open={confirmTypeChange}
        title="Đổi loại dự án?"
        description="Các giai đoạn hành trình đã tùy chỉnh (ngày, trạng thái, kết quả) sẽ được thay bằng mẫu mới phù hợp với loại dự án này. Tiến độ thi công, chi phí, nhật ký và tài liệu hiện có sẽ không bị ảnh hưởng."
        confirmLabel="Đổi và áp dụng mẫu mới"
        cancelLabel="Hủy"
        danger
        onCancel={() => setConfirmTypeChange(false)}
        onConfirm={() => {
          regenerateJourneyPhases(type);
          setConfirmTypeChange(false);
          doSave();
        }}
      />
    </>
  );
}

"use client";

import { useEffect, useMemo, useState } from "react";
import { Sheet } from "@/components/ui/Sheet";
import { FieldLabel, Input, Textarea } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { UnsavedChangesDialog } from "./UnsavedChangesDialog";
import { useAppStore } from "@/lib/store";
import { JourneyPhase, StageStatus } from "@/lib/types";
import { notify } from "@/lib/toast";
import { cn } from "@/lib/utils";

const STATUS_OPTIONS: { value: StageStatus; label: string }[] = [
  { value: "todo", label: "Chưa bắt đầu" },
  { value: "doing", label: "Đang thực hiện" },
  { value: "done", label: "Hoàn thành" },
];

export function PhaseEditSheet({
  phase,
  onClose,
}: {
  phase: JourneyPhase | null;
  onClose: () => void;
}) {
  const currentPhaseId = useAppStore((s) => s.projectCharter?.currentPhaseId ?? null);
  const updateJourneyPhase = useAppStore((s) => s.updateJourneyPhase);
  const setCurrentPhase = useAppStore((s) => s.setCurrentPhase);

  const [applicable, setApplicable] = useState(true);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [outcome, setOutcome] = useState("");
  const [status, setStatus] = useState<StageStatus>("todo");

  const [confirmLeave, setConfirmLeave] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (phase) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- resets form fields each time a new phase is opened
      setApplicable(phase.applicable);
      setStartDate(phase.startDate ?? "");
      setEndDate(phase.endDate ?? "");
      setOutcome(phase.outcome ?? "");
      setStatus(phase.status);
      setError("");
    }
  }, [phase]);

  const isDirty = useMemo(() => {
    if (!phase) return false;
    return (
      applicable !== phase.applicable ||
      startDate !== (phase.startDate ?? "") ||
      endDate !== (phase.endDate ?? "") ||
      outcome !== (phase.outcome ?? "") ||
      status !== phase.status
    );
  }, [phase, applicable, startDate, endDate, outcome, status]);

  const attemptClose = () => {
    if (isDirty) setConfirmLeave(true);
    else onClose();
  };

  const handleSave = () => {
    if (!phase) return;
    if (startDate && endDate && endDate < startDate) {
      setError("Ngày kết thúc không thể trước ngày bắt đầu.");
      return;
    }
    try {
      updateJourneyPhase(phase.id, {
        applicable,
        startDate: startDate || undefined,
        endDate: endDate || undefined,
        outcome: outcome.trim() || undefined,
        status,
      });
      notify.success("Đã lưu");
      onClose();
    } catch {
      notify.error("Lưu không thành công, thử lại nhé.");
    }
  };

  if (!phase) return null;
  const isCurrent = currentPhaseId === phase.id;

  return (
    <>
      <Sheet open={!!phase} onClose={attemptClose} title={phase.name}>
        <div className="space-y-5 pt-1">
          <p className="text-sm text-text-secondary">{phase.description}</p>

            <label className="flex items-center justify-between bg-surface-2 rounded-2xl px-4 py-3">
              <span className="text-sm font-medium">Áp dụng cho dự án này</span>
              <input
                type="checkbox"
                checked={applicable}
                onChange={(e) => setApplicable(e.target.checked)}
                className="h-5 w-5 accent-[var(--color-primary)]"
              />
            </label>

            <div>
              <FieldLabel optional>Trạng thái</FieldLabel>
              <div className="flex gap-2">
                {STATUS_OPTIONS.map((o) => (
                  <button
                    key={o.value}
                    type="button"
                    onClick={() => setStatus(o.value)}
                    className={cn(
                      "flex-1 text-xs font-medium px-3 py-2 rounded-xl",
                      status === o.value ? "bg-primary text-white" : "bg-surface-2 text-text-secondary"
                    )}
                  >
                    {o.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <FieldLabel optional>Ngày bắt đầu dự kiến</FieldLabel>
                <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
              </div>
              <div>
                <FieldLabel optional>Ngày kết thúc dự kiến</FieldLabel>
                <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
              </div>
            </div>
            {error && <p className="text-xs text-danger -mt-3">{error}</p>}

            <div>
              <FieldLabel optional>Kết quả cần đạt</FieldLabel>
              <Textarea value={outcome} onChange={(e) => setOutcome(e.target.value)} />
            </div>

            <Button
              variant={isCurrent ? "secondary" : "outline"}
              className="w-full"
              onClick={() => setCurrentPhase(isCurrent ? null : phase.id)}
            >
              {isCurrent ? "Đang là giai đoạn hiện tại" : "Đặt làm giai đoạn hiện tại"}
            </Button>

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
    </>
  );
}

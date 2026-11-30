"use client";

import { useEffect, useMemo, useState } from "react";
import { Plus, X } from "lucide-react";
import { Sheet } from "@/components/ui/Sheet";
import { FieldLabel, Input, Textarea } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { UnsavedChangesDialog } from "./UnsavedChangesDialog";
import { useAppStore } from "@/lib/store";
import { CharterListItem, CharterPriority, ProjectPurpose } from "@/lib/types";
import { MAX_PRIORITIES, PRIORITY_LABEL, PURPOSE_LABEL } from "@/lib/project-charter";
import { notify } from "@/lib/toast";
import { cn } from "@/lib/utils";

const PURPOSE_OPTIONS = Object.keys(PURPOSE_LABEL) as ProjectPurpose[];
const PRIORITY_OPTIONS = Object.keys(PRIORITY_LABEL) as CharterPriority[];

function uid(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function ListEditor({
  label,
  examplePlaceholder,
  items,
  onChange,
}: {
  label: string;
  examplePlaceholder: string;
  items: CharterListItem[];
  onChange: (items: CharterListItem[]) => void;
}) {
  const [draft, setDraft] = useState("");

  const add = () => {
    const text = draft.trim();
    if (!text) return;
    onChange([...items, { id: uid("ci"), text }]);
    setDraft("");
  };

  return (
    <div>
      <FieldLabel optional>{label}</FieldLabel>
      <div className="space-y-2 mb-2">
        {items.map((item) => (
          <div
            key={item.id}
            className="flex items-center gap-2 bg-surface-2 rounded-xl px-3 py-2"
          >
            <span className="flex-1 text-sm">{item.text}</span>
            <button
              type="button"
              onClick={() => onChange(items.filter((i) => i.id !== item.id))}
              aria-label="Xóa"
              className="h-6 w-6 rounded-full flex items-center justify-center text-text-secondary hover:bg-border shrink-0"
            >
              <X size={14} />
            </button>
          </div>
        ))}
      </div>
      <div className="flex gap-2">
        <Input
          placeholder={examplePlaceholder}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              add();
            }
          }}
        />
        <Button type="button" variant="outline" size="icon" onClick={add} aria-label="Thêm">
          <Plus size={18} />
        </Button>
      </div>
    </div>
  );
}

export function GoalsSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const charter = useAppStore((s) => s.projectCharter);
  const updateCharterGoals = useAppStore((s) => s.updateCharterGoals);

  const [purpose, setPurpose] = useState<ProjectPurpose | undefined>(undefined);
  const [purposeOther, setPurposeOther] = useState("");
  const [occupants, setOccupants] = useState("");
  const [expectations, setExpectations] = useState("");
  const [priorities, setPriorities] = useState<CharterPriority[]>([]);
  const [mustHaves, setMustHaves] = useState<CharterListItem[]>([]);
  const [completionCriteria, setCompletionCriteria] = useState<CharterListItem[]>([]);

  const [confirmLeave, setConfirmLeave] = useState(false);

  useEffect(() => {
    if (open) {
      const goals = charter?.goals;
      // eslint-disable-next-line react-hooks/set-state-in-effect -- resets form fields each time the sheet opens
      setPurpose(goals?.purpose);
      setPurposeOther(goals?.purposeOther ?? "");
      setOccupants(goals?.expectedOccupants != null ? String(goals.expectedOccupants) : "");
      setExpectations(goals?.familyExpectations ?? "");
      setPriorities(goals?.priorities ?? []);
      setMustHaves(goals?.mustHaves ?? []);
      setCompletionCriteria(goals?.completionCriteria ?? []);
    }
  }, [open, charter]);

  const isDirty = useMemo(() => {
    const goals = charter?.goals;
    const savedOccupants = goals?.expectedOccupants != null ? String(goals.expectedOccupants) : "";
    return (
      purpose !== goals?.purpose ||
      purposeOther !== (goals?.purposeOther ?? "") ||
      occupants !== savedOccupants ||
      expectations !== (goals?.familyExpectations ?? "") ||
      JSON.stringify(priorities) !== JSON.stringify(goals?.priorities ?? []) ||
      JSON.stringify(mustHaves) !== JSON.stringify(goals?.mustHaves ?? []) ||
      JSON.stringify(completionCriteria) !== JSON.stringify(goals?.completionCriteria ?? [])
    );
  }, [charter, purpose, purposeOther, occupants, expectations, priorities, mustHaves, completionCriteria]);

  const attemptClose = () => {
    if (isDirty) setConfirmLeave(true);
    else onClose();
  };

  const togglePriority = (p: CharterPriority) => {
    if (priorities.includes(p)) {
      setPriorities(priorities.filter((x) => x !== p));
    } else if (priorities.length < MAX_PRIORITIES) {
      setPriorities([...priorities, p]);
    }
  };

  const handleSave = () => {
    const n = occupants.trim() ? Number(occupants) : undefined;
    try {
      updateCharterGoals({
        purpose,
        purposeOther: purpose === "other" ? purposeOther.trim() || undefined : undefined,
        expectedOccupants: n != null && Number.isFinite(n) && n >= 0 ? n : undefined,
        familyExpectations: expectations.trim() || undefined,
        priorities,
        mustHaves,
        completionCriteria,
      });
      notify.success("Đã lưu");
      onClose();
    } catch {
      notify.error("Lưu không thành công, thử lại nhé.");
    }
  };

  return (
    <>
      <Sheet open={open} onClose={attemptClose} title="Mục tiêu dự án">
        <div className="space-y-5 pt-1">
          <div>
            <FieldLabel optional>Mục đích sử dụng</FieldLabel>
            <div className="flex flex-wrap gap-2">
              {PURPOSE_OPTIONS.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPurpose(p)}
                  className={cn(
                    "text-xs font-medium px-3 py-1.5 rounded-full",
                    purpose === p ? "bg-primary text-white" : "bg-surface-2 text-text-secondary"
                  )}
                >
                  {PURPOSE_LABEL[p]}
                </button>
              ))}
            </div>
            {purpose === "other" && (
              <Input
                className="mt-2"
                placeholder="Mô tả mục đích khác"
                value={purposeOther}
                onChange={(e) => setPurposeOther(e.target.value)}
              />
            )}
          </div>

          <div>
            <FieldLabel optional>Số người dự kiến sử dụng</FieldLabel>
            <Input
              type="text"
              inputMode="numeric"
              placeholder="Chưa bổ sung"
              value={occupants}
              onChange={(e) => setOccupants(e.target.value.replace(/[^\d]/g, ""))}
            />
          </div>

          <div>
            <FieldLabel optional>Mong muốn của gia đình</FieldLabel>
            <Textarea
              placeholder='Ví dụ: "Có phòng ngủ tầng trệt cho bố mẹ."'
              value={expectations}
              onChange={(e) => setExpectations(e.target.value)}
            />
          </div>

          <div>
            <FieldLabel optional>
              Ưu tiên (tối đa {MAX_PRIORITIES}, theo thứ tự)
            </FieldLabel>
            <div className="flex flex-wrap gap-2">
              {PRIORITY_OPTIONS.map((p) => {
                const idx = priorities.indexOf(p);
                const active = idx !== -1;
                const disabled = !active && priorities.length >= MAX_PRIORITIES;
                return (
                  <button
                    key={p}
                    type="button"
                    disabled={disabled}
                    onClick={() => togglePriority(p)}
                    className={cn(
                      "text-xs font-medium px-3 py-1.5 rounded-full flex items-center gap-1.5",
                      active
                        ? "bg-primary text-white"
                        : disabled
                        ? "bg-surface-2 text-text-secondary/50"
                        : "bg-surface-2 text-text-secondary"
                    )}
                  >
                    {active && (
                      <span className="h-4 w-4 rounded-full bg-white/25 flex items-center justify-center text-[10px]">
                        {idx + 1}
                      </span>
                    )}
                    {PRIORITY_LABEL[p]}
                  </button>
                );
              })}
            </div>
          </div>

          <ListEditor
            label="Điều nhất định phải có"
            examplePlaceholder='Ví dụ: "Phòng ngủ tầng trệt cho bố mẹ"'
            items={mustHaves}
            onChange={setMustHaves}
          />

          <ListEditor
            label="Tiêu chí hoàn thành"
            examplePlaceholder='Ví dụ: "Hoàn thành trước năm học mới"'
            items={completionCriteria}
            onChange={setCompletionCriteria}
          />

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

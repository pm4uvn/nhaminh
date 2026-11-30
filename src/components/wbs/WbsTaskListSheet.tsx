"use client";

import { useMemo, useState } from "react";
import { Sheet } from "@/components/ui/Sheet";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Input } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Plus, Search } from "lucide-react";
import { useAppStore } from "@/lib/store";
import { WbsTask } from "@/lib/types";
import { WbsTaskDetailSheet } from "./WbsTaskDetailSheet";
import { WbsGanttChart } from "./WbsGanttChart";
import { cn } from "@/lib/utils";

const PHASE_LABELS: Record<string, string> = {
  "00": "Chuẩn bị xây dựng",
  "01": "Phần thô",
  "02": "Hoàn thiện",
  "03": "Nội thất",
  "04": "Bàn giao & bảo hành",
};

const STATUS_TONE: Record<string, "neutral" | "success" | "warning" | "danger" | "primary"> = {
  "Chưa thực hiện": "neutral",
  "Đang thực hiện": "primary",
  "Đang bị chặn": "danger",
  "Chờ nghiệm thu": "warning",
  "Hoàn thành": "success",
  "Bỏ qua": "neutral",
};

export function WbsTaskListSheet({
  open,
  onClose,
  phaseCode,
}: {
  open: boolean;
  onClose: () => void;
  /** Lọc sẵn theo 1 phase khi mở từ phase-card; để trống = xem tất cả */
  phaseCode?: string;
}) {
  const tasks = useAppStore((s) => s.wbsTasks);
  const locations = useAppStore((s) => s.wbsLocations);
  const addCustomWbsTask = useAppStore((s) => s.addCustomWbsTask);

  const [search, setSearch] = useState("");
  const [groupBy, setGroupBy] = useState<"phase" | "location">("phase");
  const [statusFilter, setStatusFilter] = useState<string | null>(null);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [view, setView] = useState<"list" | "gantt">("list");
  const [addTaskOpen, setAddTaskOpen] = useState(false);
  const [newTaskName, setNewTaskName] = useState("");

  const locationById = useMemo(() => new Map(locations.map((l) => [l.id, l])), [locations]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tasks.filter((t) => {
      if (phaseCode && t.phaseCode !== phaseCode) return false;
      if (statusFilter && t.status !== statusFilter) return false;
      if (q && !t.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [tasks, phaseCode, statusFilter, search]);

  const groups = useMemo(() => {
    const map = new Map<string, { label: string; tasks: WbsTask[] }>();
    for (const t of filtered) {
      const key = groupBy === "phase" ? t.phaseCode : (t.locationId ?? "none");
      const label =
        groupBy === "phase"
          ? PHASE_LABELS[t.phaseCode] ?? t.phaseCode
          : locationById.get(t.locationId ?? "")?.name ?? "Chung (toàn dự án)";
      const existing = map.get(key);
      if (existing) existing.tasks.push(t);
      else map.set(key, { label, tasks: [t] });
    }
    return Array.from(map.entries()).map(([key, v]) => ({ key, ...v }));
  }, [filtered, groupBy, locationById]);

  const selectedTask = tasks.find((t) => t.id === selectedTaskId) ?? null;
  const selectedLocationName = selectedTask?.locationId
    ? locationById.get(selectedTask.locationId)?.name
    : undefined;

  return (
    <>
      <Sheet
        open={open}
        onClose={onClose}
        title={phaseCode ? `Công việc — ${PHASE_LABELS[phaseCode] ?? phaseCode}` : "Tất cả công việc"}
      >
        <div className="space-y-4 pt-1">
          <div className="relative">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-secondary" />
            <Input
              className="pl-10"
              placeholder="Tìm công việc..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {!phaseCode && (
            <div className="flex gap-2">
              <button
                onClick={() => setGroupBy("phase")}
                className={cn(
                  "flex-1 rounded-xl border px-3 py-2 text-sm font-medium transition-colors",
                  groupBy === "phase"
                    ? "border-primary bg-primary-light text-primary-dark"
                    : "border-border bg-surface text-text-secondary"
                )}
              >
                Theo giai đoạn thi công
              </button>
              <button
                onClick={() => setGroupBy("location")}
                className={cn(
                  "flex-1 rounded-xl border px-3 py-2 text-sm font-medium transition-colors",
                  groupBy === "location"
                    ? "border-primary bg-primary-light text-primary-dark"
                    : "border-border bg-surface text-text-secondary"
                )}
              >
                Theo tầng và phòng
              </button>
            </div>
          )}

          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
            <Chip active={statusFilter === null} label="Tất cả" onClick={() => setStatusFilter(null)} />
            {Object.keys(STATUS_TONE).map((s) => (
              <Chip key={s} active={statusFilter === s} label={s} onClick={() => setStatusFilter(s)} />
            ))}
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => setView("list")}
              className={cn(
                "flex-1 rounded-xl border px-3 py-2 text-sm font-medium transition-colors",
                view === "list"
                  ? "border-primary bg-primary-light text-primary-dark"
                  : "border-border bg-surface text-text-secondary"
              )}
            >
              Danh sách
            </button>
            <button
              onClick={() => setView("gantt")}
              className={cn(
                "flex-1 rounded-xl border px-3 py-2 text-sm font-medium transition-colors",
                view === "gantt"
                  ? "border-primary bg-primary-light text-primary-dark"
                  : "border-border bg-surface text-text-secondary"
              )}
            >
              Gantt
            </button>
          </div>

          {addTaskOpen ? (
            <Card className="p-3 space-y-2">
              <Input
                autoFocus
                placeholder="Tên công việc mới"
                value={newTaskName}
                onChange={(e) => setNewTaskName(e.target.value)}
              />
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => {
                    setAddTaskOpen(false);
                    setNewTaskName("");
                  }}
                >
                  Huỷ
                </Button>
                <Button
                  className="flex-1"
                  disabled={!newTaskName.trim()}
                  onClick={() => {
                    addCustomWbsTask({ name: newTaskName.trim(), phaseCode: phaseCode ?? "01" });
                    setAddTaskOpen(false);
                    setNewTaskName("");
                  }}
                >
                  Thêm
                </Button>
              </div>
            </Card>
          ) : (
            <Button variant="outline" className="w-full" onClick={() => setAddTaskOpen(true)}>
              <Plus size={16} /> Thêm công việc tự tạo
            </Button>
          )}

          {view === "gantt" ? (
            <Card className="p-4">
              <WbsGanttChart tasks={filtered} />
            </Card>
          ) : groups.length === 0 ? (
            <Card className="p-4">
              <EmptyState
                icon={Search}
                title="Không có công việc nào"
                description="Thử đổi bộ lọc hoặc từ khoá tìm kiếm khác."
              />
            </Card>
          ) : (
            <div className="space-y-4">
              {groups.map((g) => (
                <div key={g.key}>
                  <p className="text-xs font-semibold text-text-secondary uppercase tracking-wide mb-2">
                    {g.label} ({g.tasks.length})
                  </p>
                  <Card className="p-2">
                    <div className="divide-y divide-border">
                      {g.tasks.map((t) => (
                        <button
                          key={t.id}
                          onClick={() => setSelectedTaskId(t.id)}
                          className="w-full flex items-center justify-between gap-2 py-2.5 px-2 text-left"
                        >
                          <span className="text-sm font-medium truncate">{t.name}</span>
                          <Badge tone={STATUS_TONE[t.status] ?? "neutral"} className="shrink-0">
                            {t.status}
                          </Badge>
                        </button>
                      ))}
                    </div>
                  </Card>
                </div>
              ))}
            </div>
          )}
        </div>
      </Sheet>

      <WbsTaskDetailSheet
        task={selectedTask}
        locationName={selectedLocationName}
        onClose={() => setSelectedTaskId(null)}
      />
    </>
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

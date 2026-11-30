"use client";

import { useMemo, useState } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { MilestoneTimeline } from "@/components/progress/MilestoneTimeline";
import { StageGanttChart } from "@/components/progress/StageGanttChart";
import { StageDetailSheet } from "@/components/progress/StageDetailSheet";
import { ProjectTimelineSheet } from "@/components/progress/ProjectTimelineSheet";
import { useAppStore } from "@/lib/store";
import {
  completedStagesCount,
  currentStage,
  estimateCompletion,
  overallProgress,
} from "@/lib/calculations";
import { buildProjectTimeline } from "@/lib/project-timeline";
import { formatDate, formatWeeksRemaining } from "@/lib/format";
import { CalendarClock, History, PartyPopper } from "lucide-react";
import { ShareProgressButton } from "@/components/progress/ShareProgressButton";
import { WbsOverviewSection } from "@/components/wbs/WbsOverviewSection";
import { cn } from "@/lib/utils";

export default function ProgressPage() {
  const stages = useAppStore((s) => s.stages);
  const startDate = useAppStore((s) => s.homeProfile?.startDate);
  const journal = useAppStore((s) => s.journal);
  const evidenceRecords = useAppStore((s) => s.evidenceRecords);
  const expenses = useAppStore((s) => s.expenses);
  const rooms = useAppStore((s) => s.rooms);
  const floors = useAppStore((s) => s.floors);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [timelineOpen, setTimelineOpen] = useState(false);
  const [view, setView] = useState<"list" | "gantt">("list");
  const selected = stages.find((s) => s.id === selectedId) ?? null;

  const timelineEvents = useMemo(
    () => buildProjectTimeline(stages, journal, evidenceRecords, expenses, rooms, floors),
    [stages, journal, evidenceRecords, expenses, rooms, floors]
  );

  const progress = overallProgress(stages);
  const done = completedStagesCount(stages);
  const stage = currentStage(stages);
  const estimate = estimateCompletion(stages, startDate);

  return (
    <div className="pb-6">
      <PageHeader title="Tiến độ xây nhà" action={<ShareProgressButton />} />

      <div className="px-5 space-y-5">
        <Card className="p-5">
          <div className="flex items-end gap-2 mb-2">
            <span className="text-3xl font-bold text-primary tabular-nums">{progress}%</span>
            {stage && (
              <span className="text-sm text-text-secondary mb-1">Đang {stage.name}</span>
            )}
          </div>
          <ProgressBar value={progress} />
          <p className="text-sm text-text-secondary mt-2">
            {done}/{stages.length} giai đoạn đã hoàn thành
          </p>

          {estimate.status === "ok" && estimate.weeksRemaining && estimate.estimatedDate && (
            <div className="flex items-start gap-2 rounded-xl bg-primary-light px-3 py-2.5 mt-3">
              <CalendarClock size={16} className="text-primary-dark mt-0.5 shrink-0" />
              <p className="text-sm text-primary-dark leading-snug">
                Còn {formatWeeksRemaining(estimate.weeksRemaining)} nữa là xong! Dự kiến xong vào
                khoảng {formatDate(estimate.estimatedDate)}.
              </p>
            </div>
          )}

          {estimate.status === "completed" && (
            <div className="flex items-start gap-2 rounded-xl bg-success/10 px-3 py-2.5 mt-3">
              <PartyPopper size={16} className="text-success mt-0.5 shrink-0" />
              <p className="text-sm text-text-primary leading-snug">
                Chúc mừng, ngôi nhà đã hoàn thành mọi việc trong danh sách! 🎉
              </p>
            </div>
          )}
        </Card>

        <WbsOverviewSection />

        <Button variant="outline" className="w-full" onClick={() => setTimelineOpen(true)}>
          <History size={16} /> Dòng thời gian công trình
        </Button>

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

        <Card className="p-5">
          {view === "list" ? (
            <MilestoneTimeline stages={stages} onSelect={(s) => setSelectedId(s.id)} />
          ) : (
            <StageGanttChart stages={stages} />
          )}
        </Card>
      </div>

      <StageDetailSheet stage={selected} onClose={() => setSelectedId(null)} />
      <ProjectTimelineSheet
        open={timelineOpen}
        onClose={() => setTimelineOpen(false)}
        events={timelineEvents}
      />
    </div>
  );
}

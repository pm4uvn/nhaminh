"use client";

import { Flag, CheckCircle2, BookOpen, ShieldCheck, Wallet, History } from "lucide-react";
import { Sheet } from "@/components/ui/Sheet";
import { PhotoPlaceholder } from "@/components/ui/PhotoPlaceholder";
import { EmptyState } from "@/components/ui/EmptyState";
import { ProjectTimelineEvent, ProjectTimelineEventType } from "@/lib/project-timeline";
import { formatDateShort } from "@/lib/format";
import { cn } from "@/lib/utils";

const TYPE_META: Record<ProjectTimelineEventType, { icon: typeof Flag; dot: string }> = {
  stage_start: { icon: Flag, dot: "bg-primary text-white" },
  stage_done: { icon: CheckCircle2, dot: "bg-success text-white" },
  journal: { icon: BookOpen, dot: "bg-surface-2 text-text-secondary" },
  evidence: { icon: ShieldCheck, dot: "bg-terracotta/15 text-terracotta" },
  expense: { icon: Wallet, dot: "bg-warning/15 text-warning" },
};

function monthLabel(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return `Tháng ${d.getMonth() + 1}/${d.getFullYear()}`;
}

export function ProjectTimelineSheet({
  open,
  onClose,
  events,
}: {
  open: boolean;
  onClose: () => void;
  events: ProjectTimelineEvent[];
}) {
  const groups: { label: string; items: ProjectTimelineEvent[] }[] = [];
  for (const e of events) {
    const label = monthLabel(e.date);
    const last = groups[groups.length - 1];
    if (last && last.label === label) last.items.push(e);
    else groups.push({ label, items: [e] });
  }

  return (
    <Sheet open={open} onClose={onClose} title="Dòng thời gian công trình">
      <div className="pt-1">
        {events.length === 0 ? (
          <EmptyState
            icon={History}
            title="Chưa có hoạt động nào"
            description="Mốc giai đoạn, nhật ký, bằng chứng và chi phí sẽ xuất hiện ở đây theo thời gian thực tế."
          />
        ) : (
          groups.map((group, gi) => (
            <div key={group.label}>
              <p className="text-xs font-semibold text-text-secondary uppercase tracking-wide mb-3 mt-1">
                {group.label}
              </p>
              <div>
                {group.items.map((e, i) => {
                  const meta = TYPE_META[e.type];
                  const Icon = meta.icon;
                  const isVeryLast = gi === groups.length - 1 && i === group.items.length - 1;
                  return (
                    <div key={e.id} className="flex gap-3">
                      <div className="flex flex-col items-center shrink-0">
                        <div
                          className={cn(
                            "h-8 w-8 rounded-full flex items-center justify-center shrink-0 z-10",
                            meta.dot
                          )}
                        >
                          <Icon size={14} />
                        </div>
                        {!isVeryLast && <div className="w-0.5 flex-1 min-h-8 bg-border" />}
                      </div>
                      <div className="flex-1 min-w-0 pb-5">
                        <div className="flex items-start gap-2 justify-between">
                          <p className="text-sm font-medium leading-snug">{e.title}</p>
                          <span className="text-xs text-text-secondary shrink-0 mt-0.5">
                            {formatDateShort(e.date)}
                          </span>
                        </div>
                        {e.subtitle && (
                          <p className="text-xs text-text-secondary mt-0.5">{e.subtitle}</p>
                        )}
                        {(e.photoUrl || e.photoSeed) && (
                          <div className="h-16 w-16 rounded-xl overflow-hidden mt-2">
                            <PhotoPlaceholder
                              src={e.photoUrl}
                              seed={e.photoSeed}
                              className="h-full w-full"
                              iconSize={16}
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))
        )}
      </div>
    </Sheet>
  );
}

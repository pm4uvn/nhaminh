"use client";

import { useMemo, useState } from "react";
import { Plus, Images, BookOpen, Clock } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { JournalCard } from "@/components/journal/JournalCard";
import { JournalFormSheet } from "@/components/journal/JournalFormSheet";
import { JournalDetailSheet } from "@/components/journal/JournalDetailSheet";
import { BeforeAfterSheet } from "@/components/journal/BeforeAfterSheet";
import { RoomTimelineSheet } from "@/components/journal/RoomTimelineSheet";
import { useAppStore } from "@/lib/store";
import { JournalEntry } from "@/lib/types";
import { buildRoomTimeline } from "@/lib/timeline";
import { cn } from "@/lib/utils";

type Filter = "all" | "issue";

export default function JournalPage() {
  const journal = useAppStore((s) => s.journal);
  const evidenceRecords = useAppStore((s) => s.evidenceRecords);
  const rooms = useAppStore((s) => s.rooms);
  const floors = useAppStore((s) => s.floors);

  const [filter, setFilter] = useState<Filter>("all");
  const [formOpen, setFormOpen] = useState(false);
  const [editEntry, setEditEntry] = useState<JournalEntry | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [compareOpen, setCompareOpen] = useState(false);
  const [timelineOpen, setTimelineOpen] = useState(false);

  const selected = journal.find((j) => j.id === selectedId) ?? null;

  const sorted = useMemo(
    () => [...journal].sort((a, b) => (a.date < b.date ? 1 : -1)),
    [journal]
  );
  const filtered = filter === "issue" ? sorted.filter((j) => j.isIssue) : sorted;

  const timelineGroups = useMemo(
    () => buildRoomTimeline(journal, evidenceRecords, rooms, floors),
    [journal, evidenceRecords, rooms, floors]
  );

  return (
    <div className="pb-6">
      <PageHeader title="Nhật ký ngôi nhà" />

      <div className="px-5 space-y-4">
        <Button
          className="w-full"
          size="lg"
          onClick={() => {
            setEditEntry(null);
            setFormOpen(true);
          }}
        >
          <Plus size={18} /> Thêm nhật ký
        </Button>

        <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-5 px-5 pb-1">
          <Chip active={filter === "all"} label="Tất cả" onClick={() => setFilter("all")} />
          <Chip active={filter === "issue"} label="Sự cố" onClick={() => setFilter("issue")} />
          <button
            onClick={() => setTimelineOpen(true)}
            className="ml-auto shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium border border-border bg-surface text-text-secondary"
          >
            <Clock size={14} /> Theo phòng
          </button>
          <button
            onClick={() => setCompareOpen(true)}
            className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium border border-border bg-surface text-text-secondary"
          >
            <Images size={14} /> Trước & Sau
          </button>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            icon={BookOpen}
            title={filter === "issue" ? "Không có sự cố nào" : "Chưa có nhật ký nào"}
            description="Ghi lại hành trình xây nhà của bạn — dễ như đăng một bức ảnh."
          />
        ) : (
          <div className="space-y-4">
            {filtered.map((entry) => (
              <JournalCard key={entry.id} entry={entry} onClick={() => setSelectedId(entry.id)} />
            ))}
          </div>
        )}
      </div>

      <JournalFormSheet
        key={editEntry?.id ?? "new"}
        open={formOpen}
        onClose={() => setFormOpen(false)}
        editEntry={editEntry}
      />
      <JournalDetailSheet
        entry={selected}
        onClose={() => setSelectedId(null)}
        onEdit={(entry) => {
          setSelectedId(null);
          setEditEntry(entry);
          setFormOpen(true);
        }}
      />
      <BeforeAfterSheet
        open={compareOpen}
        onClose={() => setCompareOpen(false)}
        entries={sorted}
      />
      <RoomTimelineSheet
        open={timelineOpen}
        onClose={() => setTimelineOpen(false)}
        groups={timelineGroups}
      />
    </div>
  );
}

function Chip({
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
        "px-3.5 py-1.5 rounded-full text-sm font-medium border transition-colors",
        active ? "bg-primary text-white border-primary" : "bg-surface text-text-secondary border-border"
      )}
    >
      {label}
    </button>
  );
}

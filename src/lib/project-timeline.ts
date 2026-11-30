import { CHECKPOINT_META } from "./checkpoints";
import { floorRoomLabel } from "./room-plan";
import { Expense, EvidenceRecord, Floor, JournalEntry, Room, Stage } from "./types";
import { formatCurrency } from "./format";

export type ProjectTimelineEventType =
  | "stage_start"
  | "stage_done"
  | "journal"
  | "evidence"
  | "expense";

export interface ProjectTimelineEvent {
  id: string;
  date: string; // ISO date
  type: ProjectTimelineEventType;
  title: string;
  subtitle?: string;
  photoUrl?: string;
  photoSeed?: string;
}

/**
 * Gộp mọi mốc/sự kiện của công trình (bắt đầu/hoàn thành giai đoạn, nhật
 * ký, bằng chứng trước khi che kín, chi phí) thành một dòng thời gian duy
 * nhất theo ngày thực tế — khác với danh sách 6 giai đoạn cố định ở
 * MilestoneTimeline, đây là nhật ký hoạt động thực tế từ lúc bắt đầu đến
 * hiện tại.
 */
export function buildProjectTimeline(
  stages: Stage[],
  journal: JournalEntry[],
  evidenceRecords: EvidenceRecord[],
  expenses: Expense[],
  rooms: Room[],
  floors: Floor[]
): ProjectTimelineEvent[] {
  const events: ProjectTimelineEvent[] = [];

  for (const stage of stages) {
    if (stage.startDate) {
      events.push({
        id: `${stage.id}-start`,
        date: stage.startDate,
        type: "stage_start",
        title: `Bắt đầu: ${stage.name}`,
        subtitle: stage.description,
      });
    }
    if (stage.status === "done" && stage.endDate) {
      events.push({
        id: `${stage.id}-done`,
        date: stage.endDate,
        type: "stage_done",
        title: `Hoàn thành: ${stage.name}`,
      });
    }
  }

  for (const j of journal) {
    events.push({
      id: j.id,
      date: j.date,
      type: "journal",
      title: j.caption,
      subtitle: j.roomId ? floorRoomLabel(rooms.find((r) => r.id === j.roomId), floors) : j.area,
      photoUrl: j.photoUrl,
      photoSeed: j.photoSeed ?? j.caption,
    });
  }

  for (const e of evidenceRecords) {
    events.push({
      id: e.id,
      date: e.date,
      type: "evidence",
      title: CHECKPOINT_META[e.checkpointType].label,
      subtitle: floorRoomLabel(rooms.find((r) => r.id === e.roomId), floors),
      photoUrl: e.photoUrl,
      photoSeed: e.photoSeed ?? e.checkpointType,
    });
  }

  for (const e of expenses) {
    events.push({
      id: e.id,
      date: e.date,
      type: "expense",
      title: e.description,
      subtitle: formatCurrency(e.amount),
    });
  }

  return events.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
}

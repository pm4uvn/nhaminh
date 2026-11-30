import { CHECKPOINT_META } from "./checkpoints";
import { groupRoomsByFloor } from "./room-plan";
import { EvidenceRecord, Floor, JournalEntry, Room } from "./types";

export interface TimelinePhoto {
  id: string;
  date: string; // ISO date
  caption: string;
  photoUrl?: string;
  photoSeed?: string;
  source: "journal" | "evidence";
}

export interface TimelineGroup {
  floor: Floor | null;
  room: Room | null;
  photos: TimelinePhoto[]; // sắp theo thời gian, cũ nhất trước
}

/**
 * Gộp ảnh từ Nhật ký và Trước khi che kín, nhóm theo phòng (và theo tầng
 * chứa phòng đó) — mỗi nhóm sắp xếp ảnh từ cũ nhất đến mới nhất để xem như
 * một dòng thời gian của riêng phòng đó. Ảnh chưa gắn phòng xếp vào nhóm
 * riêng ở cuối.
 */
export function buildRoomTimeline(
  journal: JournalEntry[],
  evidenceRecords: EvidenceRecord[],
  rooms: Room[],
  floors: Floor[]
): TimelineGroup[] {
  const photosByRoom = new Map<string | undefined, TimelinePhoto[]>();

  const push = (roomId: string | undefined, photo: TimelinePhoto) => {
    const list = photosByRoom.get(roomId) ?? [];
    list.push(photo);
    photosByRoom.set(roomId, list);
  };

  for (const j of journal) {
    push(j.roomId, {
      id: j.id,
      date: j.date,
      caption: j.caption,
      photoUrl: j.photoUrl,
      photoSeed: j.photoSeed ?? j.caption,
      source: "journal",
    });
  }

  for (const e of evidenceRecords) {
    push(e.roomId, {
      id: e.id,
      date: e.date,
      caption: CHECKPOINT_META[e.checkpointType].label,
      photoUrl: e.photoUrl,
      photoSeed: e.photoSeed ?? e.checkpointType,
      source: "evidence",
    });
  }

  for (const list of photosByRoom.values()) {
    list.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  }

  const roomsWithPhotos = rooms.filter((r) => photosByRoom.has(r.id));
  const groups: TimelineGroup[] = groupRoomsByFloor(roomsWithPhotos, floors).flatMap((g) =>
    g.rooms.map((room) => ({ floor: g.floor, room, photos: photosByRoom.get(room.id) ?? [] }))
  );

  const unassigned = photosByRoom.get(undefined);
  if (unassigned && unassigned.length > 0) {
    groups.push({ floor: null, room: null, photos: unassigned });
  }

  return groups;
}

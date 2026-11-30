import { EvidenceRecord, Floor, JournalEntry, Room, RoomKind } from "./types";

export const ROOM_KIND_LABEL: Record<RoomKind, string> = {
  living: "Phòng khách",
  bedroom: "Phòng ngủ",
  bathroom: "WC",
  kitchen: "Bếp",
  altar: "Phòng thờ",
  balcony: "Ban công",
  other: "Khác",
};

/** Các loại phòng đếm theo số lượng — "other" luôn đặt tên riêng từng phòng */
export const COUNTABLE_ROOM_KINDS: RoomKind[] = [
  "living",
  "bedroom",
  "bathroom",
  "kitchen",
  "altar",
  "balcony",
];

export function roomsOfKindOnFloor(rooms: Room[], floorId: string, kind: RoomKind): Room[] {
  return rooms.filter((r) => r.floorId === floorId && r.kind === kind);
}

/** Tên hiển thị khi chỉ có 1 phòng loại này thì không đánh số, có từ 2 trở lên thì đánh số thứ tự */
export function roomNameForIndex(kind: RoomKind, index: number, total: number): string {
  const label = ROOM_KIND_LABEL[kind];
  return total > 1 ? `${label} ${index + 1}` : label;
}

export function isRoomReferenced(
  roomId: string,
  evidenceRecords: EvidenceRecord[],
  journal: JournalEntry[]
): boolean {
  return (
    evidenceRecords.some((e) => e.roomId === roomId) ||
    journal.some((j) => j.roomId === roomId)
  );
}

/**
 * Diện tích gợi ý mặc định cho 1 phòng mới — lấy diện tích tầng chia đều cho
 * tổng số phòng trên tầng đó (sau khi thêm). Chỉ là gợi ý ban đầu, người
 * dùng có thể sửa lại cho từng phòng.
 */
export function defaultSplitAreaM2(
  floorAreaM2: number | undefined,
  totalRoomsAfter: number
): number | undefined {
  if (floorAreaM2 == null || totalRoomsAfter <= 0) return undefined;
  return Math.round((floorAreaM2 / totalRoomsAfter) * 10) / 10;
}

/**
 * Phòng "tự do" (chưa bị người dùng gõ tay) là phòng được phép ghi đè diện
 * tích khi chia lại. Dùng cờ `areaManual` thay vì so sánh giá trị với mức
 * gợi ý cũ — so sánh giá trị từng sai sau khi chia lại 1 lần (phòng tự do
 * được gán phần CÒN LẠI chia đều, giá trị đó thường KHÁC mức "tổng/số phòng"
 * đơn giản, nên lần chia lại sau sẽ tưởng nhầm nó là "đã sửa tay" và ngưng
 * cập nhật — đúng là lỗi đã gặp).
 */
function isFreeRoom(r: Room): boolean {
  return !r.areaManual;
}

/**
 * Khi thêm/bớt phòng trên 1 tầng, các phòng CHƯA bị sửa tay (`areaManual`
 * không bật) được chia lại phần diện tích CÒN LẠI (= diện tích tầng − tổng
 * diện tích các phòng đã sửa tay) đều nhau — tránh tình trạng phòng cũ "kẹt"
 * ở diện tích chia từ lúc còn ít phòng hơn, khiến tổng diện tích các phòng
 * lệch khỏi diện tích tầng dù không ai nhập sai. Phòng đã sửa tay giữ nguyên.
 */
export function rebalanceFloorRoomAreas(
  rooms: Room[],
  floorId: string | undefined,
  floorAreaM2: number | undefined,
  newTotal: number
): { rooms: Room[]; newDefaultArea: number | undefined } {
  const siblings = rooms.filter((r) => r.floorId === floorId);
  const fixedSum = siblings
    .filter((r) => !isFreeRoom(r))
    .reduce((sum, r) => sum + (r.areaM2 ?? 0), 0);
  const freeCount = newTotal - siblings.filter((r) => !isFreeRoom(r)).length;
  const remaining =
    floorAreaM2 == null ? undefined : Math.max(0, floorAreaM2 - fixedSum);
  const newDefaultArea =
    remaining != null && freeCount > 0 ? Math.round((remaining / freeCount) * 10) / 10 : undefined;

  const rebalanced = rooms.map((r) => {
    if (r.floorId !== floorId || !isFreeRoom(r)) return r;
    return { ...r, areaM2: newDefaultArea };
  });
  return { rooms: rebalanced, newDefaultArea };
}

/**
 * Khi người dùng SỬA TAY diện tích 1 phòng (đánh dấu `areaManual: true`),
 * các phòng khác CÙNG TẦNG chưa bị sửa tay sẽ chia lại phần diện tích CÒN
 * LẠI (= diện tích tầng − tổng các phòng đã sửa tay, kể cả phòng vừa sửa)
 * đều nhau — để tổng diện tích các phòng luôn khớp diện tích tầng, thay vì
 * phải tự tay cộng trừ từng phòng cho khớp.
 */
export function rebalanceAfterManualEdit(
  rooms: Room[],
  floorId: string | undefined,
  floorAreaM2: number | undefined,
  editedRoomId: string,
  newAreaM2: number | undefined
): Room[] {
  const isManual = newAreaM2 != null;

  // Khi xóa trống diện tích hoặc chưa biết diện tích tầng, không đủ căn cứ
  // để chia lại — chỉ cập nhật đúng phòng vừa sửa, quay về "tự do".
  if (!isManual || floorAreaM2 == null) {
    return rooms.map((r) =>
      r.id === editedRoomId ? { ...r, areaM2: newAreaM2, areaManual: false } : r
    );
  }

  const siblings = rooms.filter((r) => r.floorId === floorId);
  const others = siblings.filter((r) => r.id !== editedRoomId);
  const fixedSum =
    newAreaM2 + others.filter((r) => !isFreeRoom(r)).reduce((sum, r) => sum + (r.areaM2 ?? 0), 0);
  const freeOthers = others.filter(isFreeRoom);
  const remaining = Math.max(0, floorAreaM2 - fixedSum);
  const newFreeArea =
    freeOthers.length > 0 ? Math.round((remaining / freeOthers.length) * 10) / 10 : undefined;
  const freeIds = new Set(freeOthers.map((r) => r.id));

  return rooms.map((r) => {
    if (r.id === editedRoomId) return { ...r, areaM2: newAreaM2, areaManual: true };
    if (freeIds.has(r.id)) return { ...r, areaM2: newFreeArea };
    return r;
  });
}

/**
 * Sinh tên các tầng theo số tầng nổi/hầm (vd đọc từ giấy phép xây dựng) —
 * tầng nổi đầu tiên luôn là "Tầng trệt", các tầng hầm đặt trước tầng trệt.
 * Chỉ là khung gợi ý ban đầu, người dùng chỉnh lại tên/thêm bớt sau đó.
 */
export function generatedFloorNames(
  aboveGroundFloors: number | undefined,
  basementFloors: number | undefined,
  roofFloors: number | undefined = 0
): string[] {
  const names: string[] = [];
  const basements = basementFloors ?? 0;
  for (let i = 1; i <= basements; i++) {
    names.push(basements === 1 ? "Tầng hầm" : `Tầng hầm ${i}`);
  }
  const aboveGround = aboveGroundFloors ?? 0;
  for (let i = 0; i < aboveGround; i++) {
    names.push(i === 0 ? "Tầng trệt" : `Tầng ${i}`);
  }
  const roofs = roofFloors ?? 0;
  for (let i = 1; i <= roofs; i++) {
    names.push(roofs === 1 ? "Tầng tum" : `Tầng tum ${i}`);
  }
  return names;
}

/** Tổng diện tích các tầng đã nhập — undefined nếu chưa tầng nào có diện tích */
export function totalFloorsAreaM2(floors: Floor[]): number | undefined {
  const known = floors.filter((f) => f.areaM2 != null);
  if (known.length === 0) return undefined;
  return known.reduce((sum, f) => sum + (f.areaM2 ?? 0), 0);
}

export function floorRoomLabel(room: Room | undefined, floors: Floor[]): string {
  if (!room) return "Chưa gắn phòng";
  const floor = floors.find((f) => f.id === room.floorId);
  return floor ? `${floor.name} · ${room.name}` : room.name;
}

export interface RoomGroup {
  floor: Floor | null;
  rooms: Room[];
}

/** Gom phòng theo tầng, sắp theo `Floor.order`; phòng chưa gắn tầng xếp cuối */
export function groupRoomsByFloor(rooms: Room[], floors: Floor[]): RoomGroup[] {
  const sortedFloors = [...floors].sort((a, b) => a.order - b.order);
  const groups: RoomGroup[] = sortedFloors.map((floor) => ({
    floor,
    rooms: rooms.filter((r) => r.floorId === floor.id),
  }));
  const unassigned = rooms.filter((r) => !r.floorId || !floors.some((f) => f.id === r.floorId));
  if (unassigned.length > 0) {
    groups.push({ floor: null, rooms: unassigned });
  }
  return groups;
}

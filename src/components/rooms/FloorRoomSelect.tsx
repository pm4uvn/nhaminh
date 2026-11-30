"use client";

import { Floor, Room } from "@/lib/types";
import { groupRoomsByFloor } from "@/lib/room-plan";

export function FloorRoomSelect({
  rooms,
  floors,
  value,
  onChange,
  placeholder = "Chọn phòng...",
  className,
}: {
  rooms: Room[];
  floors: Floor[];
  value: string;
  onChange: (roomId: string) => void;
  placeholder?: string;
  className?: string;
}) {
  const groups = groupRoomsByFloor(rooms, floors);

  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={
        className ??
        "w-full h-12 rounded-2xl bg-surface-2 border border-border px-4 text-[15px] focus:outline-none focus:ring-2 focus:ring-primary/40"
      }
    >
      <option value="">{placeholder}</option>
      {groups.map((group) =>
        group.rooms.length === 0 ? null : (
          <optgroup key={group.floor?.id ?? "unassigned"} label={group.floor?.name ?? "Chưa gắn tầng"}>
            {group.rooms.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </optgroup>
        )
      )}
    </select>
  );
}

"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp, Minus, Plus, Trash2 } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Field";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { useAppStore } from "@/lib/store";
import { Floor, RoomKind } from "@/lib/types";
import {
  COUNTABLE_ROOM_KINDS,
  ROOM_KIND_LABEL,
  isRoomReferenced,
  roomsOfKindOnFloor,
  totalFloorsAreaM2,
} from "@/lib/room-plan";
import { notify } from "@/lib/toast";

const FLOOR_NAME_SUGGESTIONS = ["Tầng hầm", "Tầng trệt", "Tầng 1", "Tầng 2", "Tầng 3", "Tầng tum", "Sân thượng"];

function Stepper({
  label,
  count,
  onChange,
}: {
  label: string;
  count: number;
  onChange: (next: number) => void;
}) {
  return (
    <div className="flex items-center justify-between py-1.5">
      <span className="text-sm">{label}</span>
      <div className="flex items-center gap-3">
        <button
          type="button"
          disabled={count <= 0}
          onClick={() => onChange(count - 1)}
          aria-label={`Giảm ${label}`}
          className="h-7 w-7 rounded-full bg-surface-2 flex items-center justify-center disabled:opacity-40"
        >
          <Minus size={14} />
        </button>
        <span className="w-5 text-center text-sm font-medium tabular-nums">{count}</span>
        <button
          type="button"
          onClick={() => onChange(count + 1)}
          aria-label={`Tăng ${label}`}
          className="h-7 w-7 rounded-full bg-surface-2 flex items-center justify-center"
        >
          <Plus size={14} />
        </button>
      </div>
    </div>
  );
}

function RoomAreaInput({
  value,
  onChange,
}: {
  value: number | undefined;
  onChange: (next: number | undefined) => void;
}) {
  return (
    <div className="relative w-20 shrink-0">
      <input
        type="text"
        inputMode="decimal"
        placeholder="m²"
        value={value ?? ""}
        onChange={(e) => {
          const raw = e.target.value.replace(/[^\d.]/g, "");
          onChange(raw ? Number(raw) : undefined);
        }}
        className="w-full h-8 rounded-xl bg-surface border border-border pl-2.5 pr-6 text-xs focus:outline-none focus:ring-2 focus:ring-primary/40"
      />
      <span className="absolute right-2 top-1/2 -translate-y-1/2 text-text-secondary text-[10px]">
        m²
      </span>
    </div>
  );
}

function FloorCard({ floor, onDeleteRequest }: { floor: Floor; onDeleteRequest: () => void }) {
  const rooms = useAppStore((s) => s.rooms);
  const evidenceRecords = useAppStore((s) => s.evidenceRecords);
  const journal = useAppStore((s) => s.journal);
  const updateFloor = useAppStore((s) => s.updateFloor);
  const setFloorRoomKindCount = useAppStore((s) => s.setFloorRoomKindCount);
  const addOtherRoom = useAppStore((s) => s.addOtherRoom);
  const deleteRoom = useAppStore((s) => s.deleteRoom);
  const updateRoomArea = useAppStore((s) => s.updateRoomArea);

  const floorRooms = rooms.filter((r) => r.floorId === floor.id);
  const [otherName, setOtherName] = useState("");
  const [confirmDeleteRoom, setConfirmDeleteRoom] = useState<string | null>(null);
  // Tầng chưa có phòng nào thì mở sẵn để nhập; đã có phòng rồi thì thu gọn cho gọn danh sách.
  const [expanded, setExpanded] = useState(floorRooms.length === 0);

  const otherRooms = floorRooms.filter((r) => r.kind === "other");

  const summary = COUNTABLE_ROOM_KINDS.map((kind) => {
    const count = roomsOfKindOnFloor(rooms, floor.id, kind).length;
    return count > 0 ? `${count} ${ROOM_KIND_LABEL[kind]}` : null;
  })
    .filter(Boolean)
    .concat(otherRooms.length > 0 ? [`${otherRooms.length} phòng khác`] : [])
    .join(" · ");

  const handleCount = (kind: RoomKind, next: number) => {
    const ok = setFloorRoomKindCount(floor.id, kind, next);
    if (!ok) {
      notify.error(`Không thể bớt ${ROOM_KIND_LABEL[kind]} vì đã có ảnh/nhật ký gắn với phòng đó.`);
    }
  };

  const handleAddOther = () => {
    if (!otherName.trim()) return;
    addOtherRoom(floor.id, otherName);
    setOtherName("");
  };

  const requestDeleteRoom = (roomId: string) => {
    if (isRoomReferenced(roomId, evidenceRecords, journal)) {
      setConfirmDeleteRoom(roomId);
    } else {
      deleteRoom(roomId);
    }
  };

  return (
    <Card className="p-4">
      <div className="flex items-start gap-2 mb-1">
        <Input
          value={floor.name}
          onChange={(e) => updateFloor(floor.id, { name: e.target.value })}
          className="flex-1 h-10"
        />
        <div className="relative w-24 shrink-0">
          <input
            type="text"
            inputMode="numeric"
            placeholder="m²"
            value={floor.areaM2 ?? ""}
            onChange={(e) => {
              const raw = e.target.value.replace(/[^\d]/g, "");
              updateFloor(floor.id, { areaM2: raw ? Number(raw) : undefined });
            }}
            className="w-full h-10 rounded-2xl bg-surface-2 border border-border pl-3 pr-8 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
          />
          <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-text-secondary text-xs">
            m²
          </span>
        </div>
        <button
          onClick={() => setExpanded((v) => !v)}
          aria-label={expanded ? "Thu nhỏ tầng" : "Mở rộng tầng"}
          aria-expanded={expanded}
          className="h-10 w-10 rounded-full flex items-center justify-center text-text-secondary hover:bg-surface-2 shrink-0"
        >
          {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>
        <button
          onClick={onDeleteRequest}
          aria-label="Xóa tầng"
          className="h-10 w-10 rounded-full flex items-center justify-center text-danger hover:bg-danger/10 shrink-0"
        >
          <Trash2 size={16} />
        </button>
      </div>

      {!expanded && (
        <button
          type="button"
          onClick={() => setExpanded(true)}
          className="w-full text-left text-xs text-text-secondary py-1.5"
        >
          {summary || "Chưa có phòng nào — bấm để thêm"}
        </button>
      )}

      {expanded && (
        <>
          <div className="divide-y divide-border mt-3">
            {COUNTABLE_ROOM_KINDS.map((kind) => {
              const kindRooms = roomsOfKindOnFloor(rooms, floor.id, kind);
              return (
                <div key={kind} className="py-1">
                  <Stepper
                    label={ROOM_KIND_LABEL[kind]}
                    count={kindRooms.length}
                    onChange={(next) => handleCount(kind, next)}
                  />
                  {kindRooms.length > 0 && (
                    <div className="space-y-1.5 pb-1.5">
                      {kindRooms.map((r) => (
                        <div key={r.id} className="flex items-center justify-between gap-2 pl-1">
                          <span className="text-xs text-text-secondary truncate">{r.name}</span>
                          <RoomAreaInput
                            value={r.areaM2}
                            onChange={(v) => updateRoomArea(r.id, v)}
                          />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {otherRooms.length > 0 && (
            <div className="mt-3 space-y-1.5">
              {otherRooms.map((r) => (
                <div key={r.id} className="flex items-center justify-between gap-2 bg-surface-2 rounded-xl px-3 py-2">
                  <span className="text-sm flex-1 min-w-0 truncate">{r.name}</span>
                  <RoomAreaInput value={r.areaM2} onChange={(v) => updateRoomArea(r.id, v)} />
                  <button
                    onClick={() => requestDeleteRoom(r.id)}
                    aria-label="Xóa phòng"
                    className="h-6 w-6 rounded-full flex items-center justify-center text-text-secondary hover:bg-border shrink-0"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="flex gap-2 mt-3">
            <Input
              placeholder="Phòng khác, vd: Phòng thay đồ"
              value={otherName}
              onChange={(e) => setOtherName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleAddOther()}
              className="h-10"
            />
            <Button variant="outline" size="icon" onClick={handleAddOther} aria-label="Thêm phòng khác">
              <Plus size={16} />
            </Button>
          </div>
        </>
      )}

      <ConfirmDialog
        open={!!confirmDeleteRoom}
        title="Xóa phòng này?"
        description="Phòng này đã có ảnh bằng chứng hoặc nhật ký gắn vào — xóa phòng sẽ xóa luôn các ảnh bằng chứng liên quan."
        confirmLabel="Xóa"
        danger
        onCancel={() => setConfirmDeleteRoom(null)}
        onConfirm={() => {
          if (confirmDeleteRoom) deleteRoom(confirmDeleteRoom);
          setConfirmDeleteRoom(null);
        }}
      />
    </Card>
  );
}

/** Trình chỉnh sửa tầng + phòng — nhúng trực tiếp vào Quy mô công trình (không qua sheet con). */
export function FloorPlanEditor() {
  const floors = useAppStore((s) => s.floors);
  const addFloor = useAppStore((s) => s.addFloor);
  const deleteFloor = useAppStore((s) => s.deleteFloor);

  const [newFloorName, setNewFloorName] = useState("");
  const [confirmDeleteFloor, setConfirmDeleteFloor] = useState<string | null>(null);

  const usedNames = new Set(floors.map((f) => f.name));
  const suggestions = FLOOR_NAME_SUGGESTIONS.filter((n) => !usedNames.has(n));
  const totalArea = totalFloorsAreaM2(floors);

  const handleAddFloor = (name: string) => {
    if (!name.trim()) return;
    addFloor(name);
    setNewFloorName("");
  };

  return (
    <div className="space-y-4">
      <p className="text-sm text-text-secondary leading-relaxed">
        Thêm từng tầng rồi nhập số phòng cho tầng đó — để khi chụp ảnh ở Nhật ký hoặc Trước khi
        che kín, bạn có thể chọn đúng tầng và phòng.
      </p>

      <div>
        {suggestions.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-2">
            {suggestions.map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => handleAddFloor(n)}
                className="text-xs font-medium px-3 py-1.5 rounded-full bg-primary-light text-primary-dark hover:bg-primary-light/70"
              >
                + {n}
              </button>
            ))}
          </div>
        )}
        <div className="flex gap-2">
          <Input
            placeholder="Hoặc nhập tên tầng tùy ý"
            value={newFloorName}
            onChange={(e) => setNewFloorName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleAddFloor(newFloorName)}
          />
          <Button variant="outline" size="icon" onClick={() => handleAddFloor(newFloorName)} aria-label="Thêm tầng">
            <Plus size={18} />
          </Button>
        </div>
      </div>

      {floors.length === 0 ? (
        <p className="text-sm text-text-secondary text-center py-2">
          Chưa có tầng nào — bấm vào gợi ý hoặc nhập tên ở trên để thêm tầng đầu tiên.
        </p>
      ) : (
        <>
          {floors
            .slice()
            .sort((a, b) => a.order - b.order)
            .map((floor) => (
              <FloorCard key={floor.id} floor={floor} onDeleteRequest={() => setConfirmDeleteFloor(floor.id)} />
            ))}

          {totalArea !== undefined && (
            <div className="flex items-center justify-between rounded-2xl bg-primary-light px-4 py-3">
              <span className="text-sm font-medium text-primary-dark">Tổng diện tích các tầng</span>
              <span className="text-sm font-semibold text-primary-dark tabular-nums">
                {totalArea.toLocaleString("vi-VN")} m²
              </span>
            </div>
          )}
        </>
      )}

      <ConfirmDialog
        open={!!confirmDeleteFloor}
        title="Xóa tầng này?"
        description='Các phòng thuộc tầng này vẫn được giữ lại (cùng ảnh/nhật ký đã gắn) nhưng sẽ chuyển sang nhóm "Chưa gắn tầng".'
        confirmLabel="Xóa tầng"
        danger
        onCancel={() => setConfirmDeleteFloor(null)}
        onConfirm={() => {
          if (confirmDeleteFloor) deleteFloor(confirmDeleteFloor);
          setConfirmDeleteFloor(null);
        }}
      />
    </div>
  );
}

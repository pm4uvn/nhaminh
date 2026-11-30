"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Sheet } from "@/components/ui/Sheet";
import { Button } from "@/components/ui/Button";
import { FieldLabel, Input } from "@/components/ui/Field";
import { PhotoPinEditor } from "./PhotoPinEditor";
import { FloorRoomSelect } from "@/components/rooms/FloorRoomSelect";
import { useAppStore } from "@/lib/store";
import { useCollaborationStore } from "@/lib/collaboration-store";
import { CHECKPOINT_META, CHECKPOINT_ORDER } from "@/lib/checkpoints";
import { COMMON_AREA_PRESETS } from "@/lib/meta";
import { CheckpointType, PhotoPin } from "@/lib/types";
import { todayISO } from "@/lib/format";
import { floorRoomLabel } from "@/lib/room-plan";
import { notify } from "@/lib/toast";
import { cn } from "@/lib/utils";
import { applyWatermark, getCurrentLocation } from "@/lib/watermark";
import { ArrowRight, Camera, Loader2, Plus, Trash2, X } from "lucide-react";

export function EvidenceFormSheet({
  open,
  onClose,
  defaultRoomId,
}: {
  open: boolean;
  onClose: () => void;
  defaultRoomId?: string;
}) {
  const router = useRouter();
  const rooms = useAppStore((s) => s.rooms);
  const floors = useAppStore((s) => s.floors);
  const addRoom = useAppStore((s) => s.addRoom);
  const addEvidenceRecord = useAppStore((s) => s.addEvidenceRecord);
  // Thầu (collaborator) chưa được quyền tạo phòng mới (bảng rooms không nằm
  // trong các bảng được ghi — xem COLLABORATOR_WRITE_TABLES) — ẩn ô "thêm
  // phòng mới" để tránh thêm xong rồi mất (không đồng bộ lên được).
  const isCollaborator = !!useCollaborationStore((s) => s.activeAs);

  const [roomId, setRoomId] = useState("");
  const [newRoomName, setNewRoomName] = useState("");
  const [checkpointType, setCheckpointType] = useState<CheckpointType>("before_plaster");
  const [photo, setPhoto] = useState<string | undefined>();
  const [pins, setPins] = useState<PhotoPin[]>([]);
  const [pendingPin, setPendingPin] = useState<{ x: number; y: number } | null>(null);
  const [pinLabel, setPinLabel] = useState("");
  const [pinNote, setPinNote] = useState("");
  const [confirmedBy, setConfirmedBy] = useState("");
  const [processingPhoto, setProcessingPhoto] = useState(false);
  // Tên phòng đang chờ được tạo xong để tự chọn luôn (bấm 1 chip khu vực
  // chung như "Mặt tiền" là tạo phòng + chọn ngay, không cần thêm thao tác
  // gõ tên + bấm "+" + mở lại dropdown để chọn).
  const pendingRoomNameRef = useRef<string | null>(null);
  const rawPhotoRef = useRef<{
    dataUrl: string;
    locationLabel?: string;
    coords?: { lat: number; lng: number };
    capturedAt: Date;
  } | null>(null);

  useEffect(() => {
    if (open) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- resets form fields each time the sheet opens
      setRoomId(defaultRoomId ?? rooms[0]?.id ?? "");
      setNewRoomName("");
      setCheckpointType("before_plaster");
      setPhoto(undefined);
      rawPhotoRef.current = null;
      setPins([]);
      setPendingPin(null);
      setPinLabel("");
      setPinNote("");
      setConfirmedBy("");
      setProcessingPhoto(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- chỉ cần reset khi mở lại, không theo rooms
  }, [open, defaultRoomId]);

  // Phòng vừa được tạo xong từ 1 chip khu vực chung (vd "Mặt tiền") — tự
  // chọn ngay khi nó xuất hiện trong danh sách, không cần người dùng tự mở
  // dropdown chọn lại.
  useEffect(() => {
    if (!pendingRoomNameRef.current) return;
    const match = rooms.find((r) => r.name === pendingRoomNameRef.current);
    if (match) {
      setRoomId(match.id);
      pendingRoomNameRef.current = null;
    }
  }, [rooms]);

  const roomName = roomId ? floorRoomLabel(rooms.find((r) => r.id === roomId), floors) : undefined;
  const evidenceExtraLines = [
    ...(roomName ? [`Phòng: ${roomName}`] : []),
    `Mốc: ${CHECKPOINT_META[checkpointType].label}`,
  ];

  // Phòng/mốc thời điểm thường được chọn TRƯỚC khi chụp ảnh, nhưng nếu người
  // dùng đổi lại sau đó, tự đóng dấu lại từ ảnh gốc đã lưu (giữ nguyên giờ
  // chụp thật) để watermark luôn khớp với lựa chọn cuối cùng.
  useEffect(() => {
    if (!rawPhotoRef.current) return;
    const { dataUrl, locationLabel, coords, capturedAt } = rawPhotoRef.current;
    applyWatermark(dataUrl, { locationLabel, coords, extraLines: evidenceExtraLines, capturedAt }).then(setPhoto);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- chỉ re-stamp khi phòng/mốc thời điểm đổi
  }, [roomName, checkpointType]);

  const handleCreateRoom = () => {
    if (!newRoomName.trim()) return;
    addRoom(newRoomName.trim());
    setNewRoomName("");
  };

  const savePin = () => {
    if (!pendingPin || !pinLabel.trim()) return;
    setPins((prev) => [
      ...prev,
      { id: `pin-${Date.now()}`, x: pendingPin.x, y: pendingPin.y, label: pinLabel.trim(), note: pinNote || undefined },
    ]);
    setPendingPin(null);
    setPinLabel("");
    setPinNote("");
  };

  const canSave = !!roomId && pins.length > 0;

  const handleSave = () => {
    if (!canSave) return;
    addEvidenceRecord({
      roomId,
      checkpointType,
      photoUrl: photo,
      pins,
      date: todayISO(),
      confirmedBy: confirmedBy || undefined,
    });
    notify.success("Đã lưu bằng chứng trước khi che kín");
    onClose();
  };

  return (
    <Sheet open={open} onClose={onClose} title="Lưu bằng chứng trước khi che kín">
      <div className="space-y-5 pt-1">
        <div>
          <FieldLabel>Phòng/khu vực</FieldLabel>
          {rooms.length > 0 && (
            <FloorRoomSelect
              rooms={rooms}
              floors={floors}
              value={roomId}
              onChange={setRoomId}
              className="w-full h-12 rounded-2xl bg-surface-2 border border-border px-4 text-[15px] mb-2 focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
          )}
          {!isCollaborator && (
            <div className="flex gap-2">
              <Input
                placeholder="Thêm phòng mới, vd: Phòng ngủ 2"
                value={newRoomName}
                onChange={(e) => setNewRoomName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleCreateRoom()}
              />
              <Button variant="outline" size="icon" onClick={handleCreateRoom}>
                <Plus size={18} />
              </Button>
            </div>
          )}
          {!isCollaborator && (
            <div className="flex flex-wrap gap-2 mt-2">
              {COMMON_AREA_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    const existing = rooms.find((r) => r.name === preset);
                    if (existing) {
                      setRoomId(existing.id);
                      return;
                    }
                    pendingRoomNameRef.current = preset;
                    addRoom(preset);
                  }}
                  className="text-xs font-medium px-3 py-1.5 rounded-full border border-border bg-surface-2 text-text-secondary hover:bg-border/40"
                >
                  {preset}
                </button>
              ))}
            </div>
          )}
          {rooms.length === 0 && !isCollaborator && (
            <button
              type="button"
              onClick={() => {
                onClose();
                router.push("/profile/charter?openScope=1");
              }}
              className="w-full flex items-center gap-2 rounded-2xl bg-primary-light text-primary-dark px-4 py-2.5 text-sm font-medium mt-2 text-left"
            >
              <span className="flex-1">
                Hoặc thiết lập đầy đủ theo tầng ở Kế hoạch ngôi nhà → Quy mô công trình.
              </span>
              <ArrowRight size={16} className="shrink-0" />
            </button>
          )}
          {rooms.length === 0 && isCollaborator && (
            <p className="text-xs text-text-secondary mt-2">
              Nhà này chưa có danh sách phòng — nhờ chủ nhà thêm phòng trước nhé.
            </p>
          )}
        </div>

        <div>
          <FieldLabel>Mốc thời điểm</FieldLabel>
          <div className="grid grid-cols-2 gap-2">
            {CHECKPOINT_ORDER.map((cp) => {
              const meta = CHECKPOINT_META[cp];
              const Icon = meta.icon;
              const active = checkpointType === cp;
              return (
                <button
                  key={cp}
                  type="button"
                  onClick={() => setCheckpointType(cp)}
                  className={cn(
                    "flex items-center gap-2 rounded-2xl border px-3 py-2.5 text-sm font-medium transition-colors",
                    active
                      ? "border-primary bg-primary-light text-primary-dark"
                      : "border-border bg-surface-2 text-text-secondary"
                  )}
                >
                  <Icon size={16} />
                  {meta.label}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <FieldLabel optional>Ảnh khu vực — chạm vào ảnh để ghim vị trí</FieldLabel>
          <div className="relative">
            <PhotoPinEditor
              photoUrl={photo}
              photoSeed={checkpointType}
              pins={pins}
              onAddPin={(x, y) => setPendingPin({ x, y })}
              className="h-56"
            />
            <label
              className={cn(
                "absolute top-2 right-2 h-9 w-9 rounded-full bg-black/50 text-white flex items-center justify-center",
                processingPhoto ? "cursor-wait" : "cursor-pointer"
              )}
            >
              {processingPhoto ? (
                <Loader2 size={16} className="animate-spin" />
              ) : photo ? (
                <X
                  size={16}
                  onClick={(e) => {
                    e.preventDefault();
                    rawPhotoRef.current = null;
                    setPhoto(undefined);
                  }}
                />
              ) : (
                <Camera size={16} />
              )}
              {!photo && !processingPhoto && (
                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    e.target.value = "";
                    if (!file) return;
                    setProcessingPhoto(true);
                    const reader = new FileReader();
                    reader.onload = async () => {
                      const raw = reader.result as string;
                      // Đóng dấu giờ/vị trí/phòng lên ảnh bằng chứng — best-
                      // effort, nếu lỗi vẫn dùng ảnh gốc để không chặn việc
                      // lưu bằng chứng (quan trọng hơn watermark).
                      const location = await getCurrentLocation();
                      const capturedAt = new Date();
                      rawPhotoRef.current = {
                        dataUrl: raw,
                        locationLabel: location?.label,
                        coords: location,
                        capturedAt,
                      };
                      const stamped = await applyWatermark(raw, {
                        locationLabel: location?.label,
                        coords: location,
                        extraLines: evidenceExtraLines,
                        capturedAt,
                      });
                      setPhoto(stamped);
                      setProcessingPhoto(false);
                    };
                    reader.readAsDataURL(file);
                  }}
                />
              )}
            </label>
          </div>
          {!photo && (
            <p className="text-xs text-text-secondary mt-1.5">
              Chưa có ảnh vẫn ghim được vị trí tạm — bấm icon máy ảnh để thêm ảnh thật bất cứ lúc
              nào.
            </p>
          )}
        </div>

        {pendingPin && (
          <div className="rounded-2xl border border-primary/30 bg-primary-light p-4 space-y-3">
            <p className="text-sm font-medium text-primary-dark">Ghim vị trí mới</p>
            <Input
              autoFocus
              placeholder="Đây là gì? Vd: Đường cấp nước lạnh"
              value={pinLabel}
              onChange={(e) => setPinLabel(e.target.value)}
            />
            <Input
              placeholder="Kích thước/vị trí (không bắt buộc), vd: cách góc trái 40cm"
              value={pinNote}
              onChange={(e) => setPinNote(e.target.value)}
            />
            <div className="flex gap-2">
              <Button variant="outline" className="flex-1" onClick={() => setPendingPin(null)}>
                Hủy
              </Button>
              <Button className="flex-1" disabled={!pinLabel.trim()} onClick={savePin}>
                Thêm ghim
              </Button>
            </div>
          </div>
        )}

        {pins.length > 0 && (
          <div>
            <FieldLabel>Các vị trí đã ghim ({pins.length})</FieldLabel>
            <div className="space-y-2">
              {pins.map((p, i) => (
                <div key={p.id} className="flex items-start gap-2.5 rounded-xl bg-surface-2 px-3 py-2.5">
                  <span className="h-5 w-5 shrink-0 rounded-full bg-terracotta text-white text-[11px] font-semibold flex items-center justify-center mt-0.5">
                    {i + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium">{p.label}</p>
                    {p.note && <p className="text-xs text-text-secondary">{p.note}</p>}
                  </div>
                  <button
                    onClick={() => setPins((prev) => prev.filter((x) => x.id !== p.id))}
                    aria-label="Xóa ghim"
                    className="text-text-secondary shrink-0"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        <div>
          <FieldLabel optional>Người xác nhận</FieldLabel>
          <Input
            placeholder="Vd: Anh Tuấn (thầu chính)"
            value={confirmedBy}
            onChange={(e) => setConfirmedBy(e.target.value)}
          />
        </div>

        <Button className="w-full" size="lg" disabled={!canSave} onClick={handleSave}>
          Lưu bằng chứng
        </Button>
        {!canSave && (
          <p className="text-xs text-text-secondary text-center -mt-3">
            Chọn phòng và ghim ít nhất 1 vị trí trên ảnh trước khi lưu.
          </p>
        )}
      </div>
    </Sheet>
  );
}

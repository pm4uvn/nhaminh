"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { Sheet } from "@/components/ui/Sheet";
import { FieldLabel, Input, Textarea } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { ImagePicker } from "@/components/ui/ImagePicker";
import { PhotoAnnotationEditor } from "@/components/photo/PhotoAnnotationEditor";
import { FloorRoomSelect } from "@/components/rooms/FloorRoomSelect";
import { COMMON_AREA_PRESETS, JOURNAL_TYPES, journalTypeMeta } from "@/lib/meta";
import { useAppStore } from "@/lib/store";
import { JournalEntry, JournalEntryType, PhotoPin, PhotoShape } from "@/lib/types";
import { floorRoomLabel } from "@/lib/room-plan";
import { todayISO } from "@/lib/format";
import { notify } from "@/lib/toast";
import { cn } from "@/lib/utils";

export function JournalFormSheet({
  open,
  onClose,
  defaultIssue = false,
  editEntry = null,
}: {
  open: boolean;
  onClose: () => void;
  defaultIssue?: boolean;
  /** Truyền vào 1 nhật ký có sẵn để SỬA thay vì thêm mới — form tự điền sẵn
   * dữ liệu của nó và lưu bằng updateJournalEntry khi bấm Lưu. */
  editEntry?: JournalEntry | null;
}) {
  const router = useRouter();
  const addJournalEntry = useAppStore((s) => s.addJournalEntry);
  const updateJournalEntry = useAppStore((s) => s.updateJournalEntry);
  const stages = useAppStore((s) => s.stages);
  const rooms = useAppStore((s) => s.rooms);
  const floors = useAppStore((s) => s.floors);
  const isEditing = !!editEntry;

  // Khởi tạo thẳng từ editEntry (thay vì useEffect tự set lại sau khi mount)
  // — component này được render với `key` khác nhau cho mỗi nhật ký đang sửa
  // (xem JournalPage), nên React tự TẠO MỚI component mỗi lần đổi đối tượng
  // sửa, đảm bảo state luôn khớp đúng ngay từ đầu, không lệch nhịp.
  const [caption, setCaption] = useState(editEntry?.caption ?? "");
  const [type, setType] = useState<JournalEntryType>(
    editEntry?.type ?? (defaultIssue ? "issue" : "update")
  );
  const [stageId, setStageId] = useState(editEntry?.stageId ?? "");
  const [checklistItemId, setChecklistItemId] = useState(editEntry?.checklistItemId ?? "");
  const [roomId, setRoomId] = useState(editEntry?.roomId ?? "");
  const [area, setArea] = useState(editEntry?.area ?? "");
  const [photo, setPhoto] = useState<string | undefined>(editEntry?.photoUrl);
  const [pins, setPins] = useState<PhotoPin[]>(editEntry?.pins ?? []);
  const [shapes, setShapes] = useState<PhotoShape[]>(editEntry?.shapes ?? []);

  // Sheet "Thêm nhật ký" dùng chung 1 instance (key="new") cho MỌI lần thêm
  // mới — khác với sửa (key đổi theo editEntry.id nên tự remount) — nên phải
  // tự reset khi mở lại, kẻo giữ nguyên ảnh/ghim/mô tả của lần thêm trước.
  useEffect(() => {
    if (open && !isEditing) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reset form về trống mỗi lần mở sheet thêm mới
      setCaption("");
      setType(defaultIssue ? "issue" : "update");
      setStageId("");
      setChecklistItemId("");
      setRoomId("");
      setArea("");
      setPhoto(undefined);
      setPins([]);
      setShapes([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- chỉ reset khi mở lại, không theo defaultIssue
  }, [open, isEditing]);

  const canSave = caption.trim().length > 0;
  const selectedStageChecklist = stages.find((s) => s.id === stageId)?.checklist ?? [];

  const handleSave = () => {
    if (!canSave) return;
    const isIssue = type === "issue";
    if (isEditing && editEntry) {
      updateJournalEntry(editEntry.id, {
        caption,
        type,
        stageId: stageId || undefined,
        checklistItemId: checklistItemId || undefined,
        area: area || undefined,
        roomId: roomId || undefined,
        photoUrl: photo,
        photoSeed: photo ? undefined : caption,
        pins,
        shapes,
        isIssue,
        issueStatus: isIssue ? (editEntry.issueStatus ?? "new") : undefined,
      });
      notify.success("Đã cập nhật nhật ký");
      onClose();
      return;
    }
    addJournalEntry({
      date: todayISO(),
      caption,
      type,
      stageId: stageId || undefined,
      checklistItemId: checklistItemId || undefined,
      area: area || undefined,
      roomId: roomId || undefined,
      photoUrl: photo,
      photoSeed: photo ? undefined : caption,
      pins,
      shapes,
      isIssue,
      issueStatus: isIssue ? "new" : undefined,
      issueHistory: isIssue
        ? [{ date: todayISO(), status: "new", note: "Mới ghi nhận" }]
        : undefined,
    });
    notify.success(isIssue ? "Đã ghi nhận sự cố" : "Đã thêm nhật ký mới");
    onClose();
  };

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={isEditing ? "Sửa nhật ký" : defaultIssue ? "Ghi sự cố" : "Thêm nhật ký"}
    >
      <div className="space-y-5 pt-1">
        <ImagePicker
          value={photo}
          onChange={(v) => {
            setPhoto(v);
            // Chỉ xóa đánh dấu khi ảnh bị gỡ hẳn — ImagePicker còn tự đóng dấu
            // lại (watermark) mỗi khi đổi mô tả/khu vực, vẫn là CÙNG 1 ảnh nên
            // không được xóa đánh dấu lúc đó.
            if (!v) {
              setPins([]);
              setShapes([]);
            }
          }}
          label="Chụp hoặc chọn ảnh"
          extraLines={[
            ...(area ? [`Phòng: ${area}`] : []),
            ...(caption.trim() ? [`Mô tả: ${caption.trim()}`] : []),
            `Loại: ${journalTypeMeta(type).label}`,
            ...(stageId ? [`Giai đoạn: ${stages.find((s) => s.id === stageId)?.name ?? ""}`] : []),
            ...(checklistItemId
              ? [`Công việc: ${selectedStageChecklist.find((i) => i.id === checklistItemId)?.title ?? ""}`]
              : []),
          ]}
        />

        {photo && (
          <div>
            <FieldLabel optional>Đánh dấu trên ảnh</FieldLabel>
            <PhotoAnnotationEditor
              photoUrl={photo}
              pins={pins}
              shapes={shapes}
              onAddPin={(pin) => setPins((prev) => [...prev, pin])}
              onAddShape={(shape) => setShapes((prev) => [...prev, shape])}
              className="h-56"
            />
          </div>
        )}

        <div>
          <FieldLabel>Mô tả</FieldLabel>
          <Textarea
            placeholder={defaultIssue ? "Mô tả sự cố gặp phải..." : "Hôm nay nhà có gì mới?"}
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
          />
        </div>

        <div>
          <FieldLabel optional>Loại ghi chú</FieldLabel>
          <div className="grid grid-cols-2 gap-2">
            {JOURNAL_TYPES.map((t) => {
              const Icon = t.icon;
              const active = type === t.value;
              return (
                <button
                  key={t.value}
                  type="button"
                  onClick={() => setType(t.value)}
                  className={cn(
                    "flex items-center gap-2 rounded-2xl border px-3 py-2.5 text-sm font-medium transition-colors",
                    active
                      ? "border-primary bg-primary-light text-primary-dark"
                      : "border-border bg-surface-2 text-text-secondary"
                  )}
                >
                  <Icon size={16} />
                  {t.label}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <FieldLabel optional>Khu vực</FieldLabel>
          {rooms.length > 0 ? (
            <FloorRoomSelect
              rooms={rooms}
              floors={floors}
              value={roomId}
              onChange={(id) => {
                setRoomId(id);
                const room = rooms.find((r) => r.id === id);
                setArea(id ? floorRoomLabel(room, floors) : "");
              }}
              placeholder="Chọn từ danh sách phòng..."
              className="w-full h-12 rounded-2xl bg-surface-2 border border-border px-4 text-[15px] mb-2 focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
          ) : (
            <button
              type="button"
              onClick={() => {
                onClose();
                router.push("/profile/charter?openScope=1");
              }}
              className="w-full flex items-center gap-2 rounded-2xl bg-primary-light text-primary-dark px-4 py-2.5 text-sm font-medium mb-2 text-left"
            >
              <span className="flex-1">
                Chưa có danh sách phòng — thêm ở Kế hoạch ngôi nhà → Quy mô công trình để chọn
                nhanh tầng, phòng.
              </span>
              <ArrowRight size={16} className="shrink-0" />
            </button>
          )}
          <Input
            placeholder="Ví dụ: Phòng khách, sân thượng..."
            value={area}
            onChange={(e) => {
              setArea(e.target.value);
              setRoomId("");
            }}
            className="mb-2"
          />
          <div className="flex flex-wrap gap-2">
            {COMMON_AREA_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => {
                  setArea(preset);
                  setRoomId("");
                }}
                className={cn(
                  "text-xs font-medium px-3 py-1.5 rounded-full border transition-colors",
                  area === preset && !roomId
                    ? "border-primary bg-primary-light text-primary-dark"
                    : "border-border bg-surface-2 text-text-secondary hover:bg-border/40"
                )}
              >
                {preset}
              </button>
            ))}
          </div>
        </div>

        <div>
          <FieldLabel optional>Thuộc giai đoạn</FieldLabel>
          <select
            value={stageId}
            onChange={(e) => {
              setStageId(e.target.value);
              setChecklistItemId(""); // đổi giai đoạn thì việc đã chọn (thuộc giai đoạn cũ) không còn hợp lệ
            }}
            className="w-full h-12 rounded-2xl bg-surface-2 border border-border px-4 text-[15px] focus:outline-none focus:ring-2 focus:ring-primary/40"
          >
            <option value="">Không chọn</option>
            {stages.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        {selectedStageChecklist.length > 0 && (
          <div>
            <FieldLabel optional>Công việc</FieldLabel>
            <select
              value={checklistItemId}
              onChange={(e) => setChecklistItemId(e.target.value)}
              className="w-full h-12 rounded-2xl bg-surface-2 border border-border px-4 text-[15px] focus:outline-none focus:ring-2 focus:ring-primary/40"
            >
              <option value="">Không chọn</option>
              {selectedStageChecklist.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.title}
                </option>
              ))}
            </select>
          </div>
        )}

        <Button className="w-full" size="lg" disabled={!canSave} onClick={handleSave}>
          {isEditing ? "Lưu thay đổi" : defaultIssue ? "Lưu sự cố" : "Lưu nhật ký"}
        </Button>
      </div>
    </Sheet>
  );
}

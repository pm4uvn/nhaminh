"use client";

import { useRef, useState } from "react";
import { Circle as CircleIcon, Highlighter, MapPin, PenLine } from "lucide-react";
import { PhotoPin, PhotoShape, PhotoShapeType } from "@/lib/types";
import { PhotoPlaceholder } from "@/components/ui/PhotoPlaceholder";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Field";
import { cn } from "@/lib/utils";

type Tool = "pin" | PhotoShapeType;
type Point = { x: number; y: number };
type Draft = { type: PhotoShapeType; points: Point[] };
type Pending =
  | { kind: "pin"; x: number; y: number }
  | { kind: "shape"; type: PhotoShapeType; points: Point[] };

const TOOLS: { value: Tool; label: string; icon: typeof MapPin }[] = [
  { value: "pin", label: "Ghim", icon: MapPin },
  { value: "region", label: "Khoanh vùng", icon: CircleIcon },
  { value: "freehand", label: "Vẽ tự do", icon: PenLine },
  { value: "highlight", label: "Highlight", icon: Highlighter },
];

// % khoảng cách tối thiểu giữa 2 điểm liên tiếp khi vẽ tự do/highlight —
// tránh mảng điểm phình to vô ích khi kéo tay chậm.
const MIN_POINT_DISTANCE = 1;

function distance(a: Point, b: Point): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

/**
 * Đánh dấu trên ảnh — ghim điểm đánh số (như cũ) HOẶC vẽ khoanh vùng/vẽ tự
 * do/highlight. Dùng chung cho Bằng chứng công trình và Nhật ký. Toạ độ tính
 * theo % (0-100) kích thước container, cùng hệ với ghim trước đây.
 */
export function PhotoAnnotationEditor({
  photoUrl,
  photoSeed,
  pins,
  shapes,
  onAddPin,
  onAddShape,
  onSelectPin,
  readOnly,
  className,
  children,
}: {
  photoUrl?: string;
  photoSeed?: string;
  pins: PhotoPin[];
  shapes: PhotoShape[];
  onAddPin?: (pin: PhotoPin) => void;
  onAddShape?: (shape: PhotoShape) => void;
  onSelectPin?: (pin: PhotoPin) => void;
  readOnly?: boolean;
  className?: string;
  /** Nút/overlay tuỳ chỉnh (vd nút chụp ảnh) — định vị tuyệt đối trong đúng vùng ảnh. */
  children?: React.ReactNode;
}) {
  const [activeTool, setActiveTool] = useState<Tool>("pin");
  const [draft, setDraft] = useState<Draft | null>(null);
  const [pending, setPending] = useState<Pending | null>(null);
  const [label, setLabel] = useState("");
  const [note, setNote] = useState("");
  const drawingRef = useRef(false);

  const getPoint = (e: { clientX: number; clientY: number }, el: HTMLElement): Point => {
    const rect = el.getBoundingClientRect();
    const x = Math.min(100, Math.max(0, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.min(100, Math.max(0, ((e.clientY - rect.top) / rect.height) * 100));
    return { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 };
  };

  const cancelPending = () => {
    setPending(null);
    setLabel("");
    setNote("");
  };

  const savePending = () => {
    if (!pending || !label.trim()) return;
    if (pending.kind === "pin") {
      onAddPin?.({ id: `pin-${Date.now()}`, x: pending.x, y: pending.y, label: label.trim(), note: note || undefined });
    } else {
      onAddShape?.({
        id: `shape-${Date.now()}`,
        type: pending.type,
        points: pending.points,
        label: label.trim(),
        note: note || undefined,
      });
    }
    cancelPending();
  };

  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (readOnly || activeTool !== "pin" || !onAddPin) return;
    const p = getPoint(e, e.currentTarget);
    setPending({ kind: "pin", x: p.x, y: p.y });
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (readOnly || activeTool === "pin") return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    const p = getPoint(e, e.currentTarget);
    setDraft({ type: activeTool, points: [p] });
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!drawingRef.current) return;
    const p = getPoint(e, e.currentTarget);
    setDraft((prev) => {
      if (!prev) return prev;
      if (prev.type === "region") return { ...prev, points: [prev.points[0], p] };
      const last = prev.points[prev.points.length - 1];
      if (distance(last, p) < MIN_POINT_DISTANCE) return prev;
      return { ...prev, points: [...prev.points, p] };
    });
  };

  const handlePointerUp = () => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    if (draft && draft.points.length >= 2) {
      setPending({ kind: "shape", type: draft.type, points: draft.points });
    }
    setDraft(null);
  };

  return (
    <div>
      {!readOnly && (
        <div className="flex gap-1.5 mb-2">
          {TOOLS.map((t) => {
            const Icon = t.icon;
            const active = activeTool === t.value;
            return (
              <button
                key={t.value}
                type="button"
                onClick={() => {
                  setActiveTool(t.value);
                  setDraft(null);
                }}
                className={cn(
                  "flex-1 flex items-center justify-center gap-1 rounded-xl border px-2 py-2 text-xs font-medium transition-colors",
                  active
                    ? "border-primary bg-primary-light text-primary-dark"
                    : "border-border bg-surface-2 text-text-secondary"
                )}
                aria-label={t.label}
                aria-pressed={active}
              >
                <Icon size={14} />
                {t.label}
              </button>
            );
          })}
        </div>
      )}

      <div
        onClick={handleClick}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onDragStart={(e) => e.preventDefault()}
        style={!readOnly && activeTool !== "pin" ? { touchAction: "none" } : undefined}
        className={cn(
          "relative w-full rounded-2xl overflow-hidden select-none",
          !readOnly && "cursor-crosshair",
          className
        )}
      >
        <PhotoPlaceholder src={photoUrl} seed={photoSeed} className="w-full h-full" iconSize={28} />

        <AnnotationOverlay pins={pins} shapes={shapes} onSelectPin={onSelectPin} />

        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 w-full h-full pointer-events-none">
          {draft && <ShapeMark type={draft.type} points={draft.points} isDraft />}
          {pending?.kind === "shape" && <ShapeMark type={pending.type} points={pending.points} isDraft />}
        </svg>

        {pending?.kind === "pin" && (
          <div
            style={{ left: `${pending.x}%`, top: `${pending.y}%` }}
            className="absolute -translate-x-1/2 -translate-y-1/2 h-7 w-7 rounded-full bg-terracotta/60 text-white text-xs font-semibold flex items-center justify-center shadow-md ring-2 ring-white pointer-events-none"
          >
            {pins.length + 1}
          </div>
        )}

        {children && (
          <div onClick={(e) => e.stopPropagation()} onPointerDown={(e) => e.stopPropagation()}>
            {children}
          </div>
        )}
      </div>

      {pending && (
        <div className="rounded-2xl border border-primary/30 bg-primary-light p-4 space-y-3 mt-2">
          <p className="text-sm font-medium text-primary-dark">
            {pending.kind === "pin" ? "Ghim vị trí mới" : "Đánh dấu mới"}
          </p>
          <Input
            autoFocus
            placeholder="Đây là gì? Vd: Đường cấp nước lạnh"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
          />
          <Input
            placeholder="Ghi chú thêm (không bắt buộc)"
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
          <div className="flex gap-2">
            <Button variant="outline" className="flex-1" onClick={cancelPending}>
              Hủy
            </Button>
            <Button className="flex-1" disabled={!label.trim()} onClick={savePending}>
              Lưu
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

/** Lớp phủ ghim + khoanh vùng/vẽ/highlight ĐÃ CHỐT (không gồm nét đang vẽ dở). */
function AnnotationOverlay({
  pins,
  shapes,
  onSelectPin,
}: {
  pins: PhotoPin[];
  shapes: PhotoShape[];
  onSelectPin?: (pin: PhotoPin) => void;
}) {
  return (
    <>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 w-full h-full pointer-events-none">
        {shapes.map((s) => (
          <ShapeMark key={s.id} type={s.type} points={s.points} />
        ))}
      </svg>

      {shapes.map((s) => {
        const anchor = shapeLabelAnchor(s);
        return (
          <div
            key={`label-${s.id}`}
            style={{ left: `${anchor.x}%`, top: `${anchor.y}%` }}
            className="absolute -translate-x-1/2 -translate-y-full -mt-1 pointer-events-none"
          >
            <AnnotationLabel label={s.label} note={s.note} />
          </div>
        );
      })}

      {pins.map((pin, i) => (
        <div
          key={pin.id}
          style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
          className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-1"
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelectPin?.(pin);
            }}
            className="h-7 w-7 shrink-0 rounded-full bg-terracotta text-white text-xs font-semibold flex items-center justify-center shadow-md ring-2 ring-white"
            aria-label={pin.label}
          >
            {i + 1}
          </button>
          <AnnotationLabel label={pin.label} note={pin.note} />
        </div>
      ))}
    </>
  );
}

/** Điểm neo nhãn — góc trên-trái của khung (region) hoặc điểm đầu tiên của nét vẽ. */
function shapeLabelAnchor(shape: { type: PhotoShapeType; points: Point[] }): Point {
  if (shape.type === "region") {
    const [a, b] = shape.points;
    return { x: Math.min(a.x, b.x), y: Math.min(a.y, b.y) };
  }
  return shape.points[0];
}

function AnnotationLabel({ label, note }: { label: string; note?: string }) {
  return (
    <div className="max-w-[140px] rounded-md bg-text-primary/90 px-1.5 py-0.5 text-center shadow-sm">
      <p className="text-[10px] font-semibold leading-tight text-white truncate">{label}</p>
      {note && <p className="text-[9px] leading-tight text-white/80 truncate">{note}</p>}
    </div>
  );
}

function ShapeMark({ type, points, isDraft }: { type: PhotoShapeType; points: Point[]; isDraft?: boolean }) {
  const opacity = isDraft ? 0.6 : 1;

  if (type === "region") {
    const [a, b] = points;
    if (!a || !b) return null;
    return (
      <rect
        x={Math.min(a.x, b.x)}
        y={Math.min(a.y, b.y)}
        width={Math.abs(a.x - b.x)}
        height={Math.abs(a.y - b.y)}
        rx={2}
        fill="none"
        stroke="var(--color-danger)"
        strokeWidth={0.8}
        opacity={opacity}
      />
    );
  }

  const pointsAttr = points.map((p) => `${p.x},${p.y}`).join(" ");
  if (type === "highlight") {
    return (
      <polyline
        points={pointsAttr}
        fill="none"
        stroke="var(--color-warning)"
        strokeWidth={5}
        strokeOpacity={0.4}
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={opacity}
      />
    );
  }
  return (
    <polyline
      points={pointsAttr}
      fill="none"
      stroke="var(--color-danger)"
      strokeWidth={0.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      opacity={opacity}
    />
  );
}

"use client";

import { useState } from "react";
import { Images, X } from "lucide-react";
import { Sheet } from "@/components/ui/Sheet";
import { PhotoPlaceholder } from "@/components/ui/PhotoPlaceholder";
import { EmptyState } from "@/components/ui/EmptyState";
import { TimelineGroup, TimelinePhoto } from "@/lib/timeline";
import { formatDate } from "@/lib/format";

function groupLabel(group: TimelineGroup): string {
  if (!group.room) return "Chưa gắn phòng";
  return group.floor ? `${group.floor.name} · ${group.room.name}` : group.room.name;
}

export function RoomTimelineSheet({
  open,
  onClose,
  groups,
}: {
  open: boolean;
  onClose: () => void;
  groups: TimelineGroup[];
}) {
  const [lightbox, setLightbox] = useState<TimelinePhoto | null>(null);

  return (
    <Sheet open={open} onClose={onClose} title="Hình ảnh theo phòng">
      <div className="pt-1 space-y-6">
        {groups.length === 0 ? (
          <EmptyState
            icon={Images}
            title="Chưa có ảnh nào"
            description="Thêm ảnh ở Nhật ký hoặc Trước khi che kín, gắn phòng để xem tại đây."
          />
        ) : (
          groups.map((group, i) => (
            <div key={group.room?.id ?? `unassigned-${i}`}>
              <div className="flex items-baseline justify-between mb-2">
                <p className="text-sm font-semibold">{groupLabel(group)}</p>
                <p className="text-xs text-text-secondary">
                  {group.photos.length} ảnh · {formatDate(group.photos[0].date)} →{" "}
                  {formatDate(group.photos[group.photos.length - 1].date)}
                </p>
              </div>
              <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-5 px-5 pb-1">
                {group.photos.map((p) => (
                  <button
                    key={`${p.source}-${p.id}`}
                    onClick={() => setLightbox(p)}
                    className="shrink-0 w-20 text-left"
                  >
                    <div className="h-20 w-20 rounded-xl overflow-hidden">
                      <PhotoPlaceholder src={p.photoUrl} seed={p.photoSeed} className="h-full w-full" />
                    </div>
                    <p className="text-[11px] text-text-secondary mt-1 truncate">
                      {formatDate(p.date)}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          ))
        )}
      </div>

      {lightbox && (
        <div
          className="fixed inset-0 z-[70] bg-black/80 flex flex-col items-center justify-center px-6"
          onClick={() => setLightbox(null)}
        >
          <button
            onClick={() => setLightbox(null)}
            aria-label="Đóng"
            className="absolute top-4 right-4 h-10 w-10 rounded-full bg-white/10 text-white flex items-center justify-center"
          >
            <X size={20} />
          </button>
          <div
            className="w-full max-w-sm rounded-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="aspect-square">
              <PhotoPlaceholder
                src={lightbox.photoUrl}
                seed={lightbox.photoSeed}
                className="h-full w-full"
                iconSize={32}
              />
            </div>
            <div className="bg-surface p-4">
              <p className="font-medium text-[15px]">{lightbox.caption}</p>
              <p className="text-sm text-text-secondary mt-0.5">
                {formatDate(lightbox.date)} ·{" "}
                {lightbox.source === "evidence" ? "Trước khi che kín" : "Nhật ký"}
              </p>
            </div>
          </div>
        </div>
      )}
    </Sheet>
  );
}

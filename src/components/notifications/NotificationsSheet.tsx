"use client";

import { useEffect, useState } from "react";
import { Bell } from "lucide-react";
import { Sheet } from "@/components/ui/Sheet";
import { EmptyState } from "@/components/ui/EmptyState";
import { AppNotification, listNotifications, markAllNotificationsRead } from "@/lib/notifications";

function formatRelativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const minutes = Math.floor(diffMs / 60000);
  if (minutes < 1) return "Vừa xong";
  if (minutes < 60) return `${minutes} phút trước`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} giờ trước`;
  const days = Math.floor(hours / 24);
  return `${days} ngày trước`;
}

export function NotificationsSheet({
  open,
  onClose,
  userId,
}: {
  open: boolean;
  onClose: () => void;
  userId?: string;
}) {
  const [items, setItems] = useState<AppNotification[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open || !userId) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- bắt đầu tải mỗi lần mở sheet
    setLoading(true);
    listNotifications(userId)
      .then(setItems)
      .finally(() => setLoading(false));
    markAllNotificationsRead(userId);
  }, [open, userId]);

  return (
    <Sheet open={open} onClose={onClose} title="Thông báo">
      <div className="pt-1">
        {loading ? (
          <p className="text-sm text-text-secondary text-center py-8">Đang tải...</p>
        ) : items.length === 0 ? (
          <EmptyState icon={Bell} title="Chưa có thông báo nào" description="Khi ai đó @nhắc bạn trong bình luận, thông báo sẽ hiện ở đây." />
        ) : (
          <div className="space-y-2">
            {items.map((n) => (
              <div
                key={n.id}
                className={`rounded-xl px-3 py-2.5 ${n.read ? "bg-surface" : "bg-primary-light"}`}
              >
                <p className="text-sm leading-snug">{n.message}</p>
                <p className="text-xs text-text-secondary mt-1">{formatRelativeTime(n.createdAt)}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </Sheet>
  );
}

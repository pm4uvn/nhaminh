"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Bell, Settings } from "lucide-react";
import { AssistantEntryCard } from "@/components/assistant/AssistantEntryCard";
import { NotificationsSheet } from "@/components/notifications/NotificationsSheet";
import { useAuthStore } from "@/lib/auth-store";
import { listNotifications } from "@/lib/notifications";
import { timeGreeting } from "@/lib/format";

export function DashboardHeader({ homeName }: { homeName: string }) {
  const authUser = useAuthStore((s) => s.user);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!authUser) return;
    listNotifications(authUser.id).then((items) => {
      setUnreadCount(items.filter((n) => !n.read).length);
    });
  }, [authUser]);

  return (
    <div className="px-5 pt-[calc(env(safe-area-inset-top)+16px)] pb-4 flex items-start justify-between gap-3">
      <div className="flex items-start gap-3 min-w-0">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/icon.png" alt="" className="h-10 w-10 rounded-xl shrink-0" />
        <div className="min-w-0">
          <p className="text-[20px] font-semibold leading-tight">{timeGreeting()}</p>
          <p className="text-sm text-text-secondary mt-0.5 line-clamp-2 leading-snug">
            {homeName} của bạn hôm nay thế nào?
          </p>
        </div>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <AssistantEntryCard />
        <button
          aria-label="Thông báo"
          onClick={() => {
            setNotificationsOpen(true);
            setUnreadCount(0);
          }}
          className="relative h-10 w-10 rounded-full bg-surface border border-border flex items-center justify-center"
        >
          <Bell size={18} />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 h-4 min-w-4 px-1 rounded-full bg-danger text-white text-[10px] font-semibold flex items-center justify-center">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </button>
        <Link
          href="/settings"
          aria-label="Cài đặt"
          className="h-10 w-10 rounded-full bg-primary text-white flex items-center justify-center"
        >
          <Settings size={18} />
        </Link>
      </div>

      <NotificationsSheet
        open={notificationsOpen}
        onClose={() => setNotificationsOpen(false)}
        userId={authUser?.id}
      />
    </div>
  );
}

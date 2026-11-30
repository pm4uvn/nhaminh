"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Wallet, GanttChartSquare, BookOpen, FolderOpen, ShieldCheck, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { useCollaborationStore } from "@/lib/collaboration-store";
import { QuickAddSheet } from "./QuickAddSheet";

const OWNER_TABS = [
  { href: "/home", label: "Hôm nay", icon: Home },
  { href: "/expenses", label: "Chi phí", icon: Wallet },
  { href: "/progress", label: "Tiến độ", icon: GanttChartSquare },
  { href: "/journal", label: "Nhật ký", icon: BookOpen },
  { href: "/profile", label: "Hồ sơ", icon: FolderOpen },
];

// "Hồ sơ" gộp nhiều hạng mục (vật tư, tài liệu, danh bạ, hợp đồng, ngân
// hàng, kế hoạch ngôi nhà...) — thầu thấy tab này nếu được xem ÍT NHẤT 1
// trong các hạng mục đó (trang Hồ sơ tự hiện rỗng cho phần chưa được xem,
// RLS đã chặn dữ liệu thật từ gốc).
const PROFILE_SECTIONS = ["contracts", "bank", "materials", "documents", "contacts", "tasks", "charter"];

export function BottomNavigation() {
  const pathname = usePathname();
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const activeAs = useCollaborationStore((s) => s.activeAs);
  const isCollaborator = !!activeAs;

  // Thầu (collaborator) chỉ thấy đúng các tab khớp với hạng mục chủ nhà đã
  // tích chọn lúc mời — không fix cứng, tự ẩn/hiện theo activeAs.sections.
  const TABS = isCollaborator
    ? [
        { href: "/home", label: "Hôm nay", icon: Home },
        ...(activeAs.sections.includes("expenses")
          ? [{ href: "/expenses", label: "Chi phí", icon: Wallet }]
          : []),
        ...(activeAs.sections.includes("progress")
          ? [{ href: "/progress", label: "Tiến độ", icon: GanttChartSquare }]
          : []),
        ...(activeAs.sections.includes("journal")
          ? [{ href: "/journal", label: "Nhật ký", icon: BookOpen }]
          : []),
        ...(activeAs.sections.includes("evidence")
          ? [{ href: "/evidence", label: "Bằng chứng", icon: ShieldCheck }]
          : []),
        ...(activeAs.sections.some((s) => PROFILE_SECTIONS.includes(s))
          ? [{ href: "/profile", label: "Hồ sơ", icon: FolderOpen }]
          : []),
      ]
    : OWNER_TABS;
  const splitAt = Math.ceil(TABS.length / 2);

  return (
    <>
      <nav
        className="fixed bottom-0 left-0 right-0 z-40 bg-surface/95 backdrop-blur border-t border-border pb-[env(safe-area-inset-bottom)]"
        aria-label="Điều hướng chính"
      >
        <div className="mx-auto max-w-md relative flex items-stretch px-2">
          {/* Mỗi bên bọc trong 1 flex-1 riêng (thay vì để từng tab flex-1
              chung hàng với nút +) để 2 bên luôn chia đúng 50/50 — tránh
              lệch do bên trái có 2 tab còn bên phải có 3 tab. */}
          <div className="flex-1 flex">
            {TABS.slice(0, splitAt).map((tab) => (
              <TabLink key={tab.href} tab={tab} active={pathname.startsWith(tab.href)} />
            ))}
          </div>

          <div className="w-14 shrink-0 flex items-center justify-center">
            <button
              onClick={() => setQuickAddOpen(true)}
              aria-label="Thêm mới"
              className="relative -top-5 h-14 w-14 rounded-full bg-primary text-white shadow-lg shadow-primary/30 flex items-center justify-center active:scale-95 transition-transform"
            >
              <Plus size={26} />
            </button>
          </div>

          <div className="flex-1 flex">
            {TABS.slice(splitAt).map((tab) => (
              <TabLink key={tab.href} tab={tab} active={pathname.startsWith(tab.href)} />
            ))}
          </div>
        </div>
      </nav>

      <QuickAddSheet open={quickAddOpen} onClose={() => setQuickAddOpen(false)} />
    </>
  );
}

function TabLink({
  tab,
  active,
}: {
  tab: { href: string; label: string; icon: typeof Home };
  active: boolean;
}) {
  const Icon = tab.icon;
  return (
    <Link
      href={tab.href}
      className="flex-1 flex flex-col items-center justify-center gap-1 py-2.5 min-w-0"
    >
      <Icon
        size={22}
        strokeWidth={active ? 2.3 : 1.8}
        className={cn(active ? "text-primary" : "text-text-secondary")}
      />
      <span
        className={cn(
          "text-[11px] font-medium truncate",
          active ? "text-primary" : "text-text-secondary"
        )}
      >
        {tab.label}
      </span>
    </Link>
  );
}

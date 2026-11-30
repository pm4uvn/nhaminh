import Link from "next/link";
import { Users, ChevronRight } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { ShortcutTile } from "@/components/dashboard/ShortcutTile";

export function CommunityEntryCard({ variant = "card" }: { variant?: "card" | "tile" }) {
  if (variant === "tile") {
    return (
      <ShortcutTile
        href="/community"
        icon={Users}
        label="Cộng đồng xây nhà"
        tone="bg-primary-light text-primary-dark"
      />
    );
  }

  return (
    <Link href="/community">
      <Card className="p-4 flex items-center gap-3">
        <div className="h-11 w-11 rounded-2xl bg-primary-light text-primary-dark flex items-center justify-center shrink-0">
          <Users size={20} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-[15px] font-medium">Cộng đồng xây nhà</p>
          <p className="text-xs text-text-secondary">
            Xem nhà khác đang dùng app, cùng giai đoạn thi công để trao đổi
          </p>
        </div>
        <ChevronRight size={18} className="text-text-secondary shrink-0" />
      </Card>
    </Link>
  );
}

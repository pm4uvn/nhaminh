import Link from "next/link";
import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export function ShortcutTile({
  icon: Icon,
  label,
  tone,
  href,
  onClick,
}: {
  icon: LucideIcon;
  label: string;
  tone: string;
  href?: string;
  onClick?: () => void;
}) {
  const className = "w-20 shrink-0 flex flex-col items-center active:scale-95 transition-transform";
  const inner = (
    <>
      <div className={cn("h-12 w-12 rounded-2xl flex items-center justify-center", tone)}>
        <Icon size={20} />
      </div>
      <span className="text-[11px] font-medium text-text-secondary leading-tight text-center line-clamp-2 mt-1.5">
        {label}
      </span>
    </>
  );

  if (href) {
    return (
      <Link href={href} className={className}>
        {inner}
      </Link>
    );
  }
  return (
    <button type="button" onClick={onClick} className={className}>
      {inner}
    </button>
  );
}

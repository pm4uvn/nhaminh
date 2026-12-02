"use client";

import { Sheet } from "@/components/ui/Sheet";
import { AccountCard } from "@/components/auth/AccountCard";

export function AccountDetailSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Sheet open={open} onClose={onClose} title="Hồ sơ của tôi">
      <div className="pt-1">
        <AccountCard />
      </div>
    </Sheet>
  );
}

"use client";

import { Sheet } from "@/components/ui/Sheet";
import { GeminiKeyCard } from "./GeminiKeyCard";

export function AssistantSettingsSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Sheet open={open} onClose={onClose} title="Trợ lý AI">
      <div className="pt-1">
        <GeminiKeyCard />
      </div>
    </Sheet>
  );
}

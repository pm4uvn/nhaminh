"use client";

import { useState } from "react";
import { Bot } from "lucide-react";
import { AssistantSheet } from "./AssistantSheet";

export function AssistantEntryCard() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        aria-label="Hỏi trợ lý về nhà của bạn"
        className="h-10 w-10 rounded-full bg-primary-light text-primary-dark flex items-center justify-center shrink-0 active:scale-95 transition-transform"
      >
        <Bot size={18} />
      </button>

      <AssistantSheet open={open} onClose={() => setOpen(false)} />
    </>
  );
}

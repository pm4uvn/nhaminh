"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Banknote, Camera, AlertTriangle, ListTodo, Ruler, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { ExpenseFormSheet } from "@/components/expense/ExpenseFormSheet";
import { JournalFormSheet } from "@/components/journal/JournalFormSheet";
import { TaskFormSheet } from "@/components/tasks/TaskFormSheet";
import { useCollaborationStore } from "@/lib/collaboration-store";

type Action = "expense" | "photo" | "issue" | "task" | null;

export function QuickAddSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const [action, setAction] = useState<Action>(null);
  const activeAs = useCollaborationStore((s) => s.activeAs);
  // Thầu (collaborator) chỉ được tự ghi Nhật ký — ẩn "Chi tiền"/"Thêm việc"
  // (không có quyền ghi bảng expenses/tasks, chặn ở RLS), và chỉ hiện "Chụp
  // ảnh"/"Ghi sự cố" khi hạng mục 'journal' thực sự được chủ nhà bật.
  const isCollaborator = !!activeAs;
  const canJournal = !isCollaborator || activeAs.sections.includes("journal");

  const openAction = (a: Action) => {
    onClose();
    setAction(a);
  };

  if (typeof document === "undefined") return null;

  return (
    <>
      {createPortal(
        <AnimatePresence>
          {open && (
            <div className="fixed inset-0 z-50 flex items-end justify-center">
              <motion.div
                className="absolute inset-0 bg-black/40"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={onClose}
              />
              <motion.div
                initial={{ y: "100%" }}
                animate={{ y: 0 }}
                exit={{ y: "100%" }}
                transition={{ duration: 0.25, ease: [0.32, 0.72, 0, 1] }}
                className="relative z-10 w-full sm:max-w-md bg-surface rounded-t-3xl pb-[calc(env(safe-area-inset-bottom)+20px)] px-5 pt-4"
              >
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-[17px] font-semibold">Thêm mới</h2>
                  <button
                    onClick={onClose}
                    aria-label="Đóng"
                    className="h-9 w-9 rounded-full flex items-center justify-center bg-surface-2"
                  >
                    <X size={18} />
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {!isCollaborator && (
                    <QuickOption
                      icon={Banknote}
                      label="Chi tiền"
                      onClick={() => openAction("expense")}
                    />
                  )}
                  {canJournal && (
                    <QuickOption
                      icon={Camera}
                      label="Chụp ảnh"
                      onClick={() => openAction("photo")}
                    />
                  )}
                  {canJournal && (
                    <QuickOption
                      icon={AlertTriangle}
                      label="Ghi sự cố"
                      onClick={() => openAction("issue")}
                    />
                  )}
                  {!isCollaborator && (
                    <QuickOption
                      icon={ListTodo}
                      label="Thêm việc"
                      onClick={() => openAction("task")}
                    />
                  )}
                  {/* Công cụ chỉ đọc, không ghi dữ liệu → hiện cho cả thầu. */}
                  <QuickOption
                    icon={Ruler}
                    label="Đo nhanh bằng camera"
                    wide
                    onClick={() => {
                      onClose();
                      router.push("/tools/measure");
                    }}
                  />
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>,
        document.body
      )}

      <ExpenseFormSheet open={action === "expense"} onClose={() => setAction(null)} />
      <JournalFormSheet
        open={action === "photo" || action === "issue"}
        onClose={() => setAction(null)}
        defaultIssue={action === "issue"}
      />
      <TaskFormSheet open={action === "task"} onClose={() => setAction(null)} />
    </>
  );
}

function QuickOption({
  icon: Icon,
  label,
  onClick,
  wide,
}: {
  icon: typeof Banknote;
  label: string;
  onClick: () => void;
  /** Ô ngang chiếm trọn 1 hàng — dùng cho ô lẻ cuối lưới. */
  wide?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex items-center rounded-2xl bg-surface-2 border border-border active:scale-[0.97] transition-transform",
        wide ? "col-span-2 gap-3 px-4 py-3.5" : "flex-col gap-2.5 py-6"
      )}
    >
      <div className="h-12 w-12 rounded-full bg-primary-light text-primary-dark flex items-center justify-center">
        <Icon size={22} />
      </div>
      <span className="text-sm font-medium">{label}</span>
    </button>
  );
}

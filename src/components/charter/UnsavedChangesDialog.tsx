"use client";

import { ConfirmDialog } from "@/components/ui/ConfirmDialog";

export function UnsavedChangesDialog({
  open,
  onDiscard,
  onKeepEditing,
}: {
  open: boolean;
  onDiscard: () => void;
  onKeepEditing: () => void;
}) {
  return (
    <ConfirmDialog
      open={open}
      title="Rời mà không lưu?"
      description="Các thay đổi chưa lưu sẽ bị mất."
      confirmLabel="Rời khỏi đây"
      cancelLabel="Tiếp tục chỉnh sửa"
      danger
      onConfirm={onDiscard}
      onCancel={onKeepEditing}
    />
  );
}

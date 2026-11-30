"use client";

import { useEffect, useState } from "react";
import { Pencil, Share2, Trash2, Send, AtSign } from "lucide-react";
import { Sheet } from "@/components/ui/Sheet";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { FieldLabel, Input } from "@/components/ui/Field";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { PhotoPlaceholder } from "@/components/ui/PhotoPlaceholder";
import { PhotoLightbox } from "@/components/ui/PhotoLightbox";
import { formatDate } from "@/lib/format";
import { journalTypeMeta, ISSUE_STATUS_META } from "@/lib/meta";
import { useAppStore } from "@/lib/store";
import { useAuthStore } from "@/lib/auth-store";
import { useCollaborationStore } from "@/lib/collaboration-store";
import { listCollaborators } from "@/lib/collaboration";
import { createNotification } from "@/lib/notifications";
import { IssueStatus, JournalEntry } from "@/lib/types";
import { notify } from "@/lib/toast";
import { cn } from "@/lib/utils";

interface TaggablePerson {
  userId: string;
  label: string;
}

const STATUS_ORDER: IssueStatus[] = ["new", "in_progress", "resolved"];

function formatCommentTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function JournalDetailSheet({
  entry,
  onClose,
  onEdit,
}: {
  entry: JournalEntry | null;
  onClose: () => void;
  /** Chuyển sang chế độ sửa — sheet này không tự chứa form, chỉ báo cho
   * trang cha biết để mở JournalFormSheet với entry này. */
  onEdit: (entry: JournalEntry) => void;
}) {
  const stages = useAppStore((s) => s.stages);
  const setIssueStatus = useAppStore((s) => s.setIssueStatus);
  const deleteJournalEntry = useAppStore((s) => s.deleteJournalEntry);
  const addJournalComment = useAppStore((s) => s.addJournalComment);
  const deleteJournalComment = useAppStore((s) => s.deleteJournalComment);
  const authUser = useAuthStore((s) => s.user);
  const homeProfileId = useAppStore((s) => s.homeProfile?.id);
  const activeAs = useCollaborationStore((s) => s.activeAs);
  const homeId = activeAs?.homeId ?? homeProfileId;
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [taggable, setTaggable] = useState<TaggablePerson[]>([]);

  // Danh sách người có thể @nhắc tới — chủ nhà nhắc thầu, hoặc thầu nhắc lại
  // chủ nhà. Chỉ gồm người ĐÃ được thêm vào dự án (home_collaborators), đúng
  // yêu cầu "có dùng app và được add vào trong dự án".
  useEffect(() => {
    if (!entry || !homeId) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- đồng bộ theo entry/homeId đổi, không phải state nội bộ
      setTaggable([]);
      return;
    }
    if (activeAs) {
      setTaggable([{ userId: activeAs.ownerUserId, label: "Chủ nhà" }]);
      return;
    }
    let cancelled = false;
    listCollaborators(homeId).then((list) => {
      if (cancelled) return;
      setTaggable(list.map((c) => ({ userId: c.collaboratorUserId, label: c.contactName || "Thầu" })));
    });
    return () => {
      cancelled = true;
    };
  }, [entry, homeId, activeAs]);

  if (!entry) return null;
  const typeMeta = journalTypeMeta(entry.type);
  const Icon = typeMeta.icon;

  // Gợi ý @nhắc — chỉ xét đoạn "@..." cuối cùng trong ô bình luận (chưa gặp
  // khoảng trắng), đủ dùng cho 1 ô nhập 1 dòng.
  const mentionMatch = commentText.match(/@([^\s@]*)$/);
  const mentionQuery = mentionMatch ? mentionMatch[1].toLowerCase() : null;
  const mentionSuggestions =
    mentionQuery === null
      ? []
      : taggable.filter((p) => p.label.toLowerCase().includes(mentionQuery));

  const applyMention = (person: TaggablePerson) => {
    setCommentText(commentText.replace(/@([^\s@]*)$/, `@${person.label} `));
  };

  const handleShare = async () => {
    const shareData: ShareData = {
      title: "Nhật ký ngôi nhà",
      text: entry.caption,
    };
    try {
      if (entry.photoUrl) {
        try {
          const res = await fetch(entry.photoUrl);
          const blob = await res.blob();
          const file = new File([blob], "nhat-ky.jpg", { type: blob.type || "image/jpeg" });
          if ("canShare" in navigator && navigator.canShare({ files: [file] })) {
            await navigator.share({ ...shareData, files: [file] });
            return;
          }
        } catch {
          // không lấy/chia sẻ được file ảnh (CORS, offline...) — rơi xuống chia sẻ chữ bên dưới
        }
      }
      if (navigator.share) {
        await navigator.share(shareData);
        return;
      }
      await navigator.clipboard.writeText(entry.caption);
      notify.success("Đã sao chép nội dung nhật ký");
    } catch {
      // người dùng hủy hộp thoại chia sẻ — không coi là lỗi
    }
  };

  const handleAddComment = () => {
    const text = commentText.trim();
    if (!text) return;
    const fromName = authUser?.name ?? authUser?.email ?? "Bạn";
    addJournalComment(entry.id, fromName, text, authUser?.id);
    setCommentText("");

    // Ai được @nhắc trong bình luận này thì nhận 1 thông báo — khớp theo
    // đúng tên hiển thị trong danh sách taggable (xem applyMention).
    if (homeId) {
      taggable
        .filter((p) => p.userId !== authUser?.id && text.includes(`@${p.label}`))
        .forEach((p) => {
          createNotification(p.userId, homeId, fromName, `${fromName} đã nhắc đến bạn: "${text}"`, entry.id);
        });
    }
  };

  return (
    <Sheet open={!!entry} onClose={onClose} title="Chi tiết nhật ký">
      <div className="pt-1 space-y-5">
        <div className="flex gap-2">
          <Button variant="outline" size="sm" className="flex-1" onClick={() => onEdit(entry)}>
            <Pencil size={14} /> Sửa
          </Button>
          <Button variant="outline" size="sm" className="flex-1" onClick={handleShare}>
            <Share2 size={14} /> Chia sẻ
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="flex-1 text-danger border-danger/30 hover:bg-danger/10"
            onClick={() => setConfirmDelete(true)}
          >
            <Trash2 size={14} /> Xóa
          </Button>
        </div>

        <div className="h-48 rounded-2xl overflow-hidden">
          <PhotoPlaceholder
            seed={entry.photoSeed}
            src={entry.photoUrl}
            className="h-full w-full"
            iconSize={32}
            onExpand={entry.photoUrl ? () => setLightboxOpen(true) : undefined}
          />
        </div>

        <PhotoLightbox
          src={entry.photoUrl}
          open={lightboxOpen}
          onClose={() => setLightboxOpen(false)}
        />

        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="text-sm text-text-secondary">{formatDate(entry.date)}</span>
            {entry.area && (
              <>
                <span className="text-text-secondary">·</span>
                <span className="text-sm text-text-secondary">{entry.area}</span>
              </>
            )}
          </div>
          <p className="text-[16px] font-medium leading-snug mb-2">{entry.caption}</p>
          <div className="flex flex-wrap gap-2">
            <Badge tone="neutral">
              <Icon size={12} /> {typeMeta.label}
            </Badge>
            {entry.checklistItemId &&
              (() => {
                const stage = stages.find((s) => s.id === entry.stageId);
                const item = stage?.checklist.find((c) => c.id === entry.checklistItemId);
                return item ? <Badge tone="primary">{item.title}</Badge> : null;
              })()}
          </div>
        </div>

        {entry.isIssue && entry.issueStatus && (
          <div>
            <FieldLabel>Trạng thái xử lý</FieldLabel>
            <div className="flex gap-2 mb-4">
              {STATUS_ORDER.map((status) => {
                const meta = ISSUE_STATUS_META[status];
                const active = entry.issueStatus === status;
                return (
                  <button
                    key={status}
                    onClick={() => {
                      if (active) return;
                      setIssueStatus(entry.id, status);
                      notify.success("Đã cập nhật trạng thái sự cố");
                    }}
                    className={cn(
                      "flex-1 rounded-xl border px-2 py-2 text-xs font-medium transition-colors",
                      active
                        ? "border-primary bg-primary-light text-primary-dark"
                        : "border-border bg-surface-2 text-text-secondary"
                    )}
                  >
                    {meta.label}
                  </button>
                );
              })}
            </div>

            {entry.issueHistory && entry.issueHistory.length > 0 && (
              <div>
                <FieldLabel optional>Lịch sử xử lý</FieldLabel>
                <div className="space-y-3">
                  {entry.issueHistory.map((h, i) => (
                    <div key={i} className="flex gap-3">
                      <div className="h-2 w-2 rounded-full bg-primary mt-1.5 shrink-0" />
                      <div className="min-w-0">
                        <p className="text-sm font-medium">
                          {ISSUE_STATUS_META[h.status].label}{" "}
                          <span className="text-text-secondary font-normal">
                            · {formatDate(h.date)}
                          </span>
                        </p>
                        {h.note && (
                          <p className="text-sm text-text-secondary mt-0.5">{h.note}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        <div>
          <FieldLabel optional>Bình luận</FieldLabel>
          {entry.comments && entry.comments.length > 0 && (
            <div className="space-y-3 mb-3">
              {entry.comments.map((c, i) => (
                <div key={i} className="flex gap-2 group">
                  <div className="flex-1 min-w-0 rounded-xl bg-surface-2 px-3 py-2">
                    <div className="flex items-center gap-1.5 mb-0.5">
                      <span className="text-xs font-semibold">{c.authorName}</span>
                      <span className="text-xs text-text-secondary">· {formatCommentTime(c.date)}</span>
                    </div>
                    <p className="text-sm break-words">{c.text}</p>
                  </div>
                  {/* Chỉ chính người viết mới xóa được bình luận của mình —
                      bình luận cũ (từ trước khi có authorId) không ai xóa
                      được qua nút này, tránh đoán nhầm là của mình. */}
                  {authUser?.id && c.authorId === authUser.id && (
                    <button
                      onClick={() => deleteJournalComment(entry.id, i)}
                      aria-label="Xóa bình luận"
                      className="shrink-0 h-7 w-7 rounded-full flex items-center justify-center text-text-secondary opacity-0 group-hover:opacity-100 hover:bg-surface-2 transition-opacity"
                    >
                      <Trash2 size={13} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
          <div className="relative">
            <div className="flex gap-2">
              <Input
                placeholder="Viết bình luận... gõ @ để nhắc ai đó"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && !mentionSuggestions.length && handleAddComment()}
              />
              <Button variant="outline" size="icon" onClick={handleAddComment} disabled={!commentText.trim()}>
                <Send size={16} />
              </Button>
            </div>
            {mentionSuggestions.length > 0 && (
              <div className="absolute left-0 right-12 bottom-full mb-1 bg-surface border border-border rounded-xl shadow-lg overflow-hidden z-10">
                {mentionSuggestions.map((p) => (
                  <button
                    key={p.userId}
                    type="button"
                    onClick={() => applyMention(p)}
                    className="w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-surface-2 text-left"
                  >
                    <AtSign size={14} className="text-text-secondary shrink-0" />
                    {p.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        title="Xóa nhật ký này?"
        description="Không thể hoàn tác — ảnh và bình luận đính kèm cũng sẽ bị xóa."
        confirmLabel="Xóa"
        onCancel={() => setConfirmDelete(false)}
        onConfirm={() => {
          deleteJournalEntry(entry.id);
          setConfirmDelete(false);
          onClose();
          notify.success("Đã xóa nhật ký");
        }}
      />
    </Sheet>
  );
}

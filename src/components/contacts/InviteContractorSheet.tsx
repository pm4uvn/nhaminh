"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Copy, Share2 } from "lucide-react";
import { Sheet } from "@/components/ui/Sheet";
import { Button } from "@/components/ui/Button";
import { FieldLabel } from "@/components/ui/Field";
import { useAuthStore } from "@/lib/auth-store";
import { useAppStore } from "@/lib/store";
import { createContractorInvite, DEFAULT_SECTIONS, SECTION_DEFS } from "@/lib/collaboration";
import { floorRoomLabel } from "@/lib/room-plan";
import { Contact } from "@/lib/types";
import { notify } from "@/lib/toast";
import { cn } from "@/lib/utils";

/**
 * Chủ nhà tạo lời mời cho 1 Contact (thầu/NCC) — thầu quét mã QR (hoặc mở
 * link) để tự liên kết tài khoản Google của họ với nhà này, được xem tiến độ
 * và tự thêm Nhật ký/Bằng chứng. Xem thêm lib/collaboration.ts.
 *
 * Bước 1: chủ nhà chọn phạm vi (không bắt buộc) — giới hạn thầu chỉ thấy
 * đúng giai đoạn/phòng được giao (vd "thợ điện nước" chỉ thấy Hoàn Thiện,
 * "thợ sơn" chỉ thấy vài phòng cụ thể). Không chọn gì = xem/ghi được hết,
 * phù hợp cho thầu chính.
 * Bước 2: sau khi bấm "Tạo mã mời", hiện mã QR theo đúng phạm vi đã chọn.
 */
export function InviteContractorSheet({
  contact,
  onClose,
}: {
  contact: Contact | null;
  onClose: () => void;
}) {
  const user = useAuthStore((s) => s.user);
  const homeId = useAppStore((s) => s.homeProfile?.id);
  const stages = useAppStore((s) => s.stages);
  const rooms = useAppStore((s) => s.rooms);
  const floors = useAppStore((s) => s.floors);

  const [sections, setSections] = useState<string[]>(DEFAULT_SECTIONS);
  const [stageIds, setStageIds] = useState<string[]>([]);
  const [roomIds, setRoomIds] = useState<string[]>([]);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [url, setUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (contact) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reset trạng thái mỗi lần mở sheet cho contact khác
      setSections(DEFAULT_SECTIONS);
      setStageIds([]);
      setRoomIds([]);
      setQrDataUrl(null);
      setUrl(null);
      setError(null);
      setLoading(false);
    }
  }, [contact]);

  if (!contact) return null;

  const toggle = (list: string[], set: (v: string[]) => void, id: string) => {
    set(list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
  };

  const handleCreate = async () => {
    if (!user || !homeId) return;
    setLoading(true);
    setError(null);
    const result = await createContractorInvite(
      user.id,
      homeId,
      { id: contact.id, name: contact.name },
      { stageIds, roomIds, sections }
    );
    if (!result.ok) {
      setError(result.message);
      setLoading(false);
      return;
    }
    const inviteUrl = `${window.location.origin}/join/${result.token}`;
    const qr = await QRCode.toDataURL(inviteUrl, { width: 320, margin: 1 });
    setUrl(inviteUrl);
    setQrDataUrl(qr);
    setLoading(false);
  };

  return (
    <Sheet open={!!contact} onClose={onClose} title={`Mời ${contact.name} tham gia`}>
      <div className="pt-1 space-y-5">
        {!url && !loading && (
          <>
            <p className="text-sm text-text-secondary leading-relaxed">
              {contact.name} quét mã này bằng camera điện thoại, đăng nhập Google rồi sẽ tự xem
              được đúng những mục bạn chọn bên dưới. Dù chọn mục nào, {contact.name} chỉ TỰ THÊM
              được Nhật ký và Bằng chứng — các mục khác chỉ xem, không sửa được.
            </p>

            <div>
              <FieldLabel>{contact.name} được xem</FieldLabel>
              <div className="flex flex-wrap gap-2">
                {SECTION_DEFS.map((s) => (
                  <button
                    key={s.key}
                    type="button"
                    onClick={() => toggle(sections, setSections, s.key)}
                    title={s.description}
                    className={cn(
                      "text-xs font-medium px-3 py-1.5 rounded-full",
                      sections.includes(s.key)
                        ? "bg-primary text-white"
                        : "bg-surface-2 text-text-secondary"
                    )}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
              {sections.length === 0 && (
                <p className="text-xs text-danger mt-1.5">
                  Chưa chọn mục nào — {contact.name} sẽ không xem được gì.
                </p>
              )}
            </div>

            {stages.length > 0 && (sections.includes("progress") || sections.includes("journal")) && (
              <div>
                <FieldLabel optional>
                  Giới hạn theo giai đoạn — không chọn gì để xem/ghi được tất cả
                </FieldLabel>
                <div className="flex flex-wrap gap-2">
                  {stages.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => toggle(stageIds, setStageIds, s.id)}
                      className={cn(
                        "text-xs font-medium px-3 py-1.5 rounded-full",
                        stageIds.includes(s.id)
                          ? "bg-primary text-white"
                          : "bg-surface-2 text-text-secondary"
                      )}
                    >
                      {s.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {rooms.length > 0 && (sections.includes("evidence") || sections.includes("journal")) && (
              <div>
                <FieldLabel optional>
                  Giới hạn theo phòng (áp dụng cho Bằng chứng) — không chọn gì để xem/ghi được tất
                  cả
                </FieldLabel>
                <div className="flex flex-wrap gap-2">
                  {rooms.map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => toggle(roomIds, setRoomIds, r.id)}
                      className={cn(
                        "text-xs font-medium px-3 py-1.5 rounded-full",
                        roomIds.includes(r.id)
                          ? "bg-primary text-white"
                          : "bg-surface-2 text-text-secondary"
                      )}
                    >
                      {floorRoomLabel(r, floors)}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {error && <p className="text-sm text-danger">{error}</p>}

            <Button className="w-full" size="lg" onClick={handleCreate}>
              Tạo mã mời
            </Button>
          </>
        )}

        {loading && (
          <div className="flex items-center justify-center">
            <div className="h-64 w-64 rounded-2xl bg-surface-2 animate-pulse flex items-center justify-center text-text-secondary text-sm">
              Đang tạo mã...
            </div>
          </div>
        )}

        {qrDataUrl && (
          <>
            <div className="flex items-center justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={qrDataUrl}
                alt="Mã QR mời tham gia"
                className="h-64 w-64 rounded-2xl border border-border"
              />
            </div>
            {(stageIds.length > 0 || roomIds.length > 0) && (
              <p className="text-xs text-text-secondary text-center">
                Đã giới hạn phạm vi theo lựa chọn ở trên.
              </p>
            )}
          </>
        )}

        {url && (
          <div className="space-y-2">
            <Button
              variant="outline"
              className="w-full"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(url);
                  notify.success("Đã sao chép link mời");
                } catch {
                  notify.error("Không sao chép được link");
                }
              }}
            >
              <Copy size={16} /> Sao chép link mời
            </Button>
            {typeof navigator !== "undefined" && "share" in navigator && (
              <Button
                className="w-full"
                onClick={async () => {
                  try {
                    await navigator.share({
                      title: `Lời mời tham gia ${contact.name}`,
                      text: `${contact.name} ơi, bấm link này để xem tiến độ và cập nhật nhật ký công trình nhé.`,
                      url,
                    });
                  } catch {
                    // người dùng hủy chia sẻ
                  }
                }}
              >
                <Share2 size={16} /> Gửi link cho {contact.name}
              </Button>
            )}
          </div>
        )}
      </div>
    </Sheet>
  );
}

import { getSupabaseClient } from "./supabase-client";

export interface AppNotification {
  id: number;
  fromName: string;
  message: string;
  journalId?: string;
  read: boolean;
  createdAt: string;
}

/** Tạo 1 thông báo cho `toUserId` — dùng khi @nhắc ai đó trong bình luận. */
export async function createNotification(
  toUserId: string,
  homeId: string,
  fromName: string,
  message: string,
  journalId?: string
): Promise<boolean> {
  const supabase = getSupabaseClient();
  if (!supabase) return false;
  const { error } = await supabase.from("notifications").insert({
    user_id: toUserId,
    home_id: homeId,
    from_name: fromName,
    message,
    journal_id: journalId ?? null,
  });
  return !error;
}

/** Danh sách thông báo của tài khoản đang đăng nhập, mới nhất trước. */
export async function listNotifications(userId: string): Promise<AppNotification[]> {
  const supabase = getSupabaseClient();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("notifications")
    .select("id, from_name, message, journal_id, read, created_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(50);
  if (error || !data) return [];
  return data.map((r) => ({
    id: r.id,
    fromName: r.from_name,
    message: r.message,
    journalId: r.journal_id ?? undefined,
    read: r.read,
    createdAt: r.created_at,
  }));
}

/** Đánh dấu đã đọc toàn bộ — gọi khi người dùng mở danh sách thông báo. */
export async function markAllNotificationsRead(userId: string): Promise<void> {
  const supabase = getSupabaseClient();
  if (!supabase) return;
  await supabase.from("notifications").update({ read: true }).eq("user_id", userId).eq("read", false);
}

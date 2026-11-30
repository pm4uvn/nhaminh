import { getSupabaseClient } from "./supabase-client";
import { ProjectType } from "./types";

export interface HomeSummary {
  id: string;
  name: string;
  type: ProjectType;
  createdAt: string;
}

/** Danh sách các nhà của tài khoản hiện tại — dùng cho trang "Tài khoản của tôi" (quản lý nhiều nhà). */
export async function listMyHomes(userId: string): Promise<HomeSummary[]> {
  const supabase = getSupabaseClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("homes")
    .select("id, name, type, created_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error || !data) return [];
  return data.map((r) => ({
    id: r.id as string,
    name: r.name as string,
    type: r.type as ProjectType,
    createdAt: r.created_at as string,
  }));
}

/** Đổi tên 1 nhà — dùng được cả khi nhà đó KHÔNG phải nhà đang mở (sửa thẳng trên Supabase). */
export async function renameHome(homeId: string, name: string): Promise<boolean> {
  const supabase = getSupabaseClient();
  if (!supabase) return false;
  const { error } = await supabase.from("homes").update({ name }).eq("id", homeId);
  return !error;
}

/** Xóa hẳn 1 nhà — mọi bảng con (chi phí, nhật ký, tiến độ...) tự xóa theo nhờ "on delete cascade" của home_id. */
export async function deleteHome(homeId: string): Promise<boolean> {
  const supabase = getSupabaseClient();
  if (!supabase) return false;
  const { error } = await supabase.from("homes").delete().eq("id", homeId);
  return !error;
}

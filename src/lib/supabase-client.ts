import { createClient, SupabaseClient } from "@supabase/supabase-js";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

let client: SupabaseClient | null | undefined;

/**
 * Trả về null nếu chưa cấu hình Supabase (chưa điền .env.local) — các màn
 * hình dùng tính năng "Cộng đồng xây nhà" cần tự xử lý trường hợp null này, hiển
 * thị hướng dẫn cấu hình thay vì gọi API.
 */
export function getSupabaseClient(): SupabaseClient | null {
  if (client !== undefined) return client;
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    client = null;
    return client;
  }
  client = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  return client;
}

export function isSupabaseConfigured(): boolean {
  return !!SUPABASE_URL && !!SUPABASE_ANON_KEY;
}

/**
 * Đăng nhập ẩn danh nếu chưa có phiên — mỗi thiết bị có 1 user_id ổn định,
 * không cần email/mật khẩu. Cần bật "Anonymous Sign-Ins" trong Supabase
 * Authentication settings trước.
 */
export async function ensureAnonymousSession(): Promise<string | null> {
  const supabase = getSupabaseClient();
  if (!supabase) return null;

  const { data: existing } = await supabase.auth.getSession();
  if (existing.session?.user?.id) return existing.session.user.id;

  const { data, error } = await supabase.auth.signInAnonymously();
  if (error || !data.session?.user?.id) {
    return null;
  }
  return data.session.user.id;
}

export interface AuthUser {
  id: string;
  email?: string;
  name?: string;
  avatarUrl?: string;
}

/** Trả về null nếu chưa đăng nhập hoặc chỉ đang ở phiên ẩn danh (cộng đồng). */
export function mapSupabaseUser(user: {
  id: string;
  email?: string;
  is_anonymous?: boolean;
  user_metadata?: Record<string, unknown>;
} | null | undefined): AuthUser | null {
  if (!user || user.is_anonymous) return null;
  const meta = user.user_metadata ?? {};
  return {
    id: user.id,
    email: user.email,
    name: typeof meta.full_name === "string" ? meta.full_name : typeof meta.name === "string" ? meta.name : undefined,
    avatarUrl: typeof meta.avatar_url === "string" ? meta.avatar_url : undefined,
  };
}

/** Mở màn hình đăng nhập Google của Supabase, quay lại `redirectTo` sau khi xong. */
export async function signInWithGoogle(redirectTo: string): Promise<string | null> {
  const supabase = getSupabaseClient();
  if (!supabase) return "Chưa cấu hình Supabase — xem hướng dẫn trong .env.example";
  const { error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo },
  });
  return error?.message ?? null;
}

export async function signOutUser(): Promise<void> {
  const supabase = getSupabaseClient();
  if (!supabase) return;
  await supabase.auth.signOut();
}

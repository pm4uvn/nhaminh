import { create } from "zustand";
import { AuthUser, getSupabaseClient, mapSupabaseUser } from "./supabase-client";

interface AuthState {
  user: AuthUser | null;
  ready: boolean;
  init: () => void;
}

let started = false;

/** Theo dõi phiên đăng nhập Google (Supabase Auth) — không lưu vào localStorage, tự lấy lại từ session của Supabase mỗi lần tải trang. */
export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  ready: false,
  init: () => {
    if (started) return;
    started = true;

    const supabase = getSupabaseClient();
    if (!supabase) {
      set({ ready: true });
      return;
    }

    supabase.auth.getSession().then(({ data }) => {
      set({ user: mapSupabaseUser(data.session?.user), ready: true });
    });

    supabase.auth.onAuthStateChange((_event, session) => {
      set({ user: mapSupabaseUser(session?.user), ready: true });
    });
  },
}));

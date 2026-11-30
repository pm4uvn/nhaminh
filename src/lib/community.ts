import { getSupabaseClient } from "./supabase-client";

export interface SharedHome {
  id: string;
  user_id: string;
  display_name: string;
  lat: number;
  lng: number;
  stage_order: number;
  stage_label: string;
  project_type: string;
  contact_note: string | null;
  region: string | null;
  updated_at: string;
}

export async function fetchSharedHomes(): Promise<SharedHome[]> {
  const supabase = getSupabaseClient();
  if (!supabase) return [];
  const { data, error } = await supabase.from("shared_homes").select("*");
  if (error) {
    console.error("fetchSharedHomes error:", error.message, error.details, error.hint);
    return [];
  }
  return data ?? [];
}

export interface UpsertSharedHomeInput {
  userId: string;
  displayName: string;
  lat: number;
  lng: number;
  stageOrder: number;
  stageLabel: string;
  projectType: string;
  contactNote?: string;
  region?: string;
}

export async function upsertSharedHome(input: UpsertSharedHomeInput): Promise<{ ok: boolean }> {
  const supabase = getSupabaseClient();
  if (!supabase) return { ok: false };
  const { error } = await supabase.from("shared_homes").upsert(
    {
      user_id: input.userId,
      display_name: input.displayName,
      lat: input.lat,
      lng: input.lng,
      stage_order: input.stageOrder,
      stage_label: input.stageLabel,
      project_type: input.projectType,
      contact_note: input.contactNote || null,
      region: input.region || null,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id" }
  );
  if (error) {
    console.error("upsertSharedHome error:", error.message, error.details, error.hint);
    return { ok: false };
  }
  return { ok: true };
}

export async function deleteSharedHome(userId: string): Promise<{ ok: boolean }> {
  const supabase = getSupabaseClient();
  if (!supabase) return { ok: false };
  const { error } = await supabase.from("shared_homes").delete().eq("user_id", userId);
  if (error) {
    console.error("deleteSharedHome error:", error.message, error.details, error.hint);
    return { ok: false };
  }
  return { ok: true };
}

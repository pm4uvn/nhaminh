import { getSupabaseClient } from "./supabase-client";
import type {
  WbsChecklistTemplateItem,
  WbsDependencyTemplate,
  WbsPhaseTemplate,
  WbsTaskTemplate,
  WbsTemplateBundle,
  WbsWorkPackageTemplate,
} from "./wbs-engine";

/**
 * Đọc master WBS template (dữ liệu dùng chung, chỉ đọc) từ Supabase — giống
 * cách các file src/lib/*-prices.ts đọc bảng giá vật liệu công khai: KHÔNG
 * nằm trong AppState/cloud-sync (dữ liệu không thuộc riêng 1 nhà nào). Xem
 * supabase/wbs_schema.sql + supabase/wbs_seed.sql.
 */
export async function getLatestWbsTemplateVersionId(): Promise<string | null> {
  const supabase = getSupabaseClient();
  if (!supabase) return null;
  const { data, error } = await supabase
    .from("wbs_template_versions")
    .select("id")
    .order("published_at", { ascending: false, nullsFirst: false })
    .limit(1)
    .maybeSingle();
  if (error || !data) return null;
  return data.id as string;
}

export async function loadWbsTemplateBundle(
  templateVersionId: string
): Promise<WbsTemplateBundle | null> {
  const supabase = getSupabaseClient();
  if (!supabase) return null;

  const [versionRes, phasesRes, workPackagesRes, taskTemplatesRes, dependenciesRes] =
    await Promise.all([
      supabase
        .from("wbs_template_versions")
        .select("version, status, notes")
        .eq("id", templateVersionId)
        .maybeSingle(),
      supabase
        .from("wbs_phases")
        .select("code, name_vi, name_en, sort_order")
        .eq("template_version_id", templateVersionId)
        .order("sort_order"),
      supabase
        .from("wbs_work_packages")
        .select("code, phase_code, name_vi, sort_order")
        .eq("template_version_id", templateVersionId)
        .order("sort_order"),
      supabase
        .from("wbs_task_templates")
        .select(
          "id, code, work_package_code, name_vi, repeat_scope, sort_order, is_optional, requires_all, room_types, zone_types, unit, default_duration_days, requires_inspection, material_categories"
        )
        .eq("template_version_id", templateVersionId)
        .order("sort_order"),
      supabase
        .from("wbs_dependency_templates")
        .select("predecessor_code, successor_code, type, location_mapping, lag_days")
        .eq("template_version_id", templateVersionId),
    ]);

  if (
    versionRes.error ||
    !versionRes.data ||
    phasesRes.error ||
    workPackagesRes.error ||
    taskTemplatesRes.error ||
    dependenciesRes.error
  ) {
    return null;
  }

  const taskTemplateRows = taskTemplatesRes.data ?? [];
  const taskTemplateIds = taskTemplateRows.map((t) => t.id as string);
  const checklistByTaskTemplateId = new Map<string, WbsChecklistTemplateItem[]>();
  if (taskTemplateIds.length > 0) {
    const { data: checklistRows } = await supabase
      .from("wbs_checklist_templates")
      .select("task_template_id, name_vi, required, sort_order")
      .in("task_template_id", taskTemplateIds)
      .order("sort_order");
    for (const row of checklistRows ?? []) {
      const list = checklistByTaskTemplateId.get(row.task_template_id as string) ?? [];
      list.push({ name_vi: row.name_vi as string, required: row.required as boolean });
      checklistByTaskTemplateId.set(row.task_template_id as string, list);
    }
  }

  const phases: WbsPhaseTemplate[] = (phasesRes.data ?? []).map((p) => ({
    code: p.code,
    name_vi: p.name_vi,
    name_en: p.name_en ?? undefined,
    sort_order: p.sort_order,
  }));

  const workPackages: WbsWorkPackageTemplate[] = (workPackagesRes.data ?? []).map((wp) => ({
    code: wp.code,
    phase_code: wp.phase_code,
    name_vi: wp.name_vi,
    sort_order: wp.sort_order,
  }));

  const tasks: WbsTaskTemplate[] = taskTemplateRows.map((t) => ({
    code: t.code as string,
    work_package_code: t.work_package_code as string,
    name_vi: t.name_vi as string,
    repeat_scope: t.repeat_scope as WbsTaskTemplate["repeat_scope"],
    sort_order: t.sort_order as number,
    is_optional: t.is_optional as boolean,
    requires_all: (t.requires_all as string[]) ?? [],
    room_types: (t.room_types as string[]) ?? [],
    zone_types: (t.zone_types as string[]) ?? [],
    unit: (t.unit as string | null) ?? null,
    default_duration_days: (t.default_duration_days as number | null) ?? null,
    requires_inspection: t.requires_inspection as boolean,
    checklist: checklistByTaskTemplateId.get(t.id as string) ?? [],
    material_categories: (t.material_categories as string[]) ?? [],
  }));

  const dependencies: WbsDependencyTemplate[] = (dependenciesRes.data ?? []).map((d) => ({
    predecessor_code: d.predecessor_code,
    successor_code: d.successor_code,
    type: d.type,
    location_mapping: d.location_mapping ?? undefined,
    lag_days: d.lag_days ?? null,
  }));

  return {
    template_version: versionRes.data.version,
    status: versionRes.data.status,
    notes: versionRes.data.notes ?? undefined,
    phases,
    work_packages: workPackages,
    tasks,
    dependencies,
  };
}

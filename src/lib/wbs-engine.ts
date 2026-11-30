/**
 * Engine sinh kế hoạch thi công (WBS) — HÀM THUẦN, không import Supabase hay
 * Zustand, để test được bằng Vitest mà không cần mock gì. Nhận master
 * template (đọc từ wbs-template.json / bảng wbs_task_templates) + cấu hình
 * dự án (building_type, phase đã chọn, flags, tầng/phòng/khu vực) + các task
 * đã có + các task đã bị người dùng xoá (exclusions), trả về danh sách task
 * CẦN TẠO MỚI. Không bao giờ trả về task đã tồn tại để sửa đổi — caller (store)
 * chỉ insert phần "toCreate", giữ nguyên mọi task đã có (idempotent, không đè
 * tiến độ/trạng thái người dùng đã nhập — AC04).
 */

export type WbsRepeatScope = "project" | "floor" | "zone" | "room";

export interface WbsPhaseTemplate {
  code: string;
  name_vi: string;
  name_en?: string;
  sort_order: number;
}

export interface WbsWorkPackageTemplate {
  code: string;
  phase_code: string;
  name_vi: string;
  sort_order: number;
}

export interface WbsChecklistTemplateItem {
  name_vi: string;
  required: boolean;
}

export interface WbsTaskTemplate {
  code: string;
  work_package_code: string;
  name_vi: string;
  repeat_scope: WbsRepeatScope;
  sort_order: number;
  is_optional: boolean;
  requires_all: string[];
  room_types: string[];
  zone_types: string[];
  unit: string | null;
  default_duration_days: number | null;
  requires_inspection: boolean;
  checklist: WbsChecklistTemplateItem[];
  material_categories: string[];
}

export interface WbsDependencyTemplate {
  predecessor_code: string;
  successor_code: string;
  type: string;
  location_mapping?: string;
  lag_days: number | null;
}

export interface WbsTemplateBundle {
  template_version: string;
  status: string;
  notes?: string;
  phases: WbsPhaseTemplate[];
  work_packages: WbsWorkPackageTemplate[];
  tasks: WbsTaskTemplate[];
  dependencies: WbsDependencyTemplate[];
}

export interface WbsGenerationRoomInput {
  key: string;
  type: string;
  name?: string;
}

export interface WbsGenerationFloorInput {
  key: string;
  name?: string;
  rooms: WbsGenerationRoomInput[];
}

export interface WbsGenerationZoneInput {
  key: string;
  type: string;
  name?: string;
}

export interface WbsGenerationConfig {
  buildingType: string;
  selectedPhases: string[];
  flags: string[];
  /** Flag chưa xác nhận được (vd móng/mái chưa rõ loại) — xem generateWbsTasks. */
  pendingFlags?: string[];
  floors: WbsGenerationFloorInput[];
  zones: WbsGenerationZoneInput[];
}

/** Khoá sinh task idempotent — xem types.ts WbsTask.sourceLocationKey. */
export function locationKeyFor(
  scope: WbsRepeatScope,
  opts: { floorKey?: string; roomKey?: string; zoneKey?: string } = {}
): string {
  switch (scope) {
    case "project":
      return "project";
    case "floor":
      return `floor:${opts.floorKey}`;
    case "zone":
      return `zone:${opts.zoneKey}`;
    case "room":
      return `room:${opts.roomKey}@${opts.floorKey}`;
  }
}

export interface GeneratedWbsLocation {
  /** Loại node trong cây vị trí (floor/zone/room) — KHÁC với `subType`. */
  kind: "floor" | "zone" | "room";
  /** Loại cụ thể dùng để khớp room_types/zone_types, vd "bathroom", "roof". Floor không có. */
  subType?: string;
  key: string;
  name: string;
  parentFloorKey?: string;
  locationKey: string;
}

export interface GeneratedWbsTask {
  templateCode: string;
  sourceLocationKey: string;
  phaseCode: string;
  workPackageCode: string;
  name: string;
  unit: string | null;
  inspectionRequired: boolean;
  checklist: WbsChecklistTemplateItem[];
  materialCategories: string[];
}

export interface ExistingWbsTaskRef {
  templateCode: string | null | undefined;
  sourceLocationKey: string;
}

export interface WbsExclusionRef {
  templateCode: string;
  sourceLocationKey: string;
}

export interface GeneratedWbsTaskPending {
  templateCode: string;
  sourceLocationKey: string;
  phaseCode: string;
  workPackageCode: string;
  name: string;
  /** Các flag chưa xác nhận đang chặn task này — hiển thị để người dùng biết cần xác nhận gì. */
  pendingFlags: string[];
}

export interface WbsGenerationResult {
  locations: GeneratedWbsLocation[];
  tasksToCreate: GeneratedWbsTask[];
  /** Task KHÔNG bị loại (đủ flag đã xác nhận) nhưng còn thiếu ít nhất 1 flag "chưa xác
   * định" — không sinh, nhưng cũng không âm thầm bỏ qua, chờ người dùng xác nhận kỹ thuật. */
  tasksPendingConfirmation: GeneratedWbsTaskPending[];
  warnings: string[];
}

function buildLocations(config: WbsGenerationConfig): GeneratedWbsLocation[] {
  const locations: GeneratedWbsLocation[] = [];
  for (const floor of config.floors) {
    locations.push({
      kind: "floor",
      key: floor.key,
      name: floor.name ?? floor.key,
      locationKey: locationKeyFor("floor", { floorKey: floor.key }),
    });
    for (const room of floor.rooms) {
      locations.push({
        kind: "room",
        subType: room.type,
        key: room.key,
        name: room.name ?? room.key,
        parentFloorKey: floor.key,
        locationKey: locationKeyFor("room", { floorKey: floor.key, roomKey: room.key }),
      });
    }
  }
  for (const zone of config.zones) {
    locations.push({
      kind: "zone",
      subType: zone.type,
      key: zone.key,
      name: zone.name ?? zone.key,
      locationKey: locationKeyFor("zone", { zoneKey: zone.key }),
    });
  }
  return locations;
}

/**
 * Sinh kế hoạch thi công. Luật áp dụng theo thứ tự (REQUIREMENTS.md §3):
 * 1. Task phải thuộc 1 phase nằm trong `selectedPhases`.
 * 2. `requires_all` là AND trên `flags` — thiếu 1 flag là loại.
 * 3. `repeat_scope` quyết định số bản sinh ra: "project" sinh đúng 1 lần;
 *    "floor" sinh 1 lần/tầng; "zone"/"room" chỉ sinh tại khu vực/phòng có
 *    `type` khớp `zone_types`/`room_types` (mảng rỗng = khớp mọi loại).
 * 4. Bỏ qua tổ hợp (template_code, source_location_key) đã có trong
 *    `existingTasks` (giữ nguyên, không đụng) hoặc trong `exclusions` (người
 *    dùng đã xoá — không hồi sinh, AC04).
 */
export function generateWbsTasks(
  bundle: WbsTemplateBundle,
  config: WbsGenerationConfig,
  existingTasks: ExistingWbsTaskRef[],
  exclusions: WbsExclusionRef[]
): WbsGenerationResult {
  const warnings: string[] = [];
  const pendingFlags = config.pendingFlags ?? [];
  const phaseByWorkPackage = new Map(bundle.work_packages.map((wp) => [wp.code, wp.phase_code]));

  const existingKeys = new Set(
    existingTasks
      .filter((t) => t.templateCode)
      .map((t) => `${t.templateCode}::${t.sourceLocationKey}`)
  );
  const excludedKeys = new Set(
    exclusions.map((e) => `${e.templateCode}::${e.sourceLocationKey}`)
  );

  const locations = buildLocations(config);
  const floors = locations.filter((l) => l.kind === "floor");
  const rooms = locations.filter((l) => l.kind === "room");
  const zones = locations.filter((l) => l.kind === "zone");

  const tasksToCreate: GeneratedWbsTask[] = [];
  const tasksPendingConfirmation: GeneratedWbsTaskPending[] = [];

  for (const template of bundle.tasks) {
    const phaseCode = phaseByWorkPackage.get(template.work_package_code);
    if (!phaseCode) {
      warnings.push(`Task ${template.code}: không tìm thấy work package ${template.work_package_code}`);
      continue;
    }
    if (!config.selectedPhases.includes(phaseCode)) continue;
    const confirmedMissing = template.requires_all.filter(
      (f) => !config.flags.includes(f) && !pendingFlags.includes(f)
    );
    if (confirmedMissing.length > 0) continue;
    const pendingMissing = template.requires_all.filter(
      (f) => pendingFlags.includes(f) && !config.flags.includes(f)
    );

    const instancesForScope: { sourceLocationKey: string }[] = [];
    if (template.repeat_scope === "project") {
      instancesForScope.push({ sourceLocationKey: locationKeyFor("project") });
    } else if (template.repeat_scope === "floor") {
      for (const floor of floors) instancesForScope.push({ sourceLocationKey: floor.locationKey });
    } else if (template.repeat_scope === "zone") {
      const matching =
        template.zone_types.length === 0
          ? zones
          : zones.filter((z) => z.subType && template.zone_types.includes(z.subType));
      for (const zone of matching) instancesForScope.push({ sourceLocationKey: zone.locationKey });
    } else if (template.repeat_scope === "room") {
      const matchingRooms =
        template.room_types.length === 0
          ? rooms
          : rooms.filter((r) => r.subType && template.room_types.includes(r.subType));
      for (const room of matchingRooms) instancesForScope.push({ sourceLocationKey: room.locationKey });
    }

    for (const instance of instancesForScope) {
      const key = `${template.code}::${instance.sourceLocationKey}`;
      if (existingKeys.has(key) || excludedKeys.has(key)) continue;
      if (pendingMissing.length > 0) {
        tasksPendingConfirmation.push({
          templateCode: template.code,
          sourceLocationKey: instance.sourceLocationKey,
          phaseCode,
          workPackageCode: template.work_package_code,
          name: template.name_vi,
          pendingFlags: pendingMissing,
        });
        continue;
      }
      tasksToCreate.push({
        templateCode: template.code,
        sourceLocationKey: instance.sourceLocationKey,
        phaseCode,
        workPackageCode: template.work_package_code,
        name: template.name_vi,
        unit: template.unit,
        inspectionRequired: template.requires_inspection,
        checklist: template.checklist,
        materialCategories: template.material_categories,
      });
    }
  }

  return { locations, tasksToCreate, tasksPendingConfirmation, warnings };
}

export interface GeneratedWbsDependency {
  predecessorTemplateCode: string;
  successorTemplateCode: string;
  sourceLocationKey: string;
  type: string;
  lagDays: number | null;
}

/**
 * Khớp `wbs_dependency_templates` (theo mã template) với các task THỰC TẾ đã
 * sinh ra (theo (templateCode, sourceLocationKey)) để tạo cạnh phụ thuộc cho
 * 1 dự án cụ thể. Chỉ hỗ trợ `location_mapping = "same_location"` (predecessor
 * và successor cùng 1 vị trí) — các mapping khác (xuyên scope) bị bỏ qua kèm
 * cảnh báo, đúng tinh thần "mơ hồ thì không tự nối" (REQUIREMENTS.md §3/§6-AC06).
 * `allTaskKeys` PHẢI gồm cả task đã có từ trước lẫn task vừa sinh thêm, để
 * phụ thuộc giữa 1 task cũ và 1 task mới vẫn được nối khi generate lại.
 */
export function resolveWbsDependencies(
  bundle: WbsTemplateBundle,
  allTaskKeys: ExistingWbsTaskRef[]
): { dependenciesToCreate: GeneratedWbsDependency[]; warnings: string[] } {
  const warnings: string[] = [];
  const locationsByTemplateCode = new Map<string, Set<string>>();
  for (const t of allTaskKeys) {
    if (!t.templateCode) continue;
    const set = locationsByTemplateCode.get(t.templateCode) ?? new Set<string>();
    set.add(t.sourceLocationKey);
    locationsByTemplateCode.set(t.templateCode, set);
  }

  const dependenciesToCreate: GeneratedWbsDependency[] = [];
  for (const dep of bundle.dependencies) {
    if (dep.location_mapping && dep.location_mapping !== "same_location") {
      warnings.push(
        `Phụ thuộc ${dep.predecessor_code} → ${dep.successor_code}: location_mapping "${dep.location_mapping}" chưa hỗ trợ, bỏ qua.`
      );
      continue;
    }
    const predLocations = locationsByTemplateCode.get(dep.predecessor_code);
    const succLocations = locationsByTemplateCode.get(dep.successor_code);
    if (!predLocations || !succLocations) continue;
    for (const loc of predLocations) {
      if (!succLocations.has(loc)) continue;
      dependenciesToCreate.push({
        predecessorTemplateCode: dep.predecessor_code,
        successorTemplateCode: dep.successor_code,
        sourceLocationKey: loc,
        type: dep.type,
        lagDays: dep.lag_days,
      });
    }
  }
  return { dependenciesToCreate, warnings };
}

export interface WbsChecklistItemForGate {
  required: boolean;
  status: "pending" | "pass" | "fail" | "not_applicable";
  naReason?: string;
}

/**
 * Task yêu cầu nghiệm thu (`inspectionRequired`) KHÔNG được chuyển "Hoàn
 * thành" khi còn hạng mục checklist bắt buộc chưa "pass" (hoặc "not_applicable"
 * kèm lý do) — REQUIREMENTS.md §9/§6-AC07. Task không yêu cầu nghiệm thu luôn
 * được phép hoàn thành.
 */
export function canCompleteWbsTask(
  inspectionRequired: boolean,
  checklist: WbsChecklistItemForGate[]
): { allowed: boolean; reason?: string } {
  if (!inspectionRequired) return { allowed: true };
  const blocking = checklist.filter(
    (c) => c.required && !(c.status === "pass" || (c.status === "not_applicable" && c.naReason))
  );
  if (blocking.length > 0) {
    return {
      allowed: false,
      reason: `Còn ${blocking.length} hạng mục nghiệm thu bắt buộc chưa đạt`,
    };
  }
  return { allowed: true };
}

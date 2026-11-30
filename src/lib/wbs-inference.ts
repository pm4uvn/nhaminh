/**
 * Suy luận flag WBS từ cấu hình công trình đã có (tầng/phòng/khu vực, loại
 * công trình, kết cấu, yêu cầu bổ sung) — hàm thuần, không import Supabase/
 * Zustand, test được trực tiếp bằng Vitest. Mục tiêu: không hỏi lại thông tin
 * đã biết (vd nhà xây mới 3 tầng chắc chắn có cầu thang), nhưng KHÔNG tự
 * quyết định hộ chủ nhà khi thông tin kỹ thuật (loại móng/mái) chưa rõ — khi
 * đó trả về flag ở trạng thái "pendingFlags" để wbs-engine.ts biết mà xếp task
 * tương ứng vào "chờ xác nhận" thay vì âm thầm bỏ qua.
 */

import type { ProjectType } from "./types";

export type WbsConstructionScope =
  | "new_construction"
  | "renovation"
  | "shell_finishing"
  | "interior_fitout";

export const WBS_CONSTRUCTION_SCOPES: { key: WbsConstructionScope; label: string }[] = [
  { key: "new_construction", label: "Xây nhà mới" },
  { key: "renovation", label: "Cải tạo, sửa chữa nhà" },
  { key: "shell_finishing", label: "Hoàn thiện nhà xây thô" },
  { key: "interior_fitout", label: "Thi công nội thất" },
];

/** Không hỏi lại "phạm vi xây dựng" nếu đã biết từ onboarding (HomeProfile.type) — người
 * dùng vẫn đổi được ở bước 1, đây chỉ là giá trị gợi ý mặc định. */
export function defaultConstructionScopeFromHomeType(
  type: ProjectType | undefined
): WbsConstructionScope {
  switch (type) {
    case "renovate":
      return "renovation";
    case "interior":
      return "interior_fitout";
    case "new":
    default:
      return "new_construction";
  }
}

export const CONSTRUCTION_SCOPE_DEFAULT_PHASES: Record<WbsConstructionScope, string[]> = {
  new_construction: ["00", "01", "02", "03", "04"],
  renovation: ["01", "02", "03", "04"],
  shell_finishing: ["02", "03", "04"],
  interior_fitout: ["03", "04"],
};

export type FoundationType = "unknown" | "single" | "strip" | "raft" | "pile" | "other";

export const WBS_FOUNDATION_TYPES: { key: FoundationType; label: string }[] = [
  { key: "unknown", label: "Chưa xác định" },
  { key: "single", label: "Móng đơn" },
  { key: "strip", label: "Móng băng" },
  { key: "raft", label: "Móng bè" },
  { key: "pile", label: "Móng cọc" },
  { key: "other", label: "Khác" },
];

export type RoofType = "concrete" | "metal_sheet" | "tile";

export const WBS_ROOF_TYPES: { key: RoofType; label: string }[] = [
  { key: "concrete", label: "Mái bê tông cốt thép" },
  { key: "metal_sheet", label: "Mái tôn" },
  { key: "tile", label: "Mái ngói" },
];

export interface WbsAdditionalRequirement {
  key: string;
  label: string;
  /** Phạm vi xây dựng không áp dụng mục này — ẩn khỏi danh sách chọn. */
  hiddenForScopes?: WbsConstructionScope[];
}

export const WBS_ADDITIONAL_REQUIREMENTS: WbsAdditionalRequirement[] = [
  { key: "geotechnical_survey", label: "Khảo sát địa chất" },
  { key: "permit_required", label: "Xin giấy phép xây dựng" },
  { key: "demolition", label: "Phá dỡ công trình cũ", hiddenForScopes: ["interior_fitout"] },
  { key: "septic_tank", label: "Hầm tự hoại" },
  { key: "underground_tank", label: "Bể chứa nước ngầm" },
  { key: "elevator", label: "Thang máy" },
  { key: "solar_power", label: "Điện năng lượng mặt trời" },
  { key: "smart_home", label: "Smart Home" },
  { key: "landscaping", label: "Sân vườn, cảnh quan" },
];

/** Nhãn tiếng Việt cho MỌI flag (suy luận tự động hoặc chọn thủ công ở "Yêu cầu bổ sung") —
 * dùng để hiển thị ở bước xem trước, tránh lặp nhãn rải rác trong component. */
export const WBS_FLAG_LABELS: Record<string, string> = {
  geotechnical_survey: "Khảo sát địa chất",
  permit_required: "Xin giấy phép xây dựng",
  demolition: "Phá dỡ công trình cũ",
  new_structure: "Xây kết cấu mới",
  pile_foundation: "Móng cọc",
  basement: "Tầng hầm",
  septic_tank: "Hầm tự hoại",
  underground_tank: "Bể ngầm",
  stairs: "Cầu thang",
  concrete_roof: "Mái bê tông",
  sloped_roof: "Mái dốc (tôn/ngói)",
  roof_access: "Lối lên mái/sân thượng",
  elevator: "Thang máy",
  solar_power: "Điện năng lượng mặt trời",
  smart_home: "Smart Home",
  landscaping: "Sân vườn, cảnh quan",
};

export interface WbsStructuralInput {
  scope: WbsConstructionScope;
  /** Số tầng nổi (không gồm hầm) — dùng suy luận cầu thang. */
  aboveGroundFloorCount: number;
  hasMezzanine: boolean;
  basementFloorCount: number;
  /** Có khu vực mái/sân thượng được đánh dấu "lên được" không. */
  accessibleRooftop: boolean;
  /** Chỉ có ý nghĩa khi scope = "renovation": có đập phá làm kết cấu mới không. */
  renovationNewStructureOverride?: boolean;
  foundationType: FoundationType;
  /** Rỗng = chưa xác định loại mái. */
  roofTypes: RoofType[];
  /** Các key trong WBS_ADDITIONAL_REQUIREMENTS mà người dùng đã chọn. */
  additionalRequirements: string[];
}

export interface WbsResolvedFlags {
  flags: string[];
  pendingFlags: string[];
}

/**
 * Luật suy luận (REQUIREMENTS phần "Automatic inference rules"):
 * - Xây mới nhiều hơn 1 tầng, hoặc có tầng lửng → có cầu thang.
 * - Nhà 1 tầng không có khoảng không nâng cao → không có cầu thang.
 * - Hoàn thiện nội thất/nhà xây thô → không sinh task kết cấu/móng.
 * - Cải tạo → chỉ sinh task kết cấu mới khi được chọn rõ (override).
 * - Móng cọc → sinh task ép/khoan cọc; loại móng khác → không sinh; chưa rõ → chờ xác nhận.
 * - Chưa rõ loại mái → chờ xác nhận cả 2 loại kết cấu mái.
 */
export function resolveWbsFlags(input: WbsStructuralInput): WbsResolvedFlags {
  const flags = new Set<string>();
  const pendingFlags = new Set<string>();

  const newStructure =
    input.scope === "new_construction"
      ? true
      : input.scope === "renovation"
        ? Boolean(input.renovationNewStructureOverride)
        : false;
  if (newStructure) flags.add("new_structure");

  if (newStructure) {
    const stairs = input.aboveGroundFloorCount > 1 || input.hasMezzanine;
    if (stairs) flags.add("stairs");

    if (input.basementFloorCount > 0) flags.add("basement");
    if (input.accessibleRooftop) flags.add("roof_access");

    if (input.foundationType === "pile") {
      flags.add("pile_foundation");
    } else if (input.foundationType === "unknown") {
      pendingFlags.add("pile_foundation");
    }

    if (input.roofTypes.length === 0) {
      pendingFlags.add("concrete_roof");
      pendingFlags.add("sloped_roof");
    } else {
      if (input.roofTypes.includes("concrete")) flags.add("concrete_roof");
      if (input.roofTypes.includes("metal_sheet") || input.roofTypes.includes("tile")) {
        flags.add("sloped_roof");
      }
    }
  }

  for (const key of input.additionalRequirements) flags.add(key);

  return { flags: [...flags], pendingFlags: [...pendingFlags] };
}

import {
  CharterPriority,
  HomeProfile,
  JourneyPhase,
  ProjectCharter,
  ProjectPurpose,
  ProjectType,
  ScopeArea,
} from "./types";

function uid(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export const PURPOSE_LABEL: Record<ProjectPurpose, string> = {
  long_term: "Ở lâu dài",
  rent: "Cho thuê",
  business: "Kinh doanh",
  mixed: "Kết hợp",
  other: "Khác",
};

export const PRIORITY_LABEL: Record<CharterPriority, string> = {
  budget: "Ngân sách",
  schedule: "Tiến độ",
  durability: "Độ bền",
  function: "Công năng",
  aesthetics: "Thẩm mỹ",
  energy: "Tiết kiệm năng lượng",
};

export const SCOPE_AREA_LABEL: Record<ScopeArea, string> = {
  design: "Thiết kế",
  legal: "Pháp lý",
  structure: "Phần thô",
  mep: "Điện nước",
  finishing: "Hoàn thiện",
  interior: "Nội thất",
  landscape: "Cảnh quan",
};

export const MAX_PRIORITIES = 3;

interface PhaseTemplateEntry {
  templateKey: string;
  order: number;
  name: string;
  description: string;
  outcome: string;
  linkedStageIds?: string[];
}

/** Mẫu hành trình cho xây mới — 8 giai đoạn từ chuẩn bị tới vào ở. */
const NEW_BUILD_TEMPLATE: PhaseTemplateEntry[] = [
  {
    templateKey: "prepare",
    order: 1,
    name: "Chuẩn bị và xác định nhu cầu",
    description: "Xác định mục tiêu, ngân sách và mong muốn của gia đình.",
    outcome: "Gia đình thống nhất nhu cầu, ngân sách dự kiến.",
  },
  {
    templateKey: "design_legal",
    order: 2,
    name: "Thiết kế và pháp lý",
    description: "Lên bản vẽ thiết kế và hoàn tất thủ tục pháp lý.",
    outcome: "Có bản vẽ và giấy phép xây dựng.",
  },
  {
    templateKey: "contractor",
    order: 3,
    name: "Chọn thầu và ký hợp đồng",
    description: "Tìm, so sánh và ký hợp đồng với nhà thầu.",
    outcome: "Ký hợp đồng với thầu phù hợp.",
  },
  {
    templateKey: "foundation_structure",
    order: 4,
    name: "Móng và phần thô",
    description: "Thi công móng, khung và kết cấu chính.",
    outcome: "Hoàn thành phần thô, nghiệm thu kết cấu.",
    linkedStageIds: ["s1"],
  },
  {
    templateKey: "mep",
    order: 5,
    name: "Điện nước và phần âm",
    description: "Lắp đặt hệ thống điện, cấp thoát nước đi âm.",
    outcome: "Hệ thống điện nước hoạt động ổn định.",
    linkedStageIds: ["s2"],
  },
  {
    templateKey: "finishing_interior",
    order: 6,
    name: "Hoàn thiện và nội thất",
    description: "Sơn, lát, lắp thiết bị và nội thất.",
    outcome: "Nhà hoàn thiện, sẵn sàng nghiệm thu.",
    linkedStageIds: ["s2", "s3"],
  },
  {
    templateKey: "handover",
    order: 7,
    name: "Nghiệm thu và bàn giao",
    description: "Kiểm tra tổng thể và nhận bàn giao nhà.",
    outcome: "Nghiệm thu đạt, nhận bàn giao chìa khóa.",
    linkedStageIds: ["s2"],
  },
  {
    templateKey: "move_in",
    order: 8,
    name: "Vào ở và bảo trì",
    description: "Dọn vào ở và theo dõi bảo hành, bảo trì.",
    outcome: "Ổn định sinh hoạt, theo dõi các mục bảo hành.",
  },
];

/** Mẫu hành trình cho cải tạo/hoàn thiện nội thất — không có móng/phần thô. */
const RENOVATE_TEMPLATE: PhaseTemplateEntry[] = [
  {
    templateKey: "survey",
    order: 1,
    name: "Khảo sát và xác định nhu cầu",
    description: "Khảo sát hiện trạng và xác định nhu cầu cải tạo.",
    outcome: "Xác định rõ khu vực và mong muốn cải tạo.",
  },
  {
    templateKey: "design_permit",
    order: 2,
    name: "Thiết kế và xin phép (nếu cần)",
    description: "Lên phương án thiết kế, xin phép nếu công việc yêu cầu.",
    outcome: "Có phương án thiết kế được chốt.",
  },
  {
    templateKey: "contractor",
    order: 3,
    name: "Chọn đơn vị thi công và ký hợp đồng",
    description: "Tìm, so sánh và ký hợp đồng với đơn vị thi công.",
    outcome: "Ký hợp đồng với đơn vị phù hợp.",
  },
  {
    templateKey: "construction",
    order: 4,
    name: "Thi công cải tạo / lắp đặt nội thất",
    description: "Thi công theo phương án đã chốt.",
    outcome: "Hoàn thành thi công theo thiết kế.",
  },
  {
    templateKey: "finishing_details",
    order: 5,
    name: "Hoàn thiện và xử lý chi tiết",
    description: "Xử lý các chi tiết hoàn thiện còn lại.",
    outcome: "Các chi tiết hoàn thiện đạt yêu cầu.",
  },
  {
    templateKey: "handover_maintenance",
    order: 6,
    name: "Nghiệm thu, bàn giao và bảo trì",
    description: "Kiểm tra tổng thể, bàn giao và theo dõi bảo trì.",
    outcome: "Nghiệm thu đạt, theo dõi bảo trì sau đó.",
  },
];

export function phaseTemplateForType(type: ProjectType): PhaseTemplateEntry[] {
  return type === "new" ? NEW_BUILD_TEMPLATE : RENOVATE_TEMPLATE;
}

export function buildJourneyPhases(type: ProjectType): JourneyPhase[] {
  return phaseTemplateForType(type).map((t) => ({
    id: uid("phase"),
    templateKey: t.templateKey,
    order: t.order,
    name: t.name,
    description: t.description,
    outcome: t.outcome,
    applicable: true,
    status: "todo",
    linkedStageIds: t.linkedStageIds,
  }));
}

export function buildDefaultCharter(type: ProjectType): ProjectCharter {
  return {
    goals: {
      priorities: [],
      mustHaves: [],
      completionCriteria: [],
    },
    scope: {
      scopeIncluded: [],
    },
    journeyPhases: buildJourneyPhases(type),
    currentPhaseId: null,
  };
}

/**
 * true nếu người dùng đã tùy chỉnh journeyPhases khỏi trạng thái mặc định
 * (đổi trạng thái/ngày/kết quả/áp dụng) — dùng để quyết định có cần hỏi xác
 * nhận trước khi đổi mẫu theo loại dự án mới hay không.
 */
export function journeyPhasesCustomized(phases: JourneyPhase[], currentType: ProjectType): boolean {
  const defaults = new Map(phaseTemplateForType(currentType).map((t) => [t.templateKey, t]));
  return phases.some((p) => {
    const def = defaults.get(p.templateKey);
    return (
      p.status !== "todo" ||
      !p.applicable ||
      !!p.startDate ||
      !!p.endDate ||
      p.outcome !== (def?.outcome ?? p.outcome)
    );
  });
}

export interface CharterCompleteness {
  filled: number;
  total: number;
  percent: number;
}

/**
 * Quy tắc đơn giản: đếm số trường chính đã có dữ liệu / tổng số trường xem
 * xét. CHỈ phản ánh mức độ đầy đủ hồ sơ, KHÔNG phải độ sẵn sàng thi công.
 */
export function charterCompleteness(
  profile: HomeProfile | null,
  charter: ProjectCharter | null
): CharterCompleteness {
  const checks: boolean[] = [
    !!profile?.name?.trim(),
    !!profile?.budget && profile.budget > 0,
    !!profile?.startDate,
    !!profile?.targetEndDate,
    !!profile?.location,
    !!profile?.representative?.trim(),
    !!charter?.goals.purpose,
    !!charter && charter.goals.priorities.length > 0,
    !!charter && charter.goals.mustHaves.length > 0,
    !!charter && charter.goals.completionCriteria.length > 0,
    !!charter?.scope.totalFloorAreaM2,
    !!charter?.scope.bedrooms,
    !!charter && charter.scope.scopeIncluded.length > 0,
    !!charter && charter.journeyPhases.some((p) => !!p.startDate || !!p.outcome),
  ];
  const total = checks.length;
  const filled = checks.filter(Boolean).length;
  return { filled, total, percent: Math.round((filled / total) * 100) };
}

import { describe, expect, it } from "vitest";
import {
  WbsStructuralInput,
  defaultConstructionScopeFromHomeType,
  resolveWbsFlags,
} from "../wbs-inference";

const base: WbsStructuralInput = {
  scope: "new_construction",
  aboveGroundFloorCount: 1,
  hasMezzanine: false,
  basementFloorCount: 0,
  accessibleRooftop: false,
  foundationType: "unknown",
  roofTypes: [],
  additionalRequirements: [],
};

describe("defaultConstructionScopeFromHomeType", () => {
  it("map đúng 3 loại ProjectType hiện có, mặc định về xây mới khi không rõ", () => {
    expect(defaultConstructionScopeFromHomeType("new")).toBe("new_construction");
    expect(defaultConstructionScopeFromHomeType("renovate")).toBe("renovation");
    expect(defaultConstructionScopeFromHomeType("interior")).toBe("interior_fitout");
    expect(defaultConstructionScopeFromHomeType(undefined)).toBe("new_construction");
  });
});

describe("resolveWbsFlags — cầu thang", () => {
  it("xây mới nhiều hơn 1 tầng → có cầu thang", () => {
    const { flags } = resolveWbsFlags({ ...base, aboveGroundFloorCount: 3 });
    expect(flags).toContain("stairs");
  });

  it("có tầng lửng → có cầu thang dù chỉ 1 tầng nổi", () => {
    const { flags } = resolveWbsFlags({ ...base, aboveGroundFloorCount: 1, hasMezzanine: true });
    expect(flags).toContain("stairs");
  });

  it("nhà 1 tầng không có khoảng không nâng cao → không có cầu thang", () => {
    const { flags } = resolveWbsFlags({ ...base, aboveGroundFloorCount: 1, hasMezzanine: false });
    expect(flags).not.toContain("stairs");
  });
});

describe("resolveWbsFlags — phạm vi xây dựng quyết định new_structure", () => {
  it("hoàn thiện nội thất → không sinh new_structure, bỏ qua mọi suy luận kết cấu khác", () => {
    const { flags, pendingFlags } = resolveWbsFlags({
      ...base,
      scope: "interior_fitout",
      aboveGroundFloorCount: 3,
      foundationType: "unknown",
      roofTypes: [],
    });
    expect(flags).not.toContain("new_structure");
    expect(flags).not.toContain("stairs");
    expect(pendingFlags).toHaveLength(0);
  });

  it("hoàn thiện nhà xây thô → không sinh new_structure", () => {
    const { flags } = resolveWbsFlags({ ...base, scope: "shell_finishing" });
    expect(flags).not.toContain("new_structure");
  });

  it("cải tạo không chọn override → không sinh new_structure", () => {
    const { flags } = resolveWbsFlags({ ...base, scope: "renovation" });
    expect(flags).not.toContain("new_structure");
  });

  it("cải tạo có chọn override (đập phá làm kết cấu mới) → sinh new_structure", () => {
    const { flags } = resolveWbsFlags({
      ...base,
      scope: "renovation",
      renovationNewStructureOverride: true,
    });
    expect(flags).toContain("new_structure");
  });
});

describe("resolveWbsFlags — tầng hầm, lối lên mái", () => {
  it("có tầng hầm → flag basement", () => {
    const { flags } = resolveWbsFlags({ ...base, basementFloorCount: 1 });
    expect(flags).toContain("basement");
  });

  it("không có tầng hầm → không có flag basement", () => {
    const { flags } = resolveWbsFlags({ ...base, basementFloorCount: 0 });
    expect(flags).not.toContain("basement");
  });

  it("có khu vực mái/sân thượng đánh dấu lên được → flag roof_access", () => {
    const { flags } = resolveWbsFlags({ ...base, accessibleRooftop: true });
    expect(flags).toContain("roof_access");
  });

  it("không có khu vực nào lên được → không có flag roof_access", () => {
    const { flags } = resolveWbsFlags({ ...base, accessibleRooftop: false });
    expect(flags).not.toContain("roof_access");
  });
});

describe("resolveWbsFlags — loại móng", () => {
  it("chọn móng cọc → flag pile_foundation", () => {
    const { flags, pendingFlags } = resolveWbsFlags({ ...base, foundationType: "pile" });
    expect(flags).toContain("pile_foundation");
    expect(pendingFlags).not.toContain("pile_foundation");
  });

  it("chọn loại móng khác (không phải cọc) → không sinh, không chờ xác nhận", () => {
    const { flags, pendingFlags } = resolveWbsFlags({ ...base, foundationType: "strip" });
    expect(flags).not.toContain("pile_foundation");
    expect(pendingFlags).not.toContain("pile_foundation");
  });

  it("chưa xác định loại móng → chờ xác nhận, không sinh", () => {
    const { flags, pendingFlags } = resolveWbsFlags({ ...base, foundationType: "unknown" });
    expect(flags).not.toContain("pile_foundation");
    expect(pendingFlags).toContain("pile_foundation");
  });
});

describe("resolveWbsFlags — loại mái", () => {
  it("chưa xác định loại mái → chờ xác nhận cả 2 loại kết cấu mái", () => {
    const { pendingFlags } = resolveWbsFlags({ ...base, roofTypes: [] });
    expect(pendingFlags).toContain("concrete_roof");
    expect(pendingFlags).toContain("sloped_roof");
  });

  it("chọn mái bê tông → flag concrete_roof, không có sloped_roof", () => {
    const { flags, pendingFlags } = resolveWbsFlags({
      ...base,
      foundationType: "strip",
      roofTypes: ["concrete"],
    });
    expect(flags).toContain("concrete_roof");
    expect(flags).not.toContain("sloped_roof");
    expect(pendingFlags).toHaveLength(0);
  });

  it("chọn cả mái bê tông và mái tôn → sinh cả 2 flag (hỗ trợ nhiều loại mái)", () => {
    const { flags } = resolveWbsFlags({
      ...base,
      foundationType: "strip",
      roofTypes: ["concrete", "metal_sheet"],
    });
    expect(flags).toContain("concrete_roof");
    expect(flags).toContain("sloped_roof");
  });
});

describe("resolveWbsFlags — yêu cầu bổ sung", () => {
  it("các mục đã chọn được đưa thẳng vào flags", () => {
    const { flags } = resolveWbsFlags({
      ...base,
      additionalRequirements: ["geotechnical_survey", "elevator", "smart_home"],
    });
    expect(flags).toEqual(
      expect.arrayContaining(["geotechnical_survey", "elevator", "smart_home"])
    );
  });
});

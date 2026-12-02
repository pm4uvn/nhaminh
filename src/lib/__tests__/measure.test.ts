import { describe, expect, it } from "vitest";
import {
  classifyPair,
  distance3,
  formatCentimeters,
  formatMeters,
  parseManualLength,
  surfaceNormalFromQuaternion,
} from "../measure";

describe("parseManualLength", () => {
  it("nhận dấu phẩy và dấu chấm thập phân", () => {
    expect(parseManualLength("2,35", "m")).toEqual({ ok: true, meters: 2.35 });
    expect(parseManualLength("2.35", "m")).toEqual({ ok: true, meters: 2.35 });
  });

  it("đổi cm sang m", () => {
    expect(parseManualLength("235", "cm")).toEqual({ ok: true, meters: 2.35 });
    expect(parseManualLength(" 85,5 ", "cm")).toEqual({ ok: true, meters: 0.855 });
  });

  it("từ chối rỗng, chữ, số âm, 0 và nhiều dấu thập phân", () => {
    expect(parseManualLength("", "m").ok).toBe(false);
    expect(parseManualLength("abc", "m").ok).toBe(false);
    expect(parseManualLength("-2", "m").ok).toBe(false);
    expect(parseManualLength("0", "cm").ok).toBe(false);
    expect(parseManualLength("1,2,3", "m").ok).toBe(false);
    expect(parseManualLength("1.2,3", "m").ok).toBe(false);
  });
});

describe("định dạng hiển thị", () => {
  it("hiển thị mét với dấu phẩy thập phân kiểu Việt Nam", () => {
    expect(formatMeters(2.3456)).toBe("2,35 m");
    expect(formatMeters(0.5)).toBe("0,50 m");
  });

  it("hiển thị cm với dấu chấm phân cách hàng nghìn", () => {
    expect(formatCentimeters(2.35)).toBe("235 cm");
    expect(formatCentimeters(12.345)).toBe("1.235 cm");
  });
});

describe("distance3", () => {
  it("tính khoảng cách Euclid 3D theo mét", () => {
    expect(distance3({ x: 0, y: 0, z: 0 }, { x: 3, y: 4, z: 0 })).toBeCloseTo(5);
    expect(distance3({ x: 1, y: 1, z: 1 }, { x: 1, y: 3, z: 1 })).toBeCloseTo(2);
  });
});

describe("surfaceNormalFromQuaternion", () => {
  it("quaternion đơn vị giữ nguyên trục Y (bề mặt nằm ngang)", () => {
    const n = surfaceNormalFromQuaternion({ x: 0, y: 0, z: 0, w: 1 });
    expect(n.x).toBeCloseTo(0);
    expect(n.y).toBeCloseTo(1);
    expect(n.z).toBeCloseTo(0);
  });

  it("xoay 90° quanh trục X → pháp tuyến nằm ngang (vách đứng)", () => {
    const s = Math.SQRT1_2;
    const n = surfaceNormalFromQuaternion({ x: s, y: 0, z: 0, w: s });
    expect(n.x).toBeCloseTo(0);
    expect(n.y).toBeCloseTo(0);
    expect(n.z).toBeCloseTo(1);
  });
});

describe("classifyPair", () => {
  const wallNormal = { x: 0, y: 0, z: 1 };

  it("2 điểm trên cùng 1 vách đứng", () => {
    expect(
      classifyPair({ x: 0, y: 1, z: -2 }, wallNormal, { x: 2, y: 1.2, z: -2.02 }, wallNormal)
    ).toBe("same-wall");
  });

  it("1 điểm rơi xuống sàn → không phải vách đứng", () => {
    expect(
      classifyPair({ x: 0, y: 1, z: -2 }, wallNormal, { x: 1, y: 0, z: -1 }, { x: 0, y: 1, z: 0 })
    ).toBe("not-vertical");
  });

  it("2 vách khác nhau (vuông góc) hoặc vách phía sau → khác bề mặt", () => {
    expect(
      classifyPair({ x: 0, y: 1, z: -2 }, wallNormal, { x: 2, y: 1, z: -1 }, { x: 1, y: 0, z: 0 })
    ).toBe("different-surface");
    expect(
      classifyPair({ x: 0, y: 1, z: -2 }, wallNormal, { x: 1, y: 1, z: -3 }, wallNormal)
    ).toBe("different-surface");
  });
});

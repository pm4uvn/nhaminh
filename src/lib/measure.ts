export type LengthUnit = "cm" | "m";

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface Quat {
  x: number;
  y: number;
  z: number;
  w: number;
}

export type ParseLengthResult = { ok: true; meters: number } | { ok: false; error: string };

/** Nhận số đo gõ tay — chấp nhận dấu phẩy hoặc dấu chấm làm dấu thập phân (đúng 1 dấu). */
export function parseManualLength(input: string, unit: LengthUnit): ParseLengthResult {
  const raw = input.trim().replace(/\s+/g, "");
  if (!raw) return { ok: false, error: "Nhập số đo trước khi lưu." };
  if (!/^\d+([.,]\d+)?$/.test(raw)) {
    return { ok: false, error: "Số đo chỉ gồm chữ số và tối đa 1 dấu thập phân (, hoặc .)." };
  }
  const value = Number(raw.replace(",", "."));
  if (!Number.isFinite(value) || value <= 0) {
    return { ok: false, error: "Số đo phải lớn hơn 0." };
  }
  return { ok: true, meters: unit === "cm" ? value / 100 : value };
}

const metersFormatter = new Intl.NumberFormat("vi-VN", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const centimetersFormatter = new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 0 });

/** Chỉ làm tròn lúc hiển thị — giá trị gốc luôn giữ nguyên độ chính xác. */
export function formatMeters(meters: number): string {
  return `${metersFormatter.format(meters)} m`;
}

export function formatCentimeters(meters: number): string {
  return `${centimetersFormatter.format(meters * 100)} cm`;
}

export function distance3(a: Vec3, b: Vec3): number {
  return Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
}

/** Trục Y của pose kết quả hit-test chính là pháp tuyến bề mặt (WebXR Hit Test spec). */
export function surfaceNormalFromQuaternion(q: Quat): Vec3 {
  // Xoay vector (0, 1, 0) theo quaternion q.
  return {
    x: 2 * (q.x * q.y - q.w * q.z),
    y: 1 - 2 * (q.x * q.x + q.z * q.z),
    z: 2 * (q.y * q.z + q.w * q.x),
  };
}

const VERTICAL_MAX_NORMAL_Y = 0.35; // bề mặt nghiêng tối đa ~20° so với phương thẳng đứng
const SAME_WALL_MIN_NORMAL_DOT = 0.94; // 2 pháp tuyến lệch nhau tối đa ~20°
const SAME_WALL_MAX_OFFSET_M = 0.06; // B lệch khỏi mặt phẳng của A tối đa 6 cm

export type PairClassification = "same-wall" | "not-vertical" | "different-surface";

function dot(a: Vec3, b: Vec3): number {
  return a.x * b.x + a.y * b.y + a.z * b.z;
}

function normalize(v: Vec3): Vec3 {
  const len = Math.hypot(v.x, v.y, v.z) || 1;
  return { x: v.x / len, y: v.y / len, z: v.z / len };
}

export function isVerticalSurface(normal: Vec3): boolean {
  return Math.abs(normalize(normal).y) < VERTICAL_MAX_NORMAL_Y;
}

/**
 * Kiểm tra 2 điểm có thật sự nằm trên cùng 1 vách đứng — hit-test có thể bắt
 * nhầm sàn hoặc bề mặt phía sau, nên chỉ trả "same-wall" khi cả hai điều kiện
 * (cùng hướng, cùng mặt phẳng) đều thoả.
 */
export function classifyPair(pA: Vec3, nA: Vec3, pB: Vec3, nB: Vec3): PairClassification {
  const a = normalize(nA);
  const b = normalize(nB);
  if (!isVerticalSurface(a) || !isVerticalSurface(b)) return "not-vertical";
  const offset = Math.abs(dot({ x: pB.x - pA.x, y: pB.y - pA.y, z: pB.z - pA.z }, a));
  if (Math.abs(dot(a, b)) < SAME_WALL_MIN_NORMAL_DOT || offset > SAME_WALL_MAX_OFFSET_M) {
    return "different-surface";
  }
  return "same-wall";
}

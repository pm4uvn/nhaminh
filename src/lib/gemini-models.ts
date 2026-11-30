/**
 * Danh mục model Gemini dùng trong app, cùng hạn mức lượt/ngày (RPD) theo
 * đúng bảng quota thật bạn đã cung cấp (aistudio.google.com/docs/rate-limits
 * — hạn mức có thể thay đổi theo thời gian/tài khoản, số liệu ở đây chỉ là
 * tham khảo tại thời điểm cập nhật).
 */
export interface GeminiModelInfo {
  id: string;
  label: string;
  /** Lượt gọi tối đa mỗi ngày (Requests Per Day) */
  rpd: number;
  /**
   * Model không nên dùng cho OCR/ảnh và không tự động được chọn khi hệ
   * thống rơi vào dự phòng — chỉ dùng khi người dùng CHỦ ĐỘNG chọn.
   * Lý do (Gemma 4): đã kiểm thử thật — khi đưa ảnh trống/không đọc được,
   * model vẫn bịa ra số tiền/mô tả thay vì trả về null như các model
   * Gemini — vi phạm nguyên tắc "không bịa số liệu" của các tính năng OCR.
   */
  caution?: string;
}

export const GEMINI_MODELS: GeminiModelInfo[] = [
  { id: "gemini-3.1-flash-lite", label: "Gemini 3.1 Flash Lite", rpd: 500 },
  { id: "gemini-3.5-flash-lite", label: "Gemini 3.5 Flash Lite", rpd: 500 },
  // gemini-2.5-flash-lite đã bị Google ngừng cho tài khoản mới (404 "no
  // longer available to new users") — xác nhận thật qua log lỗi, đã bỏ
  // khỏi danh sách để không chặn chuỗi dự phòng.
  { id: "gemini-3-flash", label: "Gemini 3 Flash", rpd: 20 },
  { id: "gemini-3.6-flash", label: "Gemini 3.6 Flash", rpd: 20 },
  { id: "gemini-3.8-flash", label: "Gemini 3.8 Flash", rpd: 20 },
  {
    id: "gemma-4-31b-it",
    label: "Gemma 4 31B",
    rpd: 14_400,
    caution:
      "Model mở, không phải Gemini — đã thử nghiệm thấy có thể bịa số liệu khi đọc ảnh không rõ. Không dùng cho OCR hóa đơn/giấy phép, chỉ nên dùng để trò chuyện.",
  },
  {
    id: "gemma-4-26b-a4b-it",
    label: "Gemma 4 26B",
    rpd: 14_400,
    caution:
      "Model mở, không phải Gemini — đã thử nghiệm thấy có thể bịa số liệu khi đọc ảnh không rõ. Không dùng cho OCR hóa đơn/giấy phép, chỉ nên dùng để trò chuyện.",
  },
];

/** Model dùng mặc định khi người dùng chưa chọn gì */
export const DEFAULT_GEMINI_MODEL = GEMINI_MODELS[0].id;

export function geminiModelInfo(id: string): GeminiModelInfo | undefined {
  return GEMINI_MODELS.find((m) => m.id === id);
}

/**
 * Đưa model người dùng chọn lên đầu chuỗi gọi, các model còn lại trong
 * `fallbackChain` vẫn giữ làm dự phòng khi model ưu tiên hết hạn mức/quá tải.
 */
export function buildModelChain(preferred: string | undefined, fallbackChain: string[]): string[] {
  if (!preferred) return fallbackChain;
  const rest = fallbackChain.filter((m) => m !== preferred);
  return [preferred, ...rest];
}

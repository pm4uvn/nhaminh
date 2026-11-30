import { GEMINI_MODELS } from "./gemini-models";

/**
 * Danh sách model Gemini dùng cho các route text-out (chat, OCR, tìm kiếm),
 * lấy từ danh mục model ở `gemini-models.ts` — ưu tiên model có hạn mức
 * lượt/ngày (RPD) cao nhất trước, vì mỗi model có pool quota RIÊNG. Khi một
 * model bị quá tải (503) hoặc hết hạn mức (429), route tự động thử model
 * tiếp theo trong danh sách thay vì báo lỗi ngay.
 *
 * Bỏ qua các model có `caution` (vd Gemma) — không tự động rơi vào các
 * model này khi dự phòng, chỉ dùng khi người dùng chủ động chọn (xem
 * `buildModelChain`).
 */
export const TEXT_MODEL_FALLBACK_CHAIN = GEMINI_MODELS.filter((m) => !m.caution).map((m) => m.id);

export interface GeminiCallSuccess {
  ok: true;
  data: {
    candidates?: {
      content?: { parts?: { text?: string; thought?: boolean }[] };
    }[];
    promptFeedback?: { blockReason?: string };
  };
  model: string;
}

export interface GeminiCallFailure {
  ok: false;
  status: number;
  errorText: string;
}

/**
 * Gọi lần lượt từng model trong `models` cho tới khi có model trả về 2xx.
 * Coi 429 (hết hạn mức), 503 (quá tải) và 404 (model không còn tồn tại/bị
 * Google ngừng cho tài khoản này — đã gặp thật với gemini-2.5-flash và
 * gemini-2.5-flash-lite) là lỗi "thử model khác" — các lỗi khác (400/401/403
 * — sai key/định dạng request) dừng ngay vì thử model khác cũng sẽ lỗi y hệt.
 */
export async function callGeminiWithFallback(
  apiKey: string,
  requestBody: Record<string, unknown>,
  models: string[] = TEXT_MODEL_FALLBACK_CHAIN
): Promise<GeminiCallSuccess | GeminiCallFailure> {
  let last: GeminiCallFailure = { ok: false, status: 500, errorText: "Không có model nào khả dụng." };

  for (const model of models) {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        body: JSON.stringify(requestBody),
      }
    );

    if (res.ok) {
      return { ok: true, data: await res.json(), model };
    }

    const errorText = await res.text();
    last = { ok: false, status: res.status, errorText };

    if (res.status !== 429 && res.status !== 503 && res.status !== 404) {
      break;
    }
  }

  return last;
}

/**
 * Ghép text trả lời thật — bỏ qua các phần "thought" (suy luận nội bộ) mà
 * các model có chế độ "thinking" (vd Gemini 4 Hydrogen, Gemma 4) trả về
 * trước câu trả lời cuối cùng; nếu nối cả 2 phần sẽ lộ ra đoạn suy luận lộn
 * xộn thay vì câu trả lời sạch.
 */
export function extractGeminiText(data: GeminiCallSuccess["data"]): string | undefined {
  return data.candidates?.[0]?.content?.parts
    ?.filter((p) => !p.thought)
    .map((p) => p.text ?? "")
    .join("");
}

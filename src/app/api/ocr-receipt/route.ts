import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit, getClientKey } from "@/lib/rate-limit";
import { callGeminiWithFallback, extractGeminiText, TEXT_MODEL_FALLBACK_CHAIN } from "@/lib/gemini-client";
import { buildModelChain } from "@/lib/gemini-models";
import { parseReceiptText, recognizeDocumentText } from "@/lib/ocr-fallback";

// Tải dữ liệu ngôn ngữ OCR dự phòng lần đầu + nhận diện có thể mất hơn 10s mặc định.
export const maxDuration = 30;

const MAX_IMAGE_BASE64_LENGTH = 6_000_000; // ~4.5MB ảnh gốc, đủ cho ảnh chụp hóa đơn
const RATE_LIMIT = 10; // lượt / cửa sổ — ảnh tốn chi phí hơn câu hỏi text
const RATE_WINDOW_MS = 5 * 60 * 1000; // 5 phút

const PROMPT = `Đây là ảnh hóa đơn hoặc biên lai chi phí xây nhà. Đọc và trả về CHÍNH XÁC một đối tượng JSON, không kèm giải thích, không markdown, theo đúng định dạng:
{"amount": <số tiền tổng cộng, là số nguyên VNĐ, không có dấu chấm/phẩy/ký hiệu>, "description": "<mô tả ngắn gọn, ví dụ tên cửa hàng hoặc mặt hàng chính, tối đa 8 từ>"}
Nếu không đọc được số tiền rõ ràng, trả về {"amount": null, "description": null}.`;

function extractJson(text: string): { amount: number | null; description: string | null } | null {
  const match = text.match(/\{[\s\S]*\}/);
  if (!match) return null;
  try {
    const parsed = JSON.parse(match[0]);
    const amount =
      typeof parsed.amount === "number" && Number.isFinite(parsed.amount) ? parsed.amount : null;
    const description = typeof parsed.description === "string" ? parsed.description : null;
    return { amount, description };
  } catch {
    return null;
  }
}

export async function POST(req: NextRequest) {
  const rate = checkRateLimit(`ocr-receipt:${getClientKey(req)}`, RATE_LIMIT, RATE_WINDOW_MS);
  if (!rate.allowed) {
    return NextResponse.json(
      {
        ok: false,
        message: `Bạn quét hơi nhanh, thử lại sau ${rate.retryAfterSeconds} giây nhé.`,
      },
      { status: 429 }
    );
  }

  let body: { imageBase64?: string; mimeType?: string; apiKey?: string; model?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { ok: false, message: "Yêu cầu không hợp lệ." },
      { status: 400 }
    );
  }

  const imageBase64 = body.imageBase64 ?? "";
  const mimeType = body.mimeType ?? "image/jpeg";
  if (!imageBase64 || imageBase64.length > MAX_IMAGE_BASE64_LENGTH) {
    return NextResponse.json(
      { ok: false, message: "Ảnh không hợp lệ hoặc quá lớn." },
      { status: 400 }
    );
  }

  const apiKey = (body.apiKey ?? "").trim() || process.env.GEMINI_API_KEY;
  if (!apiKey) {
    if (mimeType.startsWith("application/pdf")) {
      return NextResponse.json(
        {
          ok: false,
          code: "missing_key",
          message: "Chưa có Gemini API key — và chế độ đọc miễn phí chưa hỗ trợ file PDF. Chụp ảnh thay vì chọn PDF, hoặc vào Cài đặt để thêm key.",
        },
        { status: 503 }
      );
    }
    try {
      const text = await recognizeDocumentText(imageBase64, mimeType);
      const { amount, description } = parseReceiptText(text);
      if (amount == null) {
        return NextResponse.json({
          ok: false,
          message: "Không đọc được số tiền rõ ràng ở chế độ miễn phí (không cần API key), bạn nhập tay giúp nhé.",
        });
      }
      return NextResponse.json({ ok: true, amount: Math.round(amount), description: description ?? undefined, source: "offline" });
    } catch (err) {
      console.error("Offline OCR error:", err);
      return NextResponse.json(
        { ok: false, message: "Không đọc được hóa đơn ở chế độ miễn phí lúc này." },
        { status: 502 }
      );
    }
  }

  try {
    const result = await callGeminiWithFallback(
      apiKey,
      {
        contents: [
          {
            role: "user",
            parts: [
              { text: PROMPT },
              { inline_data: { mime_type: mimeType, data: imageBase64 } },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.1,
          maxOutputTokens: 200,
          responseMimeType: "application/json",
        },
      },
      buildModelChain(body.model, TEXT_MODEL_FALLBACK_CHAIN)
    );

    if (!result.ok) {
      console.error("OCR Gemini error:", result.status, result.errorText);
      return NextResponse.json(
        { ok: false, message: "Không nhận diện được hóa đơn lúc này." },
        { status: 502 }
      );
    }

    const text = extractGeminiText(result.data);
    const parsed = text ? extractJson(text) : null;

    if (!parsed || parsed.amount === null) {
      return NextResponse.json({
        ok: false,
        message: "Không đọc được số tiền trên hóa đơn này, bạn nhập tay giúp nhé.",
      });
    }

    return NextResponse.json({
      ok: true,
      amount: Math.round(parsed.amount),
      description: parsed.description ?? undefined,
    });
  } catch (err) {
    console.error("OCR route error:", err);
    return NextResponse.json(
      { ok: false, message: "Không thể kết nối để nhận diện hóa đơn." },
      { status: 502 }
    );
  }
}

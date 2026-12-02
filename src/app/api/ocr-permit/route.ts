import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit, getClientKey } from "@/lib/rate-limit";
import { callGeminiWithFallback, extractGeminiText, TEXT_MODEL_FALLBACK_CHAIN } from "@/lib/gemini-client";
import { buildModelChain } from "@/lib/gemini-models";
import { recognizeDocumentText } from "@/lib/ocr-fallback";

// Tải dữ liệu ngôn ngữ OCR dự phòng lần đầu + nhận diện có thể mất hơn 10s mặc định.
export const maxDuration = 30;

const MAX_FILE_BASE64_LENGTH = 15_000_000; // ~11MB file gốc — đủ cho ảnh chụp hoặc PDF vài trang
const RATE_LIMIT = 10;
const RATE_WINDOW_MS = 5 * 60 * 1000;

const PROMPT = `Đây là ảnh chụp hoặc file PDF giấy phép xây dựng tại Việt Nam. Đọc KỸ toàn bộ nội dung, đặc biệt mục "Nội dung giấy phép" / "Thông tin chủ yếu của công trình", rồi trả về CHÍNH XÁC một đối tượng JSON, không kèm giải thích, không markdown, theo đúng định dạng:
{"representative": <tên chủ đầu tư/chủ hộ ghi trên giấy phép, string hoặc null>, "landAreaM2": <diện tích đất/diện tích khu đất/diện tích thửa đất, số, hoặc null>, "groundFloorAreaM2": <diện tích xây dựng/diện tích chiếm đất xây dựng/diện tích xây dựng tầng 1, số, hoặc null>, "totalFloorAreaM2": <tổng diện tích sàn/diện tích sàn xây dựng (kể cả tầng hầm nếu có ghi riêng), số, hoặc null>, "aboveGroundFloors": <số tầng được phép xây, không tính tầng hầm, số nguyên, hoặc null>, "basementFloors": <số tầng hầm, số nguyên, hoặc null>}

Các giấy phép khác nhau có thể dùng tên gọi khác nhau cho cùng một chỉ số diện tích — hãy đối chiếu các tên gọi gợi ý trên để tìm đúng số, kể cả khi nó nằm trong bảng hoặc không đứng liền với nhãn. Nếu file có nhiều trang, hãy kiểm tra tất cả các trang. Chỉ điền giá trị khi đọc thấy RÕ RÀNG trên giấy phép, không suy đoán hay bịa số liệu. Nếu không đọc được hoặc không chắc chắn, trả về null cho trường đó.`;

interface PermitResult {
  representative: string | null;
  landAreaM2: number | null;
  groundFloorAreaM2: number | null;
  totalFloorAreaM2: number | null;
  aboveGroundFloors: number | null;
  basementFloors: number | null;
}

function extractJson(text: string): PermitResult | null {
  const match = text.match(/\{[\s\S]*\}/);
  if (!match) return null;
  try {
    const parsed = JSON.parse(match[0]);
    const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : null);
    return {
      representative: typeof parsed.representative === "string" ? parsed.representative : null,
      landAreaM2: num(parsed.landAreaM2),
      groundFloorAreaM2: num(parsed.groundFloorAreaM2),
      totalFloorAreaM2: num(parsed.totalFloorAreaM2),
      aboveGroundFloors: num(parsed.aboveGroundFloors),
      basementFloors: num(parsed.basementFloors),
    };
  } catch {
    return null;
  }
}

export async function POST(req: NextRequest) {
  const rate = checkRateLimit(`ocr-permit:${getClientKey(req)}`, RATE_LIMIT, RATE_WINDOW_MS);
  if (!rate.allowed) {
    return NextResponse.json(
      { ok: false, message: `Bạn quét hơi nhanh, thử lại sau ${rate.retryAfterSeconds} giây nhé.` },
      { status: 429 }
    );
  }

  let body: { imageBase64?: string; mimeType?: string; apiKey?: string; model?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, message: "Yêu cầu không hợp lệ." }, { status: 400 });
  }

  const imageBase64 = body.imageBase64 ?? "";
  const mimeType = body.mimeType ?? "image/jpeg";
  if (!imageBase64 || imageBase64.length > MAX_FILE_BASE64_LENGTH) {
    return NextResponse.json(
      { ok: false, message: "File không hợp lệ hoặc quá lớn." },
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
      const rawText = await recognizeDocumentText(imageBase64, mimeType);
      if (!rawText.trim()) {
        return NextResponse.json({
          ok: false,
          message: "Không đọc được nội dung ở chế độ miễn phí, bạn nhập tay giúp nhé.",
        });
      }
      return NextResponse.json({ ok: true, source: "offline", rawText });
    } catch (err) {
      console.error("Offline OCR error:", err);
      return NextResponse.json(
        { ok: false, message: "Không đọc được giấy phép ở chế độ miễn phí lúc này." },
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
          maxOutputTokens: 500,
          responseMimeType: "application/json",
        },
      },
      buildModelChain(body.model, TEXT_MODEL_FALLBACK_CHAIN)
    );

    if (!result.ok) {
      console.error("Permit OCR Gemini error:", result.status, result.errorText);
      if (result.status === 400 || result.status === 401 || result.status === 403) {
        return NextResponse.json(
          { ok: false, code: "invalid_key", message: "API key không hợp lệ. Kiểm tra lại trong Cài đặt." },
          { status: 502 }
        );
      }
      return NextResponse.json(
        { ok: false, message: "Không đọc được giấy phép lúc này." },
        { status: 502 }
      );
    }

    const text = extractGeminiText(result.data);
    const parsed = text ? extractJson(text) : null;

    if (!parsed) {
      return NextResponse.json({
        ok: false,
        message: "Không đọc được thông tin trên giấy phép này, bạn nhập tay giúp nhé.",
      });
    }

    return NextResponse.json({ ok: true, ...parsed });
  } catch (err) {
    console.error("Permit OCR route error:", err);
    return NextResponse.json(
      { ok: false, message: "Không thể kết nối để đọc giấy phép lúc này." },
      { status: 502 }
    );
  }
}

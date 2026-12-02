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

const PROMPT = `Đây là ảnh chụp hoặc file PDF hợp đồng xây dựng/cung cấp vật tư tại Việt Nam. Đọc KỸ toàn bộ nội dung, đặc biệt các điều khoản về giá trị hợp đồng, thuế VAT, thời hạn và lịch/tiến độ thanh toán, rồi trả về CHÍNH XÁC một đối tượng JSON, không kèm giải thích, không markdown, theo đúng định dạng:
{"contractNumber": <số hợp đồng ghi trên văn bản, string hoặc null>, "title": <tên/loại hợp đồng, vd "Hợp đồng thi công phần thô", string hoặc null>, "contractorName": <tên bên B — nhà thầu/nhà cung cấp, string hoặc null>, "value": <giá trị hợp đồng, CHƯA gồm VAT, số, hoặc null>, "vatPercent": <% thuế VAT nếu có ghi rõ, số, hoặc null>, "signedDate": <ngày ký hợp đồng, định dạng YYYY-MM-DD, hoặc null>, "completionDate": <ngày hoàn thành/thời hạn hợp đồng, định dạng YYYY-MM-DD, hoặc null>, "installments": [{"label": <tên đợt, vd "Đợt 1: Tạm ứng">, "amount": <số tiền đợt này nếu ghi rõ số tiền, hoặc null>, "percent": <% giá trị hợp đồng của đợt này nếu chỉ ghi %, hoặc null>}]}

Trường "installments" luôn phải là một mảng — dùng [] nếu hợp đồng không ghi lịch thanh toán cụ thể, không được để null. Nếu file có nhiều trang, kiểm tra tất cả các trang — điều khoản thanh toán thường nằm riêng ở một điều khác với thông tin chung. Chỉ điền giá trị khi đọc thấy RÕ RÀNG trên hợp đồng, không suy đoán hay bịa số liệu. Nếu không đọc được hoặc không chắc chắn, trả về null cho trường đó.`;

interface ContractOcrInstallment {
  label: string;
  amount: number | null;
  percent: number | null;
}

interface ContractOcrResult {
  contractNumber: string | null;
  title: string | null;
  contractorName: string | null;
  value: number | null;
  vatPercent: number | null;
  signedDate: string | null;
  completionDate: string | null;
  installments: ContractOcrInstallment[];
}

function isIsoDate(v: unknown): v is string {
  return typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v);
}

function extractJson(text: string): ContractOcrResult | null {
  const match = text.match(/\{[\s\S]*\}/);
  if (!match) return null;
  try {
    const parsed = JSON.parse(match[0]);
    const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : null);
    const installments: ContractOcrInstallment[] = Array.isArray(parsed.installments)
      ? parsed.installments
          .filter((i: unknown): i is Record<string, unknown> => !!i && typeof i === "object")
          .map((i: Record<string, unknown>) => ({
            label: typeof i.label === "string" ? i.label : "Đợt thanh toán",
            amount: num(i.amount),
            percent: num(i.percent),
          }))
          .filter((i: ContractOcrInstallment) => i.amount !== null || i.percent !== null)
      : [];
    return {
      contractNumber: typeof parsed.contractNumber === "string" ? parsed.contractNumber : null,
      title: typeof parsed.title === "string" ? parsed.title : null,
      contractorName: typeof parsed.contractorName === "string" ? parsed.contractorName : null,
      value: num(parsed.value),
      vatPercent: num(parsed.vatPercent),
      signedDate: isIsoDate(parsed.signedDate) ? parsed.signedDate : null,
      completionDate: isIsoDate(parsed.completionDate) ? parsed.completionDate : null,
      installments,
    };
  } catch {
    return null;
  }
}

export async function POST(req: NextRequest) {
  const rate = checkRateLimit(`ocr-contract:${getClientKey(req)}`, RATE_LIMIT, RATE_WINDOW_MS);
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
        { ok: false, message: "Không đọc được hợp đồng ở chế độ miễn phí lúc này." },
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
          maxOutputTokens: 800,
          responseMimeType: "application/json",
        },
      },
      buildModelChain(body.model, TEXT_MODEL_FALLBACK_CHAIN)
    );

    if (!result.ok) {
      console.error("Contract OCR Gemini error:", result.status, result.errorText);
      if (result.status === 400 || result.status === 401 || result.status === 403) {
        return NextResponse.json(
          { ok: false, code: "invalid_key", message: "API key không hợp lệ. Kiểm tra lại trong Cài đặt." },
          { status: 502 }
        );
      }
      return NextResponse.json(
        { ok: false, message: "Không đọc được hợp đồng lúc này." },
        { status: 502 }
      );
    }

    const text = extractGeminiText(result.data);
    const parsed = text ? extractJson(text) : null;

    if (!parsed) {
      return NextResponse.json({
        ok: false,
        message: "Không đọc được thông tin trên hợp đồng này, bạn nhập tay giúp nhé.",
      });
    }

    return NextResponse.json({ ok: true, ...parsed });
  } catch (err) {
    console.error("Contract OCR route error:", err);
    return NextResponse.json(
      { ok: false, message: "Không thể kết nối để đọc hợp đồng lúc này." },
      { status: 502 }
    );
  }
}

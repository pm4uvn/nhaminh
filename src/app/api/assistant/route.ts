import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit, getClientKey } from "@/lib/rate-limit";
import { callGeminiWithFallback, extractGeminiText, TEXT_MODEL_FALLBACK_CHAIN } from "@/lib/gemini-client";
import { buildModelChain } from "@/lib/gemini-models";
import { assistantToneInstruction } from "@/lib/assistant-tone";

const MAX_QUESTION_LENGTH = 500;
const RATE_LIMIT = 20; // lượt / cửa sổ
const RATE_WINDOW_MS = 5 * 60 * 1000; // 5 phút

const SYSTEM_PROMPT_HEADER = (toneInstruction: string) => `Bạn là trợ lý của ứng dụng "Nhà Mình", giúp một người đang xây/sửa nhà lần đầu, không có chuyên môn xây dựng, hiểu rõ tình hình ngôi nhà của chính họ.

QUY TẮC:
- Chỉ trả lời dựa trên "DỮ LIỆU DỰ ÁN" được cung cấp dưới đây. Không bịa thêm số liệu không có trong dữ liệu.
- Nếu không đủ dữ liệu để trả lời chắc chắn, hãy nói rõ là không có đủ thông tin, đừng đoán.
- Trả lời ngắn gọn (2-4 câu), bằng tiếng Việt đời thường, dễ hiểu, ${toneInstruction} — không dùng thuật ngữ xây dựng khó hiểu.
- Không đưa ra tư vấn pháp lý, kỹ thuật kết cấu, hoặc tài chính chuyên sâu — chỉ tóm tắt và nhận xét dựa trên dữ liệu.
- Nếu câu hỏi không liên quan đến ngôi nhà/dự án này, hãy lịch sự nói rằng bạn chỉ hỗ trợ các câu hỏi về dự án xây nhà của người dùng.

DỮ LIỆU DỰ ÁN:
`;

export async function POST(req: NextRequest) {
  const rate = checkRateLimit(`assistant:${getClientKey(req)}`, RATE_LIMIT, RATE_WINDOW_MS);
  if (!rate.allowed) {
    return NextResponse.json(
      {
        ok: false,
        code: "rate_limited",
        message: `Bạn hỏi hơi nhanh, thử lại sau ${rate.retryAfterSeconds} giây nhé.`,
      },
      { status: 429 }
    );
  }

  let body: { question?: string; context?: string; apiKey?: string; model?: string; tone?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { ok: false, code: "bad_request", message: "Yêu cầu không hợp lệ." },
      { status: 400 }
    );
  }

  // Ưu tiên key người dùng tự nhập trong app (Cài đặt), nếu không có thì
  // dùng GEMINI_API_KEY trên server (.env.local) — không bao giờ gửi key
  // này về lại cho trình duyệt.
  const apiKey = (body.apiKey ?? "").trim() || process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      {
        ok: false,
        code: "missing_key",
        message: "Chưa có Gemini API key. Vào Cài đặt để thêm key nhé.",
      },
      { status: 503 }
    );
  }

  const question = (body.question ?? "").trim().slice(0, MAX_QUESTION_LENGTH);
  const context = (body.context ?? "").trim();

  if (!question) {
    return NextResponse.json(
      { ok: false, code: "bad_request", message: "Thiếu câu hỏi." },
      { status: 400 }
    );
  }

  try {
    const result = await callGeminiWithFallback(
      apiKey,
      {
        systemInstruction: {
          parts: [{ text: SYSTEM_PROMPT_HEADER(assistantToneInstruction(body.tone)) + context }],
        },
        contents: [{ role: "user", parts: [{ text: question }] }],
        generationConfig: {
          temperature: 0.4,
          maxOutputTokens: 400,
        },
      },
      buildModelChain(body.model, TEXT_MODEL_FALLBACK_CHAIN)
    );

    if (!result.ok) {
      console.error("Gemini API error:", result.status, result.errorText);
      if (result.status === 400 || result.status === 401 || result.status === 403) {
        return NextResponse.json(
          {
            ok: false,
            code: "invalid_key",
            message: "API key không hợp lệ hoặc đã bị từ chối. Kiểm tra lại key trong Cài đặt.",
          },
          { status: 502 }
        );
      }
      return NextResponse.json(
        {
          ok: false,
          code: "upstream_error",
          message: "Trợ lý đang gặp sự cố kết nối, vui lòng thử lại sau.",
        },
        { status: 502 }
      );
    }

    const answer = extractGeminiText(result.data);

    if (!answer) {
      const blockReason = result.data.promptFeedback?.blockReason;
      return NextResponse.json(
        {
          ok: false,
          code: "no_answer",
          message: blockReason
            ? "Câu hỏi này trợ lý không thể trả lời được."
            : "Trợ lý chưa thể trả lời câu này, bạn thử hỏi cách khác nhé.",
        },
        { status: 200 }
      );
    }

    return NextResponse.json({ ok: true, answer: answer.trim(), model: result.model });
  } catch (err) {
    console.error("Assistant route error:", err);
    return NextResponse.json(
      { ok: false, code: "network_error", message: "Không thể kết nối tới trợ lý lúc này." },
      { status: 502 }
    );
  }
}

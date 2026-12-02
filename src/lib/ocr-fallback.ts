import { createWorker, Worker } from "tesseract.js";

/**
 * Engine OCR dự phòng khi chưa có Gemini API key — chạy hoàn toàn bằng
 * tesseract.js (JS thuần, không cần tài khoản/key nào). Chỉ đọc được ẢNH
 * (jpg/png...), KHÔNG đọc trực tiếp PDF.
 */

let workerPromise: Promise<Worker> | null = null;

function getWorker(): Promise<Worker> {
  if (!workerPromise) {
    workerPromise = createWorker("vie+eng").catch((err) => {
      workerPromise = null; // cho phép thử tạo lại ở lần gọi sau nếu lần này lỗi
      throw err;
    });
  }
  return workerPromise;
}

export async function recognizeDocumentText(base64: string, mimeType: string): Promise<string> {
  const worker = await getWorker();
  const { data } = await worker.recognize(`data:${mimeType};base64,${base64}`);
  return data.text ?? "";
}

const VIETNAMESE_DIACRITICS_MAP: [RegExp, string][] = [
  [/[àáạảãâầấậẩẫăằắặẳẵ]/g, "a"],
  [/[èéẹẻẽêềếệểễ]/g, "e"],
  [/[ìíịỉĩ]/g, "i"],
  [/[òóọỏõôồốộổỗơờớợởỡ]/g, "o"],
  [/[ùúụủũưừứựửữ]/g, "u"],
  [/[ỳýỵỷỹ]/g, "y"],
  [/đ/g, "d"],
];

function stripDiacritics(text: string): string {
  let result = text.toLowerCase();
  for (const [pattern, replacement] of VIETNAMESE_DIACRITICS_MAP) {
    result = result.replace(pattern, replacement);
  }
  return result;
}

const TOTAL_KEYWORDS = ["tong cong", "tong tien", "thanh tien", "tong thanh toan", "tong", "total"];

/** Tìm số tiền lớn nhất trong 1 dòng (hỗ trợ dấu . hoặc , ngăn cách hàng nghìn). */
function lastNumberInLine(line: string): number | null {
  const matches = line.match(/\d[\d.,]*\d|\d/g);
  if (!matches || matches.length === 0) return null;
  const raw = matches[matches.length - 1].replace(/[.,]/g, "");
  const n = Number(raw);
  return Number.isFinite(n) && n > 0 ? n : null;
}

/**
 * Suy ra số tiền tổng + mô tả ngắn từ text OCR thô của hoá đơn/biên lai —
 * dựa theo cách các công cụ parser hoá đơn mã nguồn mở (vd receipt-parser-
 * legacy) hay làm: ưu tiên số đứng cạnh nhãn "tổng cộng/tổng tiền/thành
 * tiền", nếu không có nhãn nào khớp thì lấy số LỚN NHẤT trong toàn bộ text
 * (trên hoá đơn, tổng tiền thường là số lớn nhất).
 */
export function parseReceiptText(text: string): { amount: number | null; description: string | null } {
  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
  const description = lines[0] && lines[0].length < 60 ? lines[0] : null;

  for (const line of lines) {
    const normalized = stripDiacritics(line);
    if (TOTAL_KEYWORDS.some((kw) => normalized.includes(kw))) {
      const amount = lastNumberInLine(line);
      if (amount != null) {
        return { amount, description };
      }
    }
  }

  let maxAmount: number | null = null;
  for (const line of lines) {
    const matches = line.match(/\d[\d.,]*\d|\d/g) ?? [];
    for (const m of matches) {
      const n = Number(m.replace(/[.,]/g, ""));
      if (Number.isFinite(n) && n > 0 && (maxAmount == null || n > maxAmount)) {
        maxAmount = n;
      }
    }
  }

  return { amount: maxAmount, description };
}

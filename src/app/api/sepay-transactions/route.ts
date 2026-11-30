import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit, getClientKey } from "@/lib/rate-limit";

const RATE_LIMIT = 10; // lượt / cửa sổ
const RATE_WINDOW_MS = 5 * 60 * 1000; // 5 phút
const PER_PAGE = 50;

import { SyncedTransaction } from "@/lib/sepay-types";

interface SepayTransaction {
  id: string;
  transaction_date: string;
  account_number: string;
  transfer_type: "in" | "out";
  amount_out: number;
  transaction_content: string;
  bank_brand_name: string;
}

export async function POST(req: NextRequest) {
  const rate = checkRateLimit(`sepay-transactions:${getClientKey(req)}`, RATE_LIMIT, RATE_WINDOW_MS);
  if (!rate.allowed) {
    return NextResponse.json(
      { ok: false, message: `Bạn đồng bộ hơi nhanh, thử lại sau ${rate.retryAfterSeconds} giây nhé.` },
      { status: 429 }
    );
  }

  let body: { apiToken?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, message: "Yêu cầu không hợp lệ." }, { status: 400 });
  }

  const apiToken = (body.apiToken ?? "").trim();
  if (!apiToken) {
    return NextResponse.json(
      { ok: false, message: "Chưa có SePay API token. Vào Cài đặt để kết nối SePay." },
      { status: 400 }
    );
  }

  const params = new URLSearchParams({
    transfer_type: "out",
    per_page: String(PER_PAGE),
    transaction_date_sort: "desc",
  });

  try {
    const res = await fetch(`https://userapi.sepay.vn/v2/transactions?${params.toString()}`, {
      headers: {
        Authorization: `Bearer ${apiToken}`,
        "Content-Type": "application/json",
      },
    });

    if (res.status === 401 || res.status === 403) {
      return NextResponse.json(
        { ok: false, message: "SePay API token không hợp lệ hoặc đã hết hạn." },
        { status: 401 }
      );
    }
    if (!res.ok) {
      console.error("SePay API error:", res.status, await res.text());
      return NextResponse.json(
        { ok: false, message: "Không lấy được giao dịch từ SePay lúc này." },
        { status: 502 }
      );
    }

    const json = await res.json();
    const data: SepayTransaction[] = Array.isArray(json?.data) ? json.data : [];

    const transactions: SyncedTransaction[] = data
      .filter((t) => t.transfer_type === "out" && Number(t.amount_out) > 0)
      .map((t) => ({
        id: t.id,
        date: (t.transaction_date || "").slice(0, 10),
        // SePay trả JSON thô, không đảm bảo amount_out luôn là kiểu number
        // (API ngân hàng hay trả số dạng chuỗi để giữ độ chính xác) — ép
        // kiểu tường minh, nếu không mọi phép cộng ngân sách sau này
        // (expenses.reduce) sẽ nối chuỗi thay vì cộng số.
        amount: Number(t.amount_out),
        content: t.transaction_content || `Giao dịch ${t.bank_brand_name}`,
        bankBrandName: t.bank_brand_name,
        accountNumber: t.account_number,
      }));

    return NextResponse.json({ ok: true, transactions });
  } catch (err) {
    console.error("SePay route error:", err);
    return NextResponse.json(
      { ok: false, message: "Không thể kết nối tới SePay." },
      { status: 502 }
    );
  }
}

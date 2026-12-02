import { describe, expect, it } from "vitest";
import { parseReceiptText } from "../ocr-fallback";

describe("parseReceiptText", () => {
  it("lấy số tiền đứng cùng dòng với nhãn 'Tổng cộng'", () => {
    const text = "CỬA HÀNG VLXD AN PHÚ\nXi măng: 50.000\nCát: 30.000\nTổng cộng: 150.000đ\n";
    expect(parseReceiptText(text)).toEqual({ amount: 150000, description: "CỬA HÀNG VLXD AN PHÚ" });
  });

  it("không phân biệt dấu khi so khớp nhãn (vd 'TONG TIEN')", () => {
    const text = "SIEU THI VLXD\nTONG TIEN THANH TOAN: 2,345,000\n";
    expect(parseReceiptText(text).amount).toBe(2345000);
  });

  it("không có nhãn nào khớp thì lấy số lớn nhất trong text", () => {
    const text = "Hóa đơn bán hàng\nSố lượng: 5\nĐơn giá: 20000\nThành tiền chưa ghi rõ\n500000\n";
    expect(parseReceiptText(text).amount).toBe(500000);
  });

  it("text rỗng thì trả amount null", () => {
    expect(parseReceiptText("")).toEqual({ amount: null, description: null });
  });

  it("dòng đầu quá dài thì không dùng làm mô tả", () => {
    const longLine = "x".repeat(80);
    const text = `${longLine}\nTổng cộng 99.000\n`;
    expect(parseReceiptText(text).description).toBeNull();
  });
});

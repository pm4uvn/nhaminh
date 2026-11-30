import { getSupabaseClient } from "./supabase-client";

/** Khớp với check constraint steel_products.category trong STEEL_SUPABASE_FULL_IMPORT.sql. */
export type SteelCategory = "coil" | "rebar" | "threaded_rebar" | "round_bar" | "angle";

/** Khớp với check constraint steel_prices.region_code. */
export type SteelRegion = "HCM" | "NHA_TRANG" | "PHU_QUOC" | "CAN_THO" | "DA_NANG";

export const STEEL_CATEGORY_LABELS: Record<SteelCategory, string> = {
  coil: "Thép cuộn",
  rebar: "Thép thanh vằn",
  threaded_rebar: "Thép gân ren",
  round_bar: "Thép tròn trơn",
  angle: "Thép góc",
};

export const STEEL_REGION_LABELS: Record<SteelRegion, string> = {
  HCM: "TP. Hồ Chí Minh",
  NHA_TRANG: "Nha Trang",
  PHU_QUOC: "Phú Quốc",
  CAN_THO: "Cần Thơ",
  DA_NANG: "Đà Nẵng",
};

export interface SteelBrand {
  code: string;
  name: string;
  legalName?: string;
}

/** 1 dòng = 1 cỡ (hoặc khoảng cỡ) của 1 sản phẩm, tại 1 khu vực — map thẳng từ view v_steel_catalog_prices. */
export interface SteelCatalogRow {
  variantCode: string;
  sizeLabel: string;
  variantKind: "diameter" | "angle" | "range";
  productCode: string;
  category: SteelCategory;
  grade?: string;
  technicalStandard?: string;
  sizeDescription: string;
  brandCode: string;
  brandName: string;
  regionCode: SteelRegion;
  priceVndPerTon: number;
  changePercent?: number;
  verificationStatus: "transcribed" | "verified";
  priceDocumentCode: string;
  issuedOn?: string;
  validFrom?: string;
  isVatIncluded: boolean;
  priceBasis?: string;
  validationNote?: string;
}

export async function listSteelBrands(): Promise<SteelBrand[]> {
  const supabase = getSupabaseClient();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("steel_brands")
    .select("code, name, legal_name")
    .order("name");
  if (error || !data) return [];
  return data.map((r) => ({ code: r.code, name: r.name, legalName: r.legal_name ?? undefined }));
}

/**
 * Bảng giá thép (chỉ-đọc, dữ liệu chung toàn hệ thống — không gắn theo
 * ngôi nhà nào, xem public.v_steel_catalog_prices trong
 * STEEL_SUPABASE_FULL_IMPORT.sql). Lọc theo khu vực là bắt buộc để tránh
 * trộn giá của các khu vực khác nhau trong cùng 1 danh sách.
 */
export async function listSteelCatalog(filters: {
  regionCode: SteelRegion;
  brandCode?: string;
  category?: SteelCategory;
}): Promise<SteelCatalogRow[]> {
  const supabase = getSupabaseClient();
  if (!supabase) return [];

  let query = supabase
    .from("v_steel_catalog_prices")
    .select(
      "variant_code, size_label, variant_kind, product_code, category, grade, technical_standard, size_description, brand_code, brand_name, region_code, price_vnd_per_ton, change_percent, verification_status, price_document_code, issued_on, valid_from, is_vat_included, price_basis, validation_note"
    )
    .eq("region_code", filters.regionCode)
    .order("category")
    .order("price_vnd_per_ton");

  if (filters.brandCode) query = query.eq("brand_code", filters.brandCode);
  if (filters.category) query = query.eq("category", filters.category);

  const { data, error } = await query;
  if (error || !data) return [];

  return data.map((r) => ({
    variantCode: r.variant_code,
    sizeLabel: r.size_label,
    variantKind: r.variant_kind,
    productCode: r.product_code,
    category: r.category,
    grade: r.grade ?? undefined,
    technicalStandard: r.technical_standard ?? undefined,
    sizeDescription: r.size_description,
    brandCode: r.brand_code,
    brandName: r.brand_name,
    regionCode: r.region_code,
    priceVndPerTon: Number(r.price_vnd_per_ton),
    changePercent: r.change_percent != null ? Number(r.change_percent) : undefined,
    verificationStatus: r.verification_status,
    priceDocumentCode: r.price_document_code,
    issuedOn: r.issued_on ?? undefined,
    validFrom: r.valid_from ?? undefined,
    isVatIncluded: !!r.is_vat_included,
    priceBasis: r.price_basis ?? undefined,
    validationNote: r.validation_note ?? undefined,
  }));
}

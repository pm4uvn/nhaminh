import { getSupabaseClient } from "./supabase-client";

/** 1 dòng = 1 mức giá tại 1 nguồn/khu vực — map thẳng từ view v_roofing_price_database. */
export interface RoofingCatalogRow {
  priceId: string;
  productId: string;
  brand?: string;
  categoryName?: string;
  productName: string;
  specification?: string;
  thicknessMm?: number;
  widthMm?: number;
  coatingCode?: string;
  unit: string;
  technicalStandard?: string;
  manufacturer?: string;
  origin?: string;
  priceExVatVnd: number;
  priceIncVatVnd?: number;
  province?: string;
  district?: string;
  effectiveDate?: string;
  commercialTerms?: string;
  transport?: string;
  notes?: string;
  sourceFilename: string;
  dataStatus?: string;
}

export async function listRoofingCoatingCodes(): Promise<string[]> {
  const supabase = getSupabaseClient();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("roofing_products")
    .select("coating_code")
    .order("coating_code");
  if (error || !data) return [];
  return Array.from(new Set(data.map((r) => r.coating_code as string).filter(Boolean)));
}

/**
 * Bảng giá vật liệu lợp (chỉ-đọc, dữ liệu chung toàn hệ thống — xem
 * public.v_roofing_price_database trong NhaMinh_Roofing_Supabase_Import.sql).
 * Hiện chỉ có nguồn tôn lạnh Pomina, nên lọc theo mã lớp phủ (coating_code)
 * ở tầng server, tìm theo tên/quy cách ở tầng client.
 */
export async function listRoofingCatalog(filters: {
  coatingCode?: string;
}): Promise<RoofingCatalogRow[]> {
  const supabase = getSupabaseClient();
  if (!supabase) return [];

  let query = supabase
    .from("v_roofing_price_database")
    .select(
      "price_id, product_id, brand, category_name, product_name, specification, thickness_mm, width_mm, coating_code, unit, technical_standard, manufacturer, origin, price_ex_vat_vnd, price_inc_vat_vnd, province, district, effective_date, commercial_terms, transport, notes, source_filename, data_status"
    )
    .order("product_name")
    .order("thickness_mm");

  if (filters.coatingCode) query = query.eq("coating_code", filters.coatingCode);

  const { data, error } = await query;
  if (error || !data) return [];

  return data.map((r) => ({
    priceId: r.price_id,
    productId: r.product_id,
    brand: r.brand ?? undefined,
    categoryName: r.category_name ?? undefined,
    productName: r.product_name,
    specification: r.specification ?? undefined,
    thicknessMm: r.thickness_mm != null ? Number(r.thickness_mm) : undefined,
    widthMm: r.width_mm ?? undefined,
    coatingCode: r.coating_code ?? undefined,
    unit: r.unit,
    technicalStandard: r.technical_standard ?? undefined,
    manufacturer: r.manufacturer ?? undefined,
    origin: r.origin ?? undefined,
    priceExVatVnd: Number(r.price_ex_vat_vnd),
    priceIncVatVnd: r.price_inc_vat_vnd != null ? Number(r.price_inc_vat_vnd) : undefined,
    province: r.province ?? undefined,
    district: r.district ?? undefined,
    effectiveDate: r.effective_date ?? undefined,
    commercialTerms: r.commercial_terms ?? undefined,
    transport: r.transport ?? undefined,
    notes: r.notes ?? undefined,
    sourceFilename: r.source_filename,
    dataStatus: r.data_status ?? undefined,
  }));
}

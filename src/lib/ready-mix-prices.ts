import { getSupabaseClient } from "./supabase-client";

/** 1 dòng = 1 mức giá tại 1 nguồn — map thẳng từ view v_ready_mix_price_database. */
export interface ReadyMixCatalogRow {
  priceId: string;
  productId: string;
  brand: string;
  productName: string;
  grade: string;
  gradeNumber: number;
  slumpMm?: number;
  slumpToleranceMm?: number;
  strengthAgeDays?: number;
  technicalStandard?: string;
  specification?: string;
  unit: string;
  priceExVatVnd: number;
  priceIncVatVnd?: number;
  region?: string;
  deliveryTerms?: string;
  transportRadiusKm?: number;
  effectiveDate?: string;
  sourceFilename: string;
  dataStatus?: string;
}

export async function listReadyMixBrands(): Promise<string[]> {
  const supabase = getSupabaseClient();
  if (!supabase) return [];
  const { data, error } = await supabase.from("ready_mix_products").select("brand").order("brand");
  if (error || !data) return [];
  return Array.from(new Set(data.map((r) => r.brand as string).filter(Boolean)));
}

/**
 * Bảng giá bê tông thương phẩm (chỉ-đọc, dữ liệu chung toàn hệ thống — xem
 * public.v_ready_mix_price_database trong NhaMinh_Ready_Mix_Concrete_Supabase_Import.sql).
 * Lọc theo thương hiệu (brand) ở tầng server, tìm theo tên/mác ở tầng client.
 * Không gồm bảng phụ thu theo khu vực giao hàng (ready_mix_delivery_surcharges).
 */
export async function listReadyMixCatalog(filters: { brand?: string }): Promise<ReadyMixCatalogRow[]> {
  const supabase = getSupabaseClient();
  if (!supabase) return [];

  let query = supabase
    .from("v_ready_mix_price_database")
    .select(
      "price_id, product_id, brand, product_name, grade, grade_number, slump_mm, slump_tolerance_mm, strength_age_days, technical_standard, specification, unit, price_ex_vat_vnd, price_inc_vat_vnd, region, delivery_terms, transport_radius_km, effective_date, source_filename, data_status"
    )
    .order("brand")
    .order("grade_number");

  if (filters.brand) query = query.eq("brand", filters.brand);

  const { data, error } = await query;
  if (error || !data) return [];

  return data.map((r) => ({
    priceId: r.price_id,
    productId: r.product_id,
    brand: r.brand,
    productName: r.product_name,
    grade: r.grade,
    gradeNumber: r.grade_number,
    slumpMm: r.slump_mm ?? undefined,
    slumpToleranceMm: r.slump_tolerance_mm ?? undefined,
    strengthAgeDays: r.strength_age_days ?? undefined,
    technicalStandard: r.technical_standard ?? undefined,
    specification: r.specification ?? undefined,
    unit: r.unit,
    priceExVatVnd: Number(r.price_ex_vat_vnd),
    priceIncVatVnd: r.price_inc_vat_vnd != null ? Number(r.price_inc_vat_vnd) : undefined,
    region: r.region ?? undefined,
    deliveryTerms: r.delivery_terms ?? undefined,
    transportRadiusKm: r.transport_radius_km ?? undefined,
    effectiveDate: r.effective_date ?? undefined,
    sourceFilename: r.source_filename,
    dataStatus: r.data_status ?? undefined,
  }));
}

import { getSupabaseClient } from "./supabase-client";

/** 1 dòng = 1 mức giá tại 1 nguồn — map thẳng từ view v_plastic_pipe_price_database. */
export interface PlasticPipeCatalogRow {
  priceId: string;
  productId: string;
  brand: string;
  productName: string;
  productFamily: string;
  specification?: string;
  diameterMm?: number;
  wallThicknessMm?: number;
  pressureRaw?: string;
  lengthM?: number;
  technicalStandard?: string;
  unit: string;
  priceExVatVnd: number;
  priceIncVatVnd?: number;
  region?: string;
  effectiveDate?: string;
  transportTerms?: string;
  sourceFilename: string;
  dataStatus?: string;
}

export async function listPlasticPipeBrands(): Promise<string[]> {
  const supabase = getSupabaseClient();
  if (!supabase) return [];
  const { data, error } = await supabase.from("plastic_pipe_products").select("brand").order("brand");
  if (error || !data) return [];
  return Array.from(new Set(data.map((r) => r.brand as string).filter(Boolean)));
}

/**
 * Bảng giá ống nhựa (chỉ-đọc, dữ liệu chung toàn hệ thống — xem
 * public.v_plastic_pipe_price_database trong NhaMinh_Plastic_Pipes_Supabase_Import.sql).
 * Dữ liệu chỉ trích xuất trang đầu bảng giá của mỗi nguồn (partial import).
 * Lọc theo thương hiệu (brand) ở tầng server, tìm theo tên/quy cách ở tầng
 * client.
 */
export async function listPlasticPipeCatalog(filters: {
  brand?: string;
}): Promise<PlasticPipeCatalogRow[]> {
  const supabase = getSupabaseClient();
  if (!supabase) return [];

  let query = supabase
    .from("v_plastic_pipe_price_database")
    .select(
      "price_id, product_id, brand, product_name, product_family, specification, diameter_mm, wall_thickness_mm, pressure_raw, length_m, technical_standard, unit, price_ex_vat_vnd, price_inc_vat_vnd, region, effective_date, transport_terms, source_filename, data_status"
    )
    .order("brand")
    .order("diameter_mm");

  if (filters.brand) query = query.eq("brand", filters.brand);

  const { data, error } = await query;
  if (error || !data) return [];

  return data.map((r) => ({
    priceId: r.price_id,
    productId: r.product_id,
    brand: r.brand,
    productName: r.product_name,
    productFamily: r.product_family,
    specification: r.specification ?? undefined,
    diameterMm: r.diameter_mm != null ? Number(r.diameter_mm) : undefined,
    wallThicknessMm: r.wall_thickness_mm != null ? Number(r.wall_thickness_mm) : undefined,
    pressureRaw: r.pressure_raw ?? undefined,
    lengthM: r.length_m != null ? Number(r.length_m) : undefined,
    technicalStandard: r.technical_standard ?? undefined,
    unit: r.unit,
    priceExVatVnd: Number(r.price_ex_vat_vnd),
    priceIncVatVnd: r.price_inc_vat_vnd != null ? Number(r.price_inc_vat_vnd) : undefined,
    region: r.region ?? undefined,
    effectiveDate: r.effective_date ?? undefined,
    transportTerms: r.transport_terms ?? undefined,
    sourceFilename: r.source_filename,
    dataStatus: r.data_status ?? undefined,
  }));
}

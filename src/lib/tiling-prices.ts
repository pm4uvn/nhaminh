import { getSupabaseClient } from "./supabase-client";

/** 1 dòng = 1 mức giá tại 1 khu vực/nguồn — map thẳng từ view v_tiling_price_database. */
export interface TilingCatalogRow {
  priceId: string;
  productId: string;
  brand?: string;
  categoryName?: string;
  productName: string;
  specification?: string;
  dimension1Mm?: number;
  dimension2Mm?: number;
  thicknessMm?: number;
  surface?: string;
  unit: string;
  region: string;
  priceExVatVnd: number;
  priceIncVatVnd?: number;
  changeRatio?: number;
  effectiveDate?: string;
  commercialTerms?: string;
  transport?: string;
  sourceFilename: string;
  dataStatus?: string;
}

export async function listTilingBrands(): Promise<string[]> {
  const supabase = getSupabaseClient();
  if (!supabase) return [];
  const { data, error } = await supabase.from("tiling_products").select("brand").order("brand");
  if (error || !data) return [];
  return Array.from(new Set(data.map((r) => r.brand as string).filter(Boolean)));
}

/**
 * Bảng giá vật liệu ốp lát (chỉ-đọc, dữ liệu chung toàn hệ thống — xem
 * public.v_tiling_price_database trong NhaMinh_Tiling_Supabase_Import.sql).
 * Lọc theo thương hiệu/nhóm sản phẩm ở tầng server, tìm theo tên/quy cách ở
 * tầng client.
 */
export async function listTilingCatalog(filters: {
  brand?: string;
  categoryName?: string;
}): Promise<TilingCatalogRow[]> {
  const supabase = getSupabaseClient();
  if (!supabase) return [];

  let query = supabase
    .from("v_tiling_price_database")
    .select(
      "price_id, product_id, brand, category_name, product_name, specification, dimension_1_mm, dimension_2_mm, thickness_mm, surface, unit, region, price_ex_vat_vnd, price_inc_vat_vnd, change_ratio, effective_date, commercial_terms, transport, source_filename, data_status"
    )
    .order("brand")
    .order("product_name");

  if (filters.brand) query = query.eq("brand", filters.brand);
  if (filters.categoryName) query = query.eq("category_name", filters.categoryName);

  const { data, error } = await query;
  if (error || !data) return [];

  return data.map((r) => ({
    priceId: r.price_id,
    productId: r.product_id,
    brand: r.brand ?? undefined,
    categoryName: r.category_name ?? undefined,
    productName: r.product_name,
    specification: r.specification ?? undefined,
    dimension1Mm: r.dimension_1_mm ?? undefined,
    dimension2Mm: r.dimension_2_mm ?? undefined,
    thicknessMm: r.thickness_mm != null ? Number(r.thickness_mm) : undefined,
    surface: r.surface ?? undefined,
    unit: r.unit,
    region: r.region,
    priceExVatVnd: Number(r.price_ex_vat_vnd),
    priceIncVatVnd: r.price_inc_vat_vnd != null ? Number(r.price_inc_vat_vnd) : undefined,
    changeRatio: r.change_ratio != null ? Number(r.change_ratio) : undefined,
    effectiveDate: r.effective_date ?? undefined,
    commercialTerms: r.commercial_terms ?? undefined,
    transport: r.transport ?? undefined,
    sourceFilename: r.source_filename,
    dataStatus: r.data_status ?? undefined,
  }));
}

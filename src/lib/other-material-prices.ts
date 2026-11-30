import { getSupabaseClient } from "./supabase-client";

/** 1 dòng = 1 mức giá tại 1 nguồn — map thẳng từ view v_other_material_price_database. */
export interface OtherMaterialCatalogRow {
  priceId: string;
  productId: string;
  brand: string;
  productName: string;
  categoryName?: string;
  sourceCategory?: string;
  specification?: string;
  technicalStandard?: string;
  manufacturer?: string;
  origin?: string;
  unit?: string;
  priceExVatVnd: number;
  priceIncVatVnd?: number;
  region?: string;
  effectiveDate?: string;
  commercialTerms?: string;
  transportTerms?: string;
  sourceFilename: string;
  dataStatus?: string;
}

export async function listOtherMaterialBrands(): Promise<string[]> {
  const supabase = getSupabaseClient();
  if (!supabase) return [];
  const { data, error } = await supabase.from("other_material_products").select("brand").order("brand");
  if (error || !data) return [];
  return Array.from(new Set(data.map((r) => r.brand as string).filter(Boolean)));
}

/**
 * Bảng giá vật liệu khác (chỉ-đọc, dữ liệu chung toàn hệ thống — xem
 * public.v_other_material_price_database trong
 * NhaMinh_Other_Materials_Supabase_Import.sql). Nhóm tổng hợp các vật liệu
 * chưa có danh mục riêng (hố ga SIGEN, phụ gia Bestmix, cấu kiện đúc sẵn
 * Busadco, GPS Việt Nam, Indecons Vina...). Lọc theo thương hiệu (brand) ở
 * tầng server, tìm theo tên/quy cách ở tầng client.
 */
export async function listOtherMaterialCatalog(filters: {
  brand?: string;
}): Promise<OtherMaterialCatalogRow[]> {
  const supabase = getSupabaseClient();
  if (!supabase) return [];

  let query = supabase
    .from("v_other_material_price_database")
    .select(
      "price_id, product_id, brand, product_name, category_name, source_category, specification, technical_standard, manufacturer, origin, unit, price_ex_vat_vnd, price_inc_vat_vnd, region, effective_date, commercial_terms, transport_terms, source_filename, data_status"
    )
    .order("brand")
    .order("product_name");

  if (filters.brand) query = query.eq("brand", filters.brand);

  const { data, error } = await query;
  if (error || !data) return [];

  return data.map((r) => ({
    priceId: r.price_id,
    productId: r.product_id,
    brand: r.brand,
    productName: r.product_name,
    categoryName: r.category_name ?? undefined,
    sourceCategory: r.source_category ?? undefined,
    specification: r.specification ?? undefined,
    technicalStandard: r.technical_standard ?? undefined,
    manufacturer: r.manufacturer ?? undefined,
    origin: r.origin ?? undefined,
    unit: r.unit ?? undefined,
    priceExVatVnd: Number(r.price_ex_vat_vnd),
    priceIncVatVnd: r.price_inc_vat_vnd != null ? Number(r.price_inc_vat_vnd) : undefined,
    region: r.region ?? undefined,
    effectiveDate: r.effective_date ?? undefined,
    commercialTerms: r.commercial_terms ?? undefined,
    transportTerms: r.transport_terms ?? undefined,
    sourceFilename: r.source_filename,
    dataStatus: r.data_status ?? undefined,
  }));
}

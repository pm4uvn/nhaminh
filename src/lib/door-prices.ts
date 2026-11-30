import { getSupabaseClient } from "./supabase-client";

/** 1 dòng = 1 mức giá tại 1 nguồn — map thẳng từ view v_door_price_database. */
export interface DoorCatalogRow {
  priceId: string;
  productId: string;
  brand: string;
  productName: string;
  productFamily: string;
  specification?: string;
  profileSystem?: string;
  technicalStandard?: string;
  manufacturer?: string;
  origin?: string;
  unit?: string;
  priceExVatVnd: number;
  priceIncVatVnd?: number;
  region: string;
  effectiveDate?: string;
  commercialTerms?: string;
  transportTerms?: string;
  sourceFilename: string;
  dataStatus?: string;
}

export async function listDoorBrands(): Promise<string[]> {
  const supabase = getSupabaseClient();
  if (!supabase) return [];
  const { data, error } = await supabase.from("door_products").select("brand").order("brand");
  if (error || !data) return [];
  return Array.from(new Set(data.map((r) => r.brand as string).filter(Boolean)));
}

/**
 * Bảng giá cửa (chỉ-đọc, dữ liệu chung toàn hệ thống — xem
 * public.v_door_price_database trong NhaMinh_Doors_Supabase_Import.sql).
 * Lọc theo thương hiệu (brand) ở tầng server, tìm theo tên/quy cách ở tầng
 * client.
 */
export async function listDoorCatalog(filters: { brand?: string }): Promise<DoorCatalogRow[]> {
  const supabase = getSupabaseClient();
  if (!supabase) return [];

  let query = supabase
    .from("v_door_price_database")
    .select(
      "price_id, product_id, brand, product_name, product_family, specification, profile_system, technical_standard, manufacturer, origin, unit, price_ex_vat_vnd, price_inc_vat_vnd, region, effective_date, commercial_terms, transport_terms, source_filename, data_status"
    )
    .order("brand")
    .order("product_family");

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
    profileSystem: r.profile_system ?? undefined,
    technicalStandard: r.technical_standard ?? undefined,
    manufacturer: r.manufacturer ?? undefined,
    origin: r.origin ?? undefined,
    unit: r.unit ?? undefined,
    priceExVatVnd: Number(r.price_ex_vat_vnd),
    priceIncVatVnd: r.price_inc_vat_vnd != null ? Number(r.price_inc_vat_vnd) : undefined,
    region: r.region,
    effectiveDate: r.effective_date ?? undefined,
    commercialTerms: r.commercial_terms ?? undefined,
    transportTerms: r.transport_terms ?? undefined,
    sourceFilename: r.source_filename,
    dataStatus: r.data_status ?? undefined,
  }));
}

import { getSupabaseClient } from "./supabase-client";

/** 1 dòng = 1 mức giá tại 1 nguồn — map thẳng từ view v_asphalt_price_database. */
export interface AsphaltCatalogRow {
  priceId: string;
  productId: string;
  brand: string;
  productName: string;
  productFamily: string;
  sourceCategory?: string;
  specification?: string;
  technicalStandard?: string;
  manufacturer?: string;
  origin?: string;
  unit: string;
  priceExVatVnd: number;
  priceIncVatVnd?: number;
  previousPriceExVatVnd?: number;
  changePercent?: number;
  region?: string;
  deliveryTerms?: string;
  transportIncluded?: boolean;
  effectiveDate?: string;
  sourceFilename: string;
  dataStatus?: string;
}

export async function listAsphaltBrands(): Promise<string[]> {
  const supabase = getSupabaseClient();
  if (!supabase) return [];
  const { data, error } = await supabase.from("asphalt_products").select("brand").order("brand");
  if (error || !data) return [];
  return Array.from(new Set(data.map((r) => r.brand as string).filter(Boolean)));
}

/**
 * Bảng giá bê tông nhựa nóng (chỉ-đọc, dữ liệu chung toàn hệ thống — xem
 * public.v_asphalt_price_database trong NhaMinh_Asphalt_Supabase_Import.sql).
 * Lọc theo thương hiệu (brand) ở tầng server, tìm theo tên/quy cách ở tầng
 * client. Không gồm bảng phụ thu vận chuyển theo khu vực (asphalt_transport_rates).
 */
export async function listAsphaltCatalog(filters: { brand?: string }): Promise<AsphaltCatalogRow[]> {
  const supabase = getSupabaseClient();
  if (!supabase) return [];

  let query = supabase
    .from("v_asphalt_price_database")
    .select(
      "price_id, product_id, brand, product_name, product_family, source_category, specification, technical_standard, manufacturer, origin, unit, price_ex_vat_vnd, price_inc_vat_vnd, previous_price_ex_vat_vnd, change_percent, region, delivery_terms, transport_included, effective_date, source_filename, data_status"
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
    sourceCategory: r.source_category ?? undefined,
    specification: r.specification ?? undefined,
    technicalStandard: r.technical_standard ?? undefined,
    manufacturer: r.manufacturer ?? undefined,
    origin: r.origin ?? undefined,
    unit: r.unit,
    priceExVatVnd: Number(r.price_ex_vat_vnd),
    priceIncVatVnd: r.price_inc_vat_vnd != null ? Number(r.price_inc_vat_vnd) : undefined,
    previousPriceExVatVnd:
      r.previous_price_ex_vat_vnd != null ? Number(r.previous_price_ex_vat_vnd) : undefined,
    changePercent: r.change_percent != null ? Number(r.change_percent) : undefined,
    region: r.region ?? undefined,
    deliveryTerms: r.delivery_terms ?? undefined,
    transportIncluded: r.transport_included ?? undefined,
    effectiveDate: r.effective_date ?? undefined,
    sourceFilename: r.source_filename,
    dataStatus: r.data_status ?? undefined,
  }));
}

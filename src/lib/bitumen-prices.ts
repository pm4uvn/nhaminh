import { getSupabaseClient } from "./supabase-client";

/** 1 dòng = 1 mức giá tại 1 nguồn — map thẳng từ view v_bitumen_price_database. */
export interface BitumenCatalogRow {
  priceId: string;
  productId: string;
  brand: string;
  productName: string;
  productFamily: string;
  specification?: string;
  technicalStandard?: string;
  manufacturer?: string;
  origin?: string;
  unit: string;
  priceExVatVnd: number;
  priceIncVatVnd?: number;
  pricePerKgExVatVnd?: number;
  previousPriceExVatVnd?: number;
  changePercent?: number;
  region?: string;
  effectiveDate?: string;
  commercialTerms?: string;
  transportTerms?: string;
  deliveryLocation?: string;
  sourceFilename: string;
  dataStatus?: string;
}

export async function listBitumenProductFamilies(): Promise<string[]> {
  const supabase = getSupabaseClient();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("bitumen_products")
    .select("product_family")
    .order("product_family");
  if (error || !data) return [];
  return Array.from(new Set(data.map((r) => r.product_family as string).filter(Boolean)));
}

/**
 * Bảng giá nhựa đường, nhũ tương (chỉ-đọc, dữ liệu chung toàn hệ thống — xem
 * public.v_bitumen_price_database trong NhaMinh_Bitumen_Emulsion_Supabase_Import.sql).
 * Lọc theo nhóm sản phẩm (product_family) ở tầng server, tìm theo tên/quy
 * cách ở tầng client.
 */
export async function listBitumenCatalog(filters: {
  productFamily?: string;
}): Promise<BitumenCatalogRow[]> {
  const supabase = getSupabaseClient();
  if (!supabase) return [];

  let query = supabase
    .from("v_bitumen_price_database")
    .select(
      "price_id, product_id, brand, product_name, product_family, specification, technical_standard, manufacturer, origin, unit, price_ex_vat_vnd, price_inc_vat_vnd, price_per_kg_ex_vat_vnd, previous_price_ex_vat_vnd, change_percent, region, effective_date, commercial_terms, transport_terms, delivery_location, source_filename, data_status"
    )
    .order("brand")
    .order("product_family");

  if (filters.productFamily) query = query.eq("product_family", filters.productFamily);

  const { data, error } = await query;
  if (error || !data) return [];

  return data.map((r) => ({
    priceId: r.price_id,
    productId: r.product_id,
    brand: r.brand,
    productName: r.product_name,
    productFamily: r.product_family,
    specification: r.specification ?? undefined,
    technicalStandard: r.technical_standard ?? undefined,
    manufacturer: r.manufacturer ?? undefined,
    origin: r.origin ?? undefined,
    unit: r.unit,
    priceExVatVnd: Number(r.price_ex_vat_vnd),
    priceIncVatVnd: r.price_inc_vat_vnd != null ? Number(r.price_inc_vat_vnd) : undefined,
    pricePerKgExVatVnd: r.price_per_kg_ex_vat_vnd != null ? Number(r.price_per_kg_ex_vat_vnd) : undefined,
    previousPriceExVatVnd:
      r.previous_price_ex_vat_vnd != null ? Number(r.previous_price_ex_vat_vnd) : undefined,
    changePercent: r.change_percent != null ? Number(r.change_percent) : undefined,
    region: r.region ?? undefined,
    effectiveDate: r.effective_date ?? undefined,
    commercialTerms: r.commercial_terms ?? undefined,
    transportTerms: r.transport_terms ?? undefined,
    deliveryLocation: r.delivery_location ?? undefined,
    sourceFilename: r.source_filename,
    dataStatus: r.data_status ?? undefined,
  }));
}

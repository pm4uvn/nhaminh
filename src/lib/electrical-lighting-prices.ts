import { getSupabaseClient } from "./supabase-client";

/** 1 dòng = 1 mức giá tại 1 nguồn — map thẳng từ view v_electrical_lighting_price_database. */
export interface ElectricalLightingCatalogRow {
  priceId: string;
  productId: string;
  brand: string;
  productName: string;
  productFamily?: string;
  specification?: string;
  technicalStandard?: string;
  manufacturer?: string;
  origin?: string;
  unit?: string;
  priceExVatVnd: number;
  priceIncVatVnd?: number;
  region?: string;
  effectiveDate?: string;
  transportTerms?: string;
  sourceFilename: string;
  dataStatus?: string;
}

export async function listElectricalLightingBrands(): Promise<string[]> {
  const supabase = getSupabaseClient();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("electrical_lighting_products")
    .select("brand")
    .order("brand");
  if (error || !data) return [];
  return Array.from(new Set(data.map((r) => r.brand as string).filter(Boolean)));
}

/**
 * Bảng giá bóng đèn, phụ kiện điện (chỉ-đọc, dữ liệu chung toàn hệ thống —
 * xem public.v_electrical_lighting_lighting_prices trong
 * NhaMinh_Electrical_Lighting_Supabase_Import.sql). Dùng view đã loại các
 * nhóm không thuộc chiếu sáng/phụ kiện (tủ điện chiếu sáng, hộp nối cáp,
 * khác). Lọc theo thương hiệu (brand) ở tầng server, tìm theo tên/quy cách
 * ở tầng client.
 */
export async function listElectricalLightingCatalog(filters: {
  brand?: string;
}): Promise<ElectricalLightingCatalogRow[]> {
  const supabase = getSupabaseClient();
  if (!supabase) return [];

  let query = supabase
    .from("v_electrical_lighting_lighting_prices")
    .select(
      "price_id, product_id, brand, product_name, product_family, specification, technical_standard, manufacturer, origin, unit, price_ex_vat_vnd, price_inc_vat_vnd, region, effective_date, transport_terms, source_filename, data_status"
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
    productFamily: r.product_family ?? undefined,
    specification: r.specification ?? undefined,
    technicalStandard: r.technical_standard ?? undefined,
    manufacturer: r.manufacturer ?? undefined,
    origin: r.origin ?? undefined,
    unit: r.unit ?? undefined,
    priceExVatVnd: Number(r.price_ex_vat_vnd),
    priceIncVatVnd: r.price_inc_vat_vnd != null ? Number(r.price_inc_vat_vnd) : undefined,
    region: r.region ?? undefined,
    effectiveDate: r.effective_date ?? undefined,
    transportTerms: r.transport_terms ?? undefined,
    sourceFilename: r.source_filename,
    dataStatus: r.data_status ?? undefined,
  }));
}

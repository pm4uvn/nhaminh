import { getSupabaseClient } from "./supabase-client";

/** 1 dòng = 1 mức giá tại 1 nguồn — map thẳng từ view v_paint_price_database. */
export interface PaintCatalogRow {
  priceId: string;
  productId: string;
  brand: string;
  productName: string;
  productFamily?: string;
  specification?: string;
  technicalStandard?: string;
  manufacturer?: string;
  origin?: string;
  unit: string;
  packageQuantity?: number;
  packageUnit?: string;
  priceExVatVnd: number;
  priceIncVatVnd?: number;
  region?: string;
  effectiveDate?: string;
  deliveryTerms?: string;
  sourceFilename: string;
  dataStatus?: string;
}

export async function listPaintBrands(): Promise<string[]> {
  const supabase = getSupabaseClient();
  if (!supabase) return [];
  const { data, error } = await supabase.from("paint_products").select("brand").order("brand");
  if (error || !data) return [];
  return Array.from(new Set(data.map((r) => r.brand as string).filter(Boolean)));
}

/**
 * Bảng giá sơn, bột bả các loại (chỉ-đọc, dữ liệu chung toàn hệ thống — xem
 * public.v_paint_price_database trong NhaMinh_Paint_Putty_Supabase_Import.sql).
 * Lọc theo thương hiệu (brand) ở tầng server, tìm theo tên/quy cách ở tầng
 * client.
 */
export async function listPaintCatalog(filters: { brand?: string }): Promise<PaintCatalogRow[]> {
  const supabase = getSupabaseClient();
  if (!supabase) return [];

  let query = supabase
    .from("v_paint_price_database")
    .select(
      "price_id, product_id, brand, product_name, product_family, specification, technical_standard, manufacturer, origin, unit, package_quantity, package_unit, price_ex_vat_vnd, price_inc_vat_vnd, region, effective_date, delivery_terms, source_filename, data_status"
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
    unit: r.unit,
    packageQuantity: r.package_quantity != null ? Number(r.package_quantity) : undefined,
    packageUnit: r.package_unit ?? undefined,
    priceExVatVnd: Number(r.price_ex_vat_vnd),
    priceIncVatVnd: r.price_inc_vat_vnd != null ? Number(r.price_inc_vat_vnd) : undefined,
    region: r.region ?? undefined,
    effectiveDate: r.effective_date ?? undefined,
    deliveryTerms: r.delivery_terms ?? undefined,
    sourceFilename: r.source_filename,
    dataStatus: r.data_status ?? undefined,
  }));
}

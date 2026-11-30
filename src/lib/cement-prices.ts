import { getSupabaseClient } from "./supabase-client";

export type CementPriceUnit = "bao" | "tấn" | "khác";

/** 1 dòng = 1 mức giá tại 1 nguồn/điểm giao — map thẳng từ view v_cement_price_database. */
export interface CementCatalogRow {
  priceId: string;
  brand: string;
  productName: string;
  grade?: string;
  packaging?: string;
  bagWeightKg?: number;
  priceUnit: CementPriceUnit;
  priceExVatVnd: number;
  priceInclVatVnd?: number;
  pricePerTonExVatVnd?: number;
  pricePerBag50kgExVatVnd?: number;
  shippingIncluded?: string;
  deliveryArea?: string;
  effectiveDate?: string;
  documentDate?: string;
  sourceFilename: string;
  worksheetName: string;
  sourceRow: number;
  sourceStatus?: string;
  dataQualityNotes?: string;
}

export async function listCementBrands(): Promise<string[]> {
  const supabase = getSupabaseClient();
  if (!supabase) return [];
  const { data, error } = await supabase.from("cement_products").select("brand").order("brand");
  if (error || !data) return [];
  return Array.from(new Set(data.map((r) => r.brand as string)));
}

/**
 * Bảng giá xi măng (chỉ-đọc, dữ liệu chung toàn hệ thống, tổng hợp từ nhiều
 * nguồn khác nhau với mức xác minh khác nhau — xem public.v_cement_price_database
 * trong NhaMinh_Cement_Supabase_Import.sql). Không có "khu vực" chuẩn hoá như
 * giá thép — delivery_area là văn bản tự do, lọc theo brand/packaging ở tầng
 * server, lọc theo từ khoá (tên sản phẩm/khu vực) ở client.
 */
export async function listCementCatalog(filters: {
  brand?: string;
  packaging?: string;
}): Promise<CementCatalogRow[]> {
  const supabase = getSupabaseClient();
  if (!supabase) return [];

  let query = supabase
    .from("v_cement_price_database")
    .select(
      "price_id, brand, product_name, grade, packaging, bag_weight_kg, price_unit, price_ex_vat_vnd, price_incl_vat_vnd, price_per_ton_ex_vat_vnd, price_per_bag_50kg_ex_vat_vnd, shipping_included, delivery_area, effective_date, document_date, source_filename, worksheet_name, source_row, source_status, data_quality_notes"
    )
    .order("brand")
    .order("product_name");

  if (filters.brand) query = query.eq("brand", filters.brand);
  if (filters.packaging) query = query.eq("packaging", filters.packaging);

  const { data, error } = await query;
  if (error || !data) return [];

  return data.map((r) => ({
    priceId: r.price_id,
    brand: r.brand,
    productName: r.product_name,
    grade: r.grade ?? undefined,
    packaging: r.packaging ?? undefined,
    bagWeightKg: r.bag_weight_kg ?? undefined,
    priceUnit: r.price_unit,
    priceExVatVnd: Number(r.price_ex_vat_vnd),
    priceInclVatVnd: r.price_incl_vat_vnd != null ? Number(r.price_incl_vat_vnd) : undefined,
    pricePerTonExVatVnd: r.price_per_ton_ex_vat_vnd != null ? Number(r.price_per_ton_ex_vat_vnd) : undefined,
    pricePerBag50kgExVatVnd:
      r.price_per_bag_50kg_ex_vat_vnd != null ? Number(r.price_per_bag_50kg_ex_vat_vnd) : undefined,
    shippingIncluded: r.shipping_included ?? undefined,
    deliveryArea: r.delivery_area ?? undefined,
    effectiveDate: r.effective_date ?? undefined,
    documentDate: r.document_date ?? undefined,
    sourceFilename: r.source_filename,
    worksheetName: r.worksheet_name,
    sourceRow: r.source_row,
    sourceStatus: r.source_status ?? undefined,
    dataQualityNotes: r.data_quality_notes ?? undefined,
  }));
}

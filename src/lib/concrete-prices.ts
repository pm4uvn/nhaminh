import { getSupabaseClient } from "./supabase-client";

/** 1 dòng = 1 mức giá tại 1 nguồn/khu vực — map thẳng từ view v_concrete_price_database. */
export interface ConcreteCatalogRow {
  priceId: string;
  productId: string;
  brand: string;
  productName: string;
  materialGroup?: string;
  materialSubgroup?: string;
  productFamily: string;
  unit: string;
  technicalStandard?: string;
  specification?: string;
  diameterMm?: number;
  loadClass?: string;
  lengthMinM?: number;
  lengthMaxM?: number;
  province?: string;
  comparisonArea?: string;
  effectiveDate?: string;
  priceExVatVnd: number;
  priceIncVatVnd?: number;
  previousPriceExVatVnd?: number;
  changeRatio?: number;
  transportIncluded?: boolean;
  loadingUnloadingIncluded?: boolean;
  documentDate?: string;
  sourceFilename: string;
  dataStatus?: string;
}

export async function listConcreteProductFamilies(): Promise<string[]> {
  const supabase = getSupabaseClient();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("concrete_products")
    .select("product_family")
    .order("product_family");
  if (error || !data) return [];
  return Array.from(new Set(data.map((r) => r.product_family as string).filter(Boolean)));
}

/**
 * Bảng giá ống cống, cọc bê tông (chỉ-đọc, dữ liệu chung toàn hệ thống — xem
 * public.v_concrete_price_database trong
 * NhaMinh_Concrete_Pipes_Piles_Supabase_Import.sql). Lọc theo nhóm sản phẩm
 * (product_family) ở tầng server, tìm theo tên/quy cách ở tầng client.
 */
export async function listConcreteCatalog(filters: {
  productFamily?: string;
}): Promise<ConcreteCatalogRow[]> {
  const supabase = getSupabaseClient();
  if (!supabase) return [];

  let query = supabase
    .from("v_concrete_price_database")
    .select(
      "price_id, product_id, brand, product_name, material_group, material_subgroup, product_family, unit, technical_standard, specification, diameter_mm, load_class, length_min_m, length_max_m, province, comparison_area, effective_date, price_ex_vat_vnd, price_inc_vat_vnd, previous_price_ex_vat_vnd, change_ratio, transport_included, loading_unloading_included, document_date, source_filename, data_status"
    )
    .order("product_family")
    .order("diameter_mm");

  if (filters.productFamily) query = query.eq("product_family", filters.productFamily);

  const { data, error } = await query;
  if (error || !data) return [];

  return data.map((r) => ({
    priceId: r.price_id,
    productId: r.product_id,
    brand: r.brand,
    productName: r.product_name,
    materialGroup: r.material_group ?? undefined,
    materialSubgroup: r.material_subgroup ?? undefined,
    productFamily: r.product_family,
    unit: r.unit,
    technicalStandard: r.technical_standard ?? undefined,
    specification: r.specification ?? undefined,
    diameterMm: r.diameter_mm ?? undefined,
    loadClass: r.load_class ?? undefined,
    lengthMinM: r.length_min_m != null ? Number(r.length_min_m) : undefined,
    lengthMaxM: r.length_max_m != null ? Number(r.length_max_m) : undefined,
    province: r.province ?? undefined,
    comparisonArea: r.comparison_area ?? undefined,
    effectiveDate: r.effective_date ?? undefined,
    priceExVatVnd: Number(r.price_ex_vat_vnd),
    priceIncVatVnd: r.price_inc_vat_vnd != null ? Number(r.price_inc_vat_vnd) : undefined,
    previousPriceExVatVnd:
      r.previous_price_ex_vat_vnd != null ? Number(r.previous_price_ex_vat_vnd) : undefined,
    changeRatio: r.change_ratio != null ? Number(r.change_ratio) : undefined,
    transportIncluded: r.transport_included ?? undefined,
    loadingUnloadingIncluded: r.loading_unloading_included ?? undefined,
    documentDate: r.document_date ?? undefined,
    sourceFilename: r.source_filename,
    dataStatus: r.data_status ?? undefined,
  }));
}

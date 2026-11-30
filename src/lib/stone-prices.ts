import { getSupabaseClient } from "./supabase-client";

/** 1 dòng = 1 mức giá tại 1 nguồn/khu vực — map thẳng từ view v_stone_price_database. */
export interface StoneCatalogRow {
  priceId: string;
  productId: string;
  brand?: string;
  productName: string;
  productFamily?: string;
  specification?: string;
  sizeMinMm?: number;
  sizeMaxMm?: number;
  unit: string;
  priceExVatVnd: number;
  priceIncVatVnd?: number;
  region?: string;
  effectiveDate?: string;
  changeRatio?: number;
  commercialTerms?: string;
  transport?: string;
  transportIncluded?: boolean;
  sourceFilename: string;
  dataStatus?: string;
}

export async function listStoneProductFamilies(): Promise<string[]> {
  const supabase = getSupabaseClient();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("stone_products")
    .select("product_family")
    .order("product_family");
  if (error || !data) return [];
  return Array.from(new Set(data.map((r) => r.product_family as string).filter(Boolean)));
}

/**
 * Bảng giá đá xây dựng và cát nghiền (chỉ-đọc, dữ liệu chung toàn hệ thống —
 * xem public.v_stone_price_database trong NhaMinh_Stone_Supabase_Import.sql).
 * Lọc theo nhóm sản phẩm (product_family) ở tầng server, tìm theo tên/quy
 * cách ở tầng client.
 */
export async function listStoneCatalog(filters: {
  productFamily?: string;
}): Promise<StoneCatalogRow[]> {
  const supabase = getSupabaseClient();
  if (!supabase) return [];

  let query = supabase
    .from("v_stone_price_database")
    .select(
      "price_id, product_id, brand, product_name, product_family, specification, size_min_mm, size_max_mm, unit, price_ex_vat_vnd, price_inc_vat_vnd, region, effective_date, change_ratio, commercial_terms, transport, transport_included, source_filename, data_status"
    )
    .order("product_family")
    .order("product_name");

  if (filters.productFamily) query = query.eq("product_family", filters.productFamily);

  const { data, error } = await query;
  if (error || !data) return [];

  return data.map((r) => ({
    priceId: r.price_id,
    productId: r.product_id,
    brand: r.brand ?? undefined,
    productName: r.product_name,
    productFamily: r.product_family ?? undefined,
    specification: r.specification ?? undefined,
    sizeMinMm: r.size_min_mm != null ? Number(r.size_min_mm) : undefined,
    sizeMaxMm: r.size_max_mm != null ? Number(r.size_max_mm) : undefined,
    unit: r.unit,
    priceExVatVnd: Number(r.price_ex_vat_vnd),
    priceIncVatVnd: r.price_inc_vat_vnd != null ? Number(r.price_inc_vat_vnd) : undefined,
    region: r.region ?? undefined,
    effectiveDate: r.effective_date ?? undefined,
    changeRatio: r.change_ratio != null ? Number(r.change_ratio) : undefined,
    commercialTerms: r.commercial_terms ?? undefined,
    transport: r.transport ?? undefined,
    transportIncluded: r.transport_included ?? undefined,
    sourceFilename: r.source_filename,
    dataStatus: r.data_status ?? undefined,
  }));
}

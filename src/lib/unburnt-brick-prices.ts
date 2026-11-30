import { getSupabaseClient } from "./supabase-client";

/** 1 dòng = 1 mức giá tại 1 nguồn — map thẳng từ view v_unburnt_brick_price_database. */
export interface UnburntBrickCatalogRow {
  priceId: string;
  productId: string;
  brand: string;
  productName: string;
  sourceCategory?: string;
  productFamily: string;
  application: string;
  specification?: string;
  unit: string;
  grade?: string;
  priceExVatVnd: number;
  priceIncVatVnd?: number;
  province?: string;
  district?: string;
  effectiveDate?: string;
  commercialTerms?: string;
  transport?: string;
  transportIncluded?: boolean;
  sourceFilename: string;
  dataStatus?: string;
}

export const APPLICATION_LABELS: Record<string, string> = {
  masonry: "Gạch xây",
  paving: "Gạch lát, ốp",
};

export async function listUnburntBrickFamilies(): Promise<string[]> {
  const supabase = getSupabaseClient();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("unburnt_brick_products")
    .select("product_family")
    .order("product_family");
  if (error || !data) return [];
  return Array.from(new Set(data.map((r) => r.product_family as string).filter(Boolean)));
}

/**
 * Bảng giá gạch không nung (chỉ-đọc, dữ liệu chung toàn hệ thống — xem
 * public.v_unburnt_brick_price_database trong
 * NhaMinh_Unburnt_Bricks_Supabase_Import.sql). Lọc theo mục đích sử dụng
 * (application: xây/lát) và nhóm sản phẩm ở tầng server, tìm theo tên/quy
 * cách ở tầng client.
 */
export async function listUnburntBrickCatalog(filters: {
  application?: string;
  productFamily?: string;
}): Promise<UnburntBrickCatalogRow[]> {
  const supabase = getSupabaseClient();
  if (!supabase) return [];

  let query = supabase
    .from("v_unburnt_brick_price_database")
    .select(
      "price_id, product_id, brand, product_name, source_category, product_family, application, specification, unit, grade, price_ex_vat_vnd, price_inc_vat_vnd, province, district, effective_date, commercial_terms, transport, transport_included, source_filename, data_status"
    )
    .order("application")
    .order("product_name");

  if (filters.application) query = query.eq("application", filters.application);
  if (filters.productFamily) query = query.eq("product_family", filters.productFamily);

  const { data, error } = await query;
  if (error || !data) return [];

  return data.map((r) => ({
    priceId: r.price_id,
    productId: r.product_id,
    brand: r.brand,
    productName: r.product_name,
    sourceCategory: r.source_category ?? undefined,
    productFamily: r.product_family,
    application: r.application,
    specification: r.specification ?? undefined,
    unit: r.unit,
    grade: r.grade ?? undefined,
    priceExVatVnd: Number(r.price_ex_vat_vnd),
    priceIncVatVnd: r.price_inc_vat_vnd != null ? Number(r.price_inc_vat_vnd) : undefined,
    province: r.province ?? undefined,
    district: r.district ?? undefined,
    effectiveDate: r.effective_date ?? undefined,
    commercialTerms: r.commercial_terms ?? undefined,
    transport: r.transport ?? undefined,
    transportIncluded: r.transport_included ?? undefined,
    sourceFilename: r.source_filename,
    dataStatus: r.data_status ?? undefined,
  }));
}

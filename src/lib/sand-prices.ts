import { getSupabaseClient } from "./supabase-client";

/** 1 dòng = 1 mức giá tại 1 nguồn/khu vực — map thẳng từ view v_sand_price_database. */
export interface SandCatalogRow {
  priceId: string;
  productId: string;
  brand?: string;
  productName: string;
  productFamily?: string;
  specification?: string;
  unit: string;
  priceExVatVnd: number;
  priceIncVatVnd?: number;
  region?: string;
  effectiveDate?: string;
  commercialTerms?: string;
  transport?: string;
  transportIncluded?: boolean;
  sourceFilename: string;
  dataStatus?: string;
}

/**
 * Bảng giá cát xây dựng (chỉ-đọc, dữ liệu chung toàn hệ thống — xem
 * public.v_sand_price_database trong NhaMinh_Sand_Supabase_Import.sql).
 * Hiện chỉ có 1 sản phẩm (cát nghiền Tân Cang, cùng dữ liệu với nhóm "Đá
 * xây dựng"), tìm theo tên/quy cách ở tầng client.
 */
export async function listSandCatalog(): Promise<SandCatalogRow[]> {
  const supabase = getSupabaseClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("v_sand_price_database")
    .select(
      "price_id, product_id, brand, product_name, product_family, specification, unit, price_ex_vat_vnd, price_inc_vat_vnd, region, effective_date, commercial_terms, transport, transport_included, source_filename, data_status"
    )
    .order("product_name");

  if (error || !data) return [];

  return data.map((r) => ({
    priceId: r.price_id,
    productId: r.product_id,
    brand: r.brand ?? undefined,
    productName: r.product_name,
    productFamily: r.product_family ?? undefined,
    specification: r.specification ?? undefined,
    unit: r.unit,
    priceExVatVnd: Number(r.price_ex_vat_vnd),
    priceIncVatVnd: r.price_inc_vat_vnd != null ? Number(r.price_inc_vat_vnd) : undefined,
    region: r.region ?? undefined,
    effectiveDate: r.effective_date ?? undefined,
    commercialTerms: r.commercial_terms ?? undefined,
    transport: r.transport ?? undefined,
    transportIncluded: r.transport_included ?? undefined,
    sourceFilename: r.source_filename,
    dataStatus: r.data_status ?? undefined,
  }));
}

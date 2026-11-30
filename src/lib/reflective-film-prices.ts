import { getSupabaseClient } from "./supabase-client";

/** 1 dòng = 1 mức giá tại 1 nguồn — map thẳng từ view v_reflective_film_price_database. */
export interface ReflectiveFilmCatalogRow {
  priceId: string;
  productId: string;
  brand: string;
  productName: string;
  productCode: string;
  productFamily?: string;
  color?: string;
  unit: string;
  priceExVatVnd: number;
  priceIncVatVnd?: number;
  region?: string;
  effectiveDate?: string;
  transportIncluded?: boolean;
  minimumDeliveryM2?: number;
  sourceFilename: string;
  dataStatus?: string;
}

/**
 * Bảng giá màng phản quang (chỉ-đọc, dữ liệu chung toàn hệ thống — xem
 * public.v_reflective_film_price_database trong
 * NhaMinh_Reflective_Film_Supabase_Import.sql). Hiện chỉ có 1 thương hiệu
 * (3M qua Đỉnh Phương Nam); tìm theo tên/mã sản phẩm ở tầng client.
 */
export async function listReflectiveFilmCatalog(): Promise<ReflectiveFilmCatalogRow[]> {
  const supabase = getSupabaseClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("v_reflective_film_price_database")
    .select(
      "price_id, product_id, brand, product_name, product_code, product_family, color, unit, price_ex_vat_vnd, price_inc_vat_vnd, region, effective_date, transport_included, minimum_delivery_m2, source_filename, data_status"
    )
    .order("product_code");

  if (error || !data) return [];

  return data.map((r) => ({
    priceId: r.price_id,
    productId: r.product_id,
    brand: r.brand,
    productName: r.product_name,
    productCode: r.product_code,
    productFamily: r.product_family ?? undefined,
    color: r.color ?? undefined,
    unit: r.unit,
    priceExVatVnd: Number(r.price_ex_vat_vnd),
    priceIncVatVnd: r.price_inc_vat_vnd != null ? Number(r.price_inc_vat_vnd) : undefined,
    region: r.region ?? undefined,
    effectiveDate: r.effective_date ?? undefined,
    transportIncluded: r.transport_included ?? undefined,
    minimumDeliveryM2: r.minimum_delivery_m2 != null ? Number(r.minimum_delivery_m2) : undefined,
    sourceFilename: r.source_filename,
    dataStatus: r.data_status ?? undefined,
  }));
}

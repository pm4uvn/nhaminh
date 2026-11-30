import { getSupabaseClient } from "./supabase-client";

/** 1 dòng = 1 mức giá tại 1 nguồn — map thẳng từ view v_geotextile_price_database. */
export interface GeotextileCatalogRow {
  priceId: string;
  productId: string;
  brand: string;
  productName: string;
  model?: string;
  specification?: string;
  tensileStrengthKnM?: number;
  rollWidthM?: number;
  rollLengthM?: number;
  unit: string;
  priceExVatVnd: number;
  cutSurchargeExVatVndPerM2?: number;
  region?: string;
  effectiveDate?: string;
  transportIncluded?: boolean;
  sourceFilename: string;
  dataStatus?: string;
}

/**
 * Bảng giá vải địa kỹ thuật (chỉ-đọc, dữ liệu chung toàn hệ thống — xem
 * public.v_geotextile_price_database trong NhaMinh_Geotextile_Supabase_Import.sql).
 * Hiện chỉ có 1 nhà cung cấp (Polyfelt qua Liên Phát), sắp theo cường độ
 * chịu kéo; tìm theo tên/model ở tầng client.
 */
export async function listGeotextileCatalog(): Promise<GeotextileCatalogRow[]> {
  const supabase = getSupabaseClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("v_geotextile_price_database")
    .select(
      "price_id, product_id, brand, product_name, model, specification, tensile_strength_kn_m, roll_width_m, roll_length_m, unit, price_ex_vat_vnd, cut_surcharge_ex_vat_vnd_per_m2, region, effective_date, transport_included, source_filename, data_status"
    )
    .order("tensile_strength_kn_m");

  if (error || !data) return [];

  return data.map((r) => ({
    priceId: r.price_id,
    productId: r.product_id,
    brand: r.brand,
    productName: r.product_name,
    model: r.model ?? undefined,
    specification: r.specification ?? undefined,
    tensileStrengthKnM: r.tensile_strength_kn_m != null ? Number(r.tensile_strength_kn_m) : undefined,
    rollWidthM: r.roll_width_m != null ? Number(r.roll_width_m) : undefined,
    rollLengthM: r.roll_length_m != null ? Number(r.roll_length_m) : undefined,
    unit: r.unit,
    priceExVatVnd: Number(r.price_ex_vat_vnd),
    cutSurchargeExVatVndPerM2:
      r.cut_surcharge_ex_vat_vnd_per_m2 != null ? Number(r.cut_surcharge_ex_vat_vnd_per_m2) : undefined,
    region: r.region ?? undefined,
    effectiveDate: r.effective_date ?? undefined,
    transportIncluded: r.transport_included ?? undefined,
    sourceFilename: r.source_filename,
    dataStatus: r.data_status ?? undefined,
  }));
}

import { getSupabaseClient } from "./supabase-client";

/** 1 dòng = 1 mức giá tại 1 nguồn/điểm giao — map thẳng từ view v_electrical_cable_price_database. */
export interface ElectricalCableCatalogRow {
  priceId: string;
  productId: string;
  brand: string;
  materialGroup?: string;
  productName: string;
  specification: string;
  technicalStandard?: string;
  manufacturer?: string;
  origin?: string;
  unit: string;
  cableFamily?: string;
  province?: string;
  district?: string;
  effectiveDate?: string;
  priceExVatVnd: number;
  priceInclVatVnd?: number;
  commercialTerms?: string;
  transport?: string;
  notes?: string;
  filenameDate?: string;
  dataStatus?: string;
  sourceFilename: string;
}

export async function listElectricalCableFamilies(): Promise<string[]> {
  const supabase = getSupabaseClient();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("electrical_cable_products")
    .select("cable_family")
    .order("cable_family");
  if (error || !data) return [];
  return Array.from(new Set(data.map((r) => r.cable_family as string).filter(Boolean)));
}

/**
 * Bảng giá dây/cáp điện (chỉ-đọc, dữ liệu chung toàn hệ thống — xem
 * public.v_electrical_cable_price_database trong
 * NhaMinh_Electrical_Cable_Supabase_Import.sql). Hiện chỉ có nguồn CADIVI,
 * nên lọc theo nhóm cáp (cable_family) và tìm theo quy cách ở tầng client.
 */
export async function listElectricalCableCatalog(filters: {
  cableFamily?: string;
}): Promise<ElectricalCableCatalogRow[]> {
  const supabase = getSupabaseClient();
  if (!supabase) return [];

  let query = supabase
    .from("v_electrical_cable_price_database")
    .select(
      "price_id, product_id, brand, material_group, product_name, specification, technical_standard, manufacturer, origin, unit, cable_family, province, district, effective_date, price_ex_vat_vnd, price_inc_vat_vnd, commercial_terms, transport, notes, filename_date, data_status, source_filename"
    )
    .order("cable_family")
    .order("specification");

  if (filters.cableFamily) query = query.eq("cable_family", filters.cableFamily);

  const { data, error } = await query;
  if (error || !data) return [];

  return data.map((r) => ({
    priceId: r.price_id,
    productId: r.product_id,
    brand: r.brand,
    materialGroup: r.material_group ?? undefined,
    productName: r.product_name,
    specification: r.specification,
    technicalStandard: r.technical_standard ?? undefined,
    manufacturer: r.manufacturer ?? undefined,
    origin: r.origin ?? undefined,
    unit: r.unit,
    cableFamily: r.cable_family ?? undefined,
    province: r.province ?? undefined,
    district: r.district ?? undefined,
    effectiveDate: r.effective_date ?? undefined,
    priceExVatVnd: Number(r.price_ex_vat_vnd),
    priceInclVatVnd: r.price_inc_vat_vnd != null ? Number(r.price_inc_vat_vnd) : undefined,
    commercialTerms: r.commercial_terms ?? undefined,
    transport: r.transport ?? undefined,
    notes: r.notes ?? undefined,
    filenameDate: r.filename_date ?? undefined,
    dataStatus: r.data_status ?? undefined,
    sourceFilename: r.source_filename,
  }));
}

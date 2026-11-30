import { getSupabaseClient } from "./supabase-client";

/** 1 dòng = 1 mức giá tại 1 nguồn — map thẳng từ view v_gabion_price_database. */
export interface GabionCatalogRow {
  priceId: string;
  productId: string;
  brand: string;
  productName: string;
  model?: string;
  specification?: string;
  meshWidthCm?: number;
  meshLengthCm?: number;
  meshWireCoreMm?: number;
  meshWireCoatedMm?: number;
  coating?: string;
  unit: string;
  priceExVatVnd: number;
  region?: string;
  effectiveDate?: string;
  transportIncluded?: boolean;
  sourceFilename: string;
  dataStatus?: string;
}

export async function listGabionModels(): Promise<string[]> {
  const supabase = getSupabaseClient();
  if (!supabase) return [];
  const { data, error } = await supabase.from("gabion_products").select("model").order("model");
  if (error || !data) return [];
  return Array.from(new Set(data.map((r) => r.model as string).filter(Boolean)));
}

/**
 * Bảng giá rọ, thảm đá (chỉ-đọc, dữ liệu chung toàn hệ thống — xem
 * public.v_gabion_price_database trong NhaMinh_Gabion_Supabase_Import.sql).
 * Hiện chỉ có 1 nhà cung cấp (Liên Phát). Lọc theo kích cỡ mắt lưới
 * (model: P8/P10) ở tầng server, tìm theo tên/quy cách ở tầng client.
 */
export async function listGabionCatalog(filters: { model?: string }): Promise<GabionCatalogRow[]> {
  const supabase = getSupabaseClient();
  if (!supabase) return [];

  let query = supabase
    .from("v_gabion_price_database")
    .select(
      "price_id, product_id, brand, product_name, model, specification, mesh_width_cm, mesh_length_cm, mesh_wire_core_mm, mesh_wire_coated_mm, coating, unit, price_ex_vat_vnd, region, effective_date, transport_included, source_filename, data_status"
    )
    .order("model")
    .order("mesh_wire_core_mm");

  if (filters.model) query = query.eq("model", filters.model);

  const { data, error } = await query;
  if (error || !data) return [];

  return data.map((r) => ({
    priceId: r.price_id,
    productId: r.product_id,
    brand: r.brand,
    productName: r.product_name,
    model: r.model ?? undefined,
    specification: r.specification ?? undefined,
    meshWidthCm: r.mesh_width_cm != null ? Number(r.mesh_width_cm) : undefined,
    meshLengthCm: r.mesh_length_cm != null ? Number(r.mesh_length_cm) : undefined,
    meshWireCoreMm: r.mesh_wire_core_mm != null ? Number(r.mesh_wire_core_mm) : undefined,
    meshWireCoatedMm: r.mesh_wire_coated_mm != null ? Number(r.mesh_wire_coated_mm) : undefined,
    coating: r.coating ?? undefined,
    unit: r.unit,
    priceExVatVnd: Number(r.price_ex_vat_vnd),
    region: r.region ?? undefined,
    effectiveDate: r.effective_date ?? undefined,
    transportIncluded: r.transport_included ?? undefined,
    sourceFilename: r.source_filename,
    dataStatus: r.data_status ?? undefined,
  }));
}

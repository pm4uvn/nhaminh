import { listConcreteCatalog } from "./concrete-prices";
import { listCementCatalog } from "./cement-prices";
import { listSteelCatalog, STEEL_REGION_LABELS } from "./steel-prices";
import { listStoneCatalog } from "./stone-prices";
import { listSandCatalog } from "./sand-prices";
import { listReadyMixCatalog } from "./ready-mix-prices";
import { listUnburntBrickCatalog } from "./unburnt-brick-prices";
import { listElectricalCableCatalog } from "./electrical-cable-prices";
import { listPlasticPipeCatalog } from "./plastic-pipe-prices";
import { listOtherMaterialCatalog } from "./other-material-prices";
import { listTilingCatalog } from "./tiling-prices";
import { listPaintCatalog } from "./paint-prices";
import { listDoorCatalog } from "./door-prices";
import { listElectricalLightingCatalog } from "./electrical-lighting-prices";
import { listRoofingCatalog } from "./roofing-prices";

/**
 * Lựa chọn vật liệu đã chuẩn hoá — DTO chung cho mọi nhóm vật liệu, dùng để
 * gắn vào 1 WBS task (xem WbsTaskMaterial trong types.ts). Luôn giữ
 * `sourceNamespace` + `sourceProductId` + `sourcePriceId` (KHÔNG dùng 1 UUID
 * đơn lẻ xuyên bảng) để sau này còn tra ngược lại đúng nguồn/bảng giá gốc.
 */
export interface MaterialOption {
  sourceNamespace: string;
  sourceProductId: string;
  sourcePriceId: string;
  nameSnapshot: string;
  unit: string;
  priceExVatVnd: number;
  region?: string;
  effectiveDate?: string;
  /** Nguyên văn trạng thái xác minh từ nguồn — KHÔNG coi là giá thị trường hiện tại đã xác minh. */
  sourceStatus?: string;
}

/** Tên hiển thị tiếng Việt cho từng category_key dùng trong wbs_task_templates.material_categories. */
export const MATERIAL_CATEGORY_LABELS: Record<string, string> = {
  concrete_pile: "Cọc bê tông",
  cement: "Xi măng",
  steel: "Thép",
  stone: "Đá xây dựng",
  sand: "Cát xây dựng",
  ready_mix: "Bê tông thương phẩm",
  unburnt_brick: "Gạch không nung",
  electrical_cable: "Dây, cáp điện",
  plastic_pipe: "Ống nhựa",
  other_material: "Vật liệu khác",
  tiling: "Vật liệu ốp lát",
  paint: "Sơn, bột bả",
  door: "Cửa",
  electrical_lighting: "Bóng đèn, phụ kiện điện",
  roofing: "Vật liệu lợp",
};

/**
 * Khớp material-adapters.json — "concrete_pile" không có view riêng, dùng
 * chung v_concrete_price_database rồi lọc product_family chứa "Cọc" (ghi chú
 * gốc: "concrete_pile cần lọc product_family phù hợp hoặc dùng view chuyên
 * cọc"). "steel" không nằm trong 19 namespace của material-adapters.json
 * (cột "missing_or_manual_categories") NHƯNG app đã có sẵn bảng giá thép
 * riêng (steel_prices.ts, khác schema view_*_price_database) nên vẫn map
 * được — không phải nhập thủ công như adapters.json giả định.
 */
async function loadConcretePileOptions(): Promise<MaterialOption[]> {
  const rows = await listConcreteCatalog({});
  return rows
    .filter((r) => r.productFamily.includes("Cọc"))
    .map((r) => ({
      sourceNamespace: "concrete_pile",
      sourceProductId: r.productId,
      sourcePriceId: r.priceId,
      nameSnapshot: `${r.productName} (${r.brand})`,
      unit: r.unit,
      priceExVatVnd: r.priceExVatVnd,
      region: r.province ?? r.comparisonArea,
      effectiveDate: r.effectiveDate,
      sourceStatus: r.dataStatus,
    }));
}

async function loadCementOptions(): Promise<MaterialOption[]> {
  const rows = await listCementCatalog({});
  return rows.map((r) => ({
    sourceNamespace: "cement",
    sourceProductId: r.priceId,
    sourcePriceId: r.priceId,
    nameSnapshot: `${r.productName} (${r.brand})`,
    unit: r.priceUnit,
    priceExVatVnd: r.priceExVatVnd,
    region: r.deliveryArea,
    effectiveDate: r.effectiveDate,
    sourceStatus: r.sourceStatus,
  }));
}

/** Thép bắt buộc lọc theo khu vực ở tầng DB — mặc định TP.HCM khi duyệt danh mục chung. */
async function loadSteelOptions(): Promise<MaterialOption[]> {
  const rows = await listSteelCatalog({ regionCode: "HCM" });
  return rows.map((r) => ({
    sourceNamespace: "steel",
    sourceProductId: r.variantCode,
    sourcePriceId: r.variantCode,
    nameSnapshot: `${r.sizeDescription} — ${r.brandName}`,
    unit: "tấn",
    priceExVatVnd: r.priceVndPerTon,
    region: STEEL_REGION_LABELS[r.regionCode],
    effectiveDate: r.validFrom ?? r.issuedOn,
    sourceStatus: r.verificationStatus,
  }));
}

async function loadStoneOptions(): Promise<MaterialOption[]> {
  const rows = await listStoneCatalog({});
  return rows.map(toOption("stone"));
}

async function loadSandOptions(): Promise<MaterialOption[]> {
  const rows = await listSandCatalog();
  return rows.map(toOption("sand"));
}

async function loadReadyMixOptions(): Promise<MaterialOption[]> {
  const rows = await listReadyMixCatalog({});
  return rows.map(toOption("ready_mix"));
}

async function loadUnburntBrickOptions(): Promise<MaterialOption[]> {
  const rows = await listUnburntBrickCatalog({});
  return rows.map(toOption("unburnt_brick"));
}

async function loadElectricalCableOptions(): Promise<MaterialOption[]> {
  const rows = await listElectricalCableCatalog({});
  return rows.map(toOption("electrical_cable"));
}

async function loadPlasticPipeOptions(): Promise<MaterialOption[]> {
  const rows = await listPlasticPipeCatalog({});
  return rows.map(toOption("plastic_pipe"));
}

async function loadOtherMaterialOptions(): Promise<MaterialOption[]> {
  const rows = await listOtherMaterialCatalog({});
  return rows.map(toOption("other_material"));
}

async function loadTilingOptions(): Promise<MaterialOption[]> {
  const rows = await listTilingCatalog({});
  return rows.map(toOption("tiling"));
}

async function loadPaintOptions(): Promise<MaterialOption[]> {
  const rows = await listPaintCatalog({});
  return rows.map(toOption("paint"));
}

async function loadDoorOptions(): Promise<MaterialOption[]> {
  const rows = await listDoorCatalog({});
  return rows.map(toOption("door"));
}

async function loadElectricalLightingOptions(): Promise<MaterialOption[]> {
  const rows = await listElectricalLightingCatalog({});
  return rows.map(toOption("electrical_lighting"));
}

async function loadRoofingOptions(): Promise<MaterialOption[]> {
  const rows = await listRoofingCatalog({});
  return rows.map(toOption("roofing"));
}

/** Hầu hết catalog đã có field name giống nhau — gộp lại 1 hàm map chung. */
function toOption(namespace: string) {
  return (r: {
    priceId: string;
    productId: string;
    brand?: string;
    productName: string;
    unit?: string;
    priceExVatVnd: number;
    region?: string;
    province?: string;
    effectiveDate?: string;
    dataStatus?: string;
  }): MaterialOption => ({
    sourceNamespace: namespace,
    sourceProductId: r.productId,
    sourcePriceId: r.priceId,
    nameSnapshot: r.brand ? `${r.productName} (${r.brand})` : r.productName,
    unit: r.unit ?? "—",
    priceExVatVnd: r.priceExVatVnd,
    region: r.region ?? r.province,
    effectiveDate: r.effectiveDate,
    sourceStatus: r.dataStatus,
  });
}

export const MATERIAL_CATEGORY_LOADERS: Record<string, () => Promise<MaterialOption[]>> = {
  concrete_pile: loadConcretePileOptions,
  cement: loadCementOptions,
  steel: loadSteelOptions,
  stone: loadStoneOptions,
  sand: loadSandOptions,
  ready_mix: loadReadyMixOptions,
  unburnt_brick: loadUnburntBrickOptions,
  electrical_cable: loadElectricalCableOptions,
  plastic_pipe: loadPlasticPipeOptions,
  other_material: loadOtherMaterialOptions,
  tiling: loadTilingOptions,
  paint: loadPaintOptions,
  door: loadDoorOptions,
  electrical_lighting: loadElectricalLightingOptions,
  roofing: loadRoofingOptions,
};

export async function loadMaterialOptionsForCategory(categoryKey: string): Promise<MaterialOption[]> {
  const loader = MATERIAL_CATEGORY_LOADERS[categoryKey];
  if (!loader) return [];
  return loader();
}

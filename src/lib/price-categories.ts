import {
  LucideIcon,
  Link2,
  Package,
  Cable,
  Cylinder,
  Home,
  Grid3x3,
  LayoutGrid,
  Mountain,
  Waves,
  Route,
  Droplet,
  Truck,
  Layers,
  Box,
  Paintbrush,
  CircleDashed,
  Lightbulb,
  DoorOpen,
  Sparkles,
  Boxes,
} from "lucide-react";

export interface PriceCategory {
  href: string;
  label: string;
  icon: LucideIcon;
}

/** Danh mục báo giá vật liệu xây dựng (VLXD) — dùng chung cho tab Vật liệu
 * trong Hồ sơ và trang tổng hợp /prices. */
export const PRICE_CATEGORIES: PriceCategory[] = [
  { href: "/prices/steel", label: "Giá thép", icon: Link2 },
  { href: "/prices/cement", label: "Giá xi măng", icon: Package },
  { href: "/prices/electrical-cable", label: "Giá dây, cáp điện", icon: Cable },
  { href: "/prices/concrete", label: "Giá ống cống, cọc BT", icon: Cylinder },
  { href: "/prices/roofing", label: "Giá vật liệu lợp", icon: Home },
  { href: "/prices/unburnt-bricks", label: "Giá gạch không nung", icon: Grid3x3 },
  { href: "/prices/tiling", label: "Giá vật liệu ốp lát", icon: LayoutGrid },
  { href: "/prices/stone", label: "Giá đá xây dựng", icon: Mountain },
  { href: "/prices/sand", label: "Giá cát xây dựng", icon: Waves },
  { href: "/prices/asphalt", label: "Giá bê tông nhựa nóng", icon: Route },
  { href: "/prices/bitumen", label: "Giá nhựa đường, nhũ tương", icon: Droplet },
  { href: "/prices/ready-mix", label: "Giá bê tông thương phẩm", icon: Truck },
  { href: "/prices/geotextile", label: "Giá vải địa kỹ thuật", icon: Layers },
  { href: "/prices/gabion", label: "Giá rọ, thảm đá", icon: Box },
  { href: "/prices/paint", label: "Giá sơn, bột bả", icon: Paintbrush },
  { href: "/prices/plastic-pipes", label: "Giá ống nhựa", icon: CircleDashed },
  { href: "/prices/electrical-lighting", label: "Giá bóng đèn, phụ kiện điện", icon: Lightbulb },
  { href: "/prices/doors", label: "Giá cửa", icon: DoorOpen },
  { href: "/prices/reflective-film", label: "Giá màng phản quang", icon: Sparkles },
  { href: "/prices/other-materials", label: "Giá vật liệu khác", icon: Boxes },
];

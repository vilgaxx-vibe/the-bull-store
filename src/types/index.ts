/** Доменные типы магазина The Bull. Совместимы с моделью МойСклад / 1С:Розница (product → variant → stock by store). */

export type BranchId = "flagship" | "asia-mall" | "dordoi-plaza";

export interface Branch {
  id: BranchId;
  name: string;
  short: string;
  address: string;
  hours: string;
  phone: string;
  /** ID склада/точки продаж во внешней учётной системе (МойСклад store.id / 1С ВидСклада) */
  externalStoreId: string;
  mapUrl: string;
}

export type Category = "outerwear" | "hoodies" | "pants" | "shoes" | "accessories";
export type ColorId = "black" | "khaki" | "sand" | "green" | "white" | "graphite";

export type ApparelSize = "S" | "M" | "L" | "XL" | "XXL";
export type ShoeSize = "40" | "41" | "42" | "43" | "44" | "45";
export type Size = ApparelSize | ShoeSize | "ONE";

export type ArtKind = "bomber" | "parka" | "overshirt" | "hoodie" | "sweatshirt" | "cargo" | "jeans" | "chino" | "sneaker" | "court" | "boot" | "cap" | "sling";

export interface BranchStock {
  branchId: BranchId;
  size: Size;
  quantity: number;
  /** ISO-время последней синхронизации остатка */
  updatedAt: string;
}

export interface ModelFit {
  size: Size;
  heightCm: number;
  weightKg: number;
}

export type ProductBadge = "new" | "hit" | "sale";

export interface Product {
  id: string;
  /** Артикул (code/article в МойСклад) */
  sku: string;
  slug: string;
  name: string;
  category: Category;
  color: ColorId;
  colorName: string;
  /** Цена в сомах (KGS), целое число */
  price: number;
  oldPrice?: number;
  sizes: Size[];
  stock: BranchStock[];
  description: string;
  material: string;
  fit: string;
  modelFit?: ModelFit;
  badges: ProductBadge[];
  art: ArtKind;
  /** Реальные фото (CDN). Если пусто — рисуется фирменная SVG-иллюстрация. */
  images: string[];
}

export interface Look {
  id: string;
  title: string;
  stylistNote: string;
  productIds: string[];
  /** Скидка на комплект, доля (0.1 = 10%) */
  discount: number;
  tone: "khaki" | "graphite" | "forest";
}

export interface CartItem {
  productId: string;
  size: Size;
  qty: number;
}

export type DeliveryMethod = "pickup" | "courier" | "region";
export type PaymentMethod = "qr" | "card" | "cash";
export type QrProvider = "mbank" | "odengi" | "bakai24" | "elqr";
export type PhoneCountry = "KG" | "KZ_RU";

export interface OrderLine {
  productId: string;
  sku: string;
  name: string;
  size: Size;
  qty: number;
  unitPrice: number;
  lineTotal: number;
}

export interface OrderPayload {
  customer: { name: string; phone: string; comment?: string };
  delivery:
    | { method: "pickup"; branchId: BranchId }
    | { method: "courier"; district: string; address: string }
    | { method: "region"; city: string; address: string };
  payment: { method: PaymentMethod; provider?: QrProvider };
  lines: OrderLine[];
  totals: { subtotal: number; setDiscount: number; delivery: number; total: number };
  currency: "KGS";
  source: "web" | "whatsapp";
  createdAt: string;
}

export interface Reservation {
  productId: string;
  size: Size;
  branchId: BranchId;
  name: string;
  phone: string;
}

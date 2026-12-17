/**
 * Слой данных каталога и остатков.
 * Сейчас работает на моках (src/data). Для боевого режима реализуйте InventoryAdapter
 * поверх МойСклад JSON API 1.2 (/entity/assortment, /report/stock/bystore, /entity/customerorder)
 * или 1С:Розница (HTTP-сервис / OData) и переключите `adapter` через NEXT_PUBLIC_INVENTORY_SOURCE.
 */
import { BRANCHES } from "@/data/branches";
import { PRODUCTS } from "@/data/catalog";
import type { BranchId, BranchStock, OrderPayload, Product, Reservation, Size } from "@/types";

export type { BranchStock, OrderPayload, Product, Reservation } from "@/types";

export interface ReservationResult {
  code: string;
  expiresAt: string;
}

export interface OrderResult {
  orderId: string;
  /** Строка для QR-оплаты (ЭЛКАРТ QR / MBank / O!Деньги): в бою её возвращает платёжный шлюз. */
  qrPayload?: string;
}

export interface InventoryAdapter {
  listProducts(): Promise<Product[]>;
  getStock(productId: string): Promise<BranchStock[]>;
  reserve(r: Reservation): Promise<ReservationResult>;
  createOrder(o: OrderPayload): Promise<OrderResult>;
  checkPayment(orderId: string): Promise<"pending" | "paid" | "expired">;
}

/* ---------- МойСклад: формы ответов, которые нужно смаппить (сокращённо) ---------- */

export interface MoySkladStockByStoreRow {
  meta: { href: string };
  stockByStore: { meta: { href: string }; name: string; stock: number; reserve: number }[];
}

/** Пример маппинга отчёта /report/stock/bystore → BranchStock[] (store.href → наш BranchId). */
export function mapMoySkladStock(rows: MoySkladStockByStoreRow[], sizeByVariantHref: Map<string, Size>): BranchStock[] {
  const now = new Date().toISOString();
  return rows.flatMap((row) => {
    const size = sizeByVariantHref.get(row.meta.href);
    if (!size) return [];
    return row.stockByStore.flatMap((s) => {
      const branch = BRANCHES.find((b) => s.meta.href.endsWith(b.externalStoreId));
      return branch ? [{ branchId: branch.id, size, quantity: Math.max(0, s.stock - s.reserve), updatedAt: now }] : [];
    });
  });
}

/* ---------- Мок-адаптер ---------- */

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

function shouldFail(scope: string): boolean {
  if (typeof window === "undefined") return false;
  return new URLSearchParams(window.location.search).get("fail") === scope;
}

const mockAdapter: InventoryAdapter = {
  async listProducts() {
    await wait(450);
    if (shouldFail("inventory")) throw new Error("Не удалось загрузить каталог");
    return PRODUCTS;
  },
  async getStock(productId) {
    await wait(200);
    return PRODUCTS.find((p) => p.id === productId)?.stock ?? [];
  },
  async reserve(r) {
    await wait(700);
    if (shouldFail("reserve")) throw new Error("Сервис брони временно недоступен");
    const available = stockQty(PRODUCTS.find((p) => p.id === r.productId), r.branchId, r.size);
    if (available <= 0) throw new Error("Этот размер только что закончился в выбранном филиале");
    return {
      code: `TB-${Math.floor(1000 + Math.random() * 9000)}`,
      expiresAt: new Date(Date.now() + 24 * 3600 * 1000).toISOString(),
    };
  },
  async createOrder(o) {
    await wait(800);
    if (shouldFail("order")) throw new Error("Не удалось создать заказ");
    const orderId = `B${Date.now().toString().slice(-6)}`;
    return {
      orderId,
      qrPayload:
        o.payment.method === "qr"
          ? `https://pay.thebull.kg/qr?order=${orderId}&amount=${o.totals.total}&currency=KGS&provider=${o.payment.provider ?? "elqr"}`
          : undefined,
    };
  },
  async checkPayment() {
    await wait(1200);
    return "paid";
  },
};

export const inventoryService: InventoryAdapter = mockAdapter;

/* ---------- Чистые хелперы по остаткам ---------- */

export function stockQty(product: Product | undefined, branchId: BranchId, size?: Size): number {
  if (!product) return 0;
  return product.stock
    .filter((s) => s.branchId === branchId && (size === undefined || s.size === size))
    .reduce((sum, s) => sum + s.quantity, 0);
}

export function sizesInStock(product: Product, branchId: BranchId): Size[] {
  return product.sizes.filter((size) => stockQty(product, branchId, size) > 0);
}

export type StockLevel = "none" | "last" | "low" | "ok";

export function stockLevel(qty: number): StockLevel {
  if (qty <= 0) return "none";
  if (qty === 1) return "last";
  if (qty <= 3) return "low";
  return "ok";
}

export function stockLabel(product: Product, branchId: BranchId, size?: Size): { level: StockLevel; text: string } {
  if (size) {
    const qty = stockQty(product, branchId, size);
    const level = stockLevel(qty);
    const text = level === "none" ? "Нет в этом филиале" : level === "last" ? "Последняя вещь" : `В наличии: ${qty} шт.`;
    return { level, text };
  }
  const inStock = sizesInStock(product, branchId);
  if (inStock.length === 0) return { level: "none", text: "Нет в этом филиале" };
  if (inStock.length === 1 && product.sizes.length > 1) return { level: "last", text: `Остался 1 размер: ${inStock[0]}` };
  const total = stockQty(product, branchId);
  return { level: total <= 3 ? "low" : "ok", text: `В наличии: ${total} шт.` };
}

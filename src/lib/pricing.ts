import { LOOKS } from "@/data/catalog";
import type { CartItem, Look, OrderLine, Product } from "@/types";

export interface CartLineView {
  item: CartItem;
  product: Product;
  lineTotal: number;
}

export interface CartTotals {
  lines: CartLineView[];
  count: number;
  subtotal: number;
  setDiscount: number;
  completedLooks: Look[];
  total: number;
}

/**
 * Скидка за сет: если в корзине есть все вещи образа, на эти вещи (по 1 шт.) действует скидка образа.
 * Одна вещь участвует максимум в одном образе — берём самый выгодный порядок (жадно по сумме сета).
 */
export function computeTotals(items: CartItem[], products: Product[]): CartTotals {
  const byId = new Map(products.map((p) => [p.id, p]));
  const lines: CartLineView[] = items.flatMap((item) => {
    const product = byId.get(item.productId);
    return product ? [{ item, product, lineTotal: product.price * item.qty }] : [];
  });
  const subtotal = lines.reduce((s, l) => s + l.lineTotal, 0);
  const count = lines.reduce((s, l) => s + l.item.qty, 0);

  const available = new Map<string, number>();
  for (const l of lines) available.set(l.product.id, (available.get(l.product.id) ?? 0) + l.item.qty);

  const lookValue = (look: Look) => look.productIds.reduce((s, id) => s + (byId.get(id)?.price ?? 0), 0);
  const sorted = [...LOOKS].sort((a, b) => lookValue(b) * b.discount - lookValue(a) * a.discount);

  let setDiscount = 0;
  const completedLooks: Look[] = [];
  for (const look of sorted) {
    if (look.productIds.every((id) => (available.get(id) ?? 0) > 0)) {
      look.productIds.forEach((id) => available.set(id, (available.get(id) ?? 0) - 1));
      setDiscount += Math.round(lookValue(look) * look.discount);
      completedLooks.push(look);
    }
  }

  return { lines, count, subtotal, setDiscount, completedLooks, total: subtotal - setDiscount };
}

export function lookPrice(look: Look, products: Product[]): { full: number; discounted: number } {
  const full = look.productIds.reduce((s, id) => s + (products.find((p) => p.id === id)?.price ?? 0), 0);
  return { full, discounted: Math.round(full * (1 - look.discount)) };
}

export function toOrderLines(lines: CartLineView[]): OrderLine[] {
  return lines.map((l) => ({
    productId: l.product.id,
    sku: l.product.sku,
    name: l.product.name,
    size: l.item.size,
    qty: l.item.qty,
    unitPrice: l.product.price,
    lineTotal: l.lineTotal,
  }));
}

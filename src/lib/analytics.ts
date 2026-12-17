/**
 * Типизированная аналитика: Meta Pixel (fbq) + Google Analytics 4 (gtag).
 * Подключение: добавьте скрипты пикселя/GA4 в layout (NEXT_PUBLIC_META_PIXEL_ID, NEXT_PUBLIC_GA4_ID) —
 * этот модуль сам отправит события, как только window.fbq / window.gtag появятся.
 */

export interface AnalyticsItem {
  id: string;
  sku: string;
  name: string;
  category: string;
  price: number;
  quantity: number;
  size?: string;
}

export type AnalyticsEvent =
  | { name: "ViewContent"; item: AnalyticsItem }
  | { name: "AddToCart"; items: AnalyticsItem[]; value: number; lookId?: string }
  | { name: "InitiateCheckout"; items: AnalyticsItem[]; value: number }
  | { name: "Purchase"; orderId: string; items: AnalyticsItem[]; value: number; paymentMethod: string }
  | { name: "BranchReserve"; item: AnalyticsItem; branchId: string };

type FbqFn = (cmd: "track" | "trackCustom", event: string, params?: Record<string, unknown>) => void;
type GtagFn = (cmd: "event", event: string, params?: Record<string, unknown>) => void;

declare global {
  interface Window {
    fbq?: FbqFn;
    gtag?: GtagFn;
  }
}

const CURRENCY = "KGS";

const toGa = (items: AnalyticsItem[]) =>
  items.map((i) => ({ item_id: i.sku, item_name: i.name, item_category: i.category, item_variant: i.size, price: i.price, quantity: i.quantity }));

export function track(event: AnalyticsEvent): void {
  if (typeof window === "undefined") return;
  const { fbq, gtag } = window;

  switch (event.name) {
    case "ViewContent":
      fbq?.("track", "ViewContent", { content_ids: [event.item.sku], content_type: "product", value: event.item.price, currency: CURRENCY });
      gtag?.("event", "view_item", { currency: CURRENCY, value: event.item.price, items: toGa([event.item]) });
      break;
    case "AddToCart":
      fbq?.("track", "AddToCart", { content_ids: event.items.map((i) => i.sku), content_type: "product", value: event.value, currency: CURRENCY });
      gtag?.("event", "add_to_cart", { currency: CURRENCY, value: event.value, items: toGa(event.items), look_id: event.lookId });
      break;
    case "InitiateCheckout":
      fbq?.("track", "InitiateCheckout", { num_items: event.items.length, value: event.value, currency: CURRENCY });
      gtag?.("event", "begin_checkout", { currency: CURRENCY, value: event.value, items: toGa(event.items) });
      break;
    case "Purchase":
      fbq?.("track", "Purchase", { value: event.value, currency: CURRENCY, content_ids: event.items.map((i) => i.sku) });
      gtag?.("event", "purchase", { transaction_id: event.orderId, currency: CURRENCY, value: event.value, payment_type: event.paymentMethod, items: toGa(event.items) });
      break;
    case "BranchReserve":
      fbq?.("trackCustom", "BranchReserve", { content_ids: [event.item.sku], branch: event.branchId, value: event.item.price, currency: CURRENCY });
      gtag?.("event", "branch_reserve", { branch_id: event.branchId, currency: CURRENCY, value: event.item.price, items: toGa([event.item]) });
      break;
  }

  if (process.env.NODE_ENV !== "production") console.debug("[analytics]", event.name, event);
}

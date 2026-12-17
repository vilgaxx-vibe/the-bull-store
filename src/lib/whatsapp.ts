import { getBranch, MANAGER_WHATSAPP } from "@/data/branches";
import { formatSom } from "@/lib/format";
import type { BranchId, OrderLine } from "@/types";

export interface WhatsAppOrderInput {
  lines: OrderLine[];
  branchId: BranchId;
  subtotal: number;
  setDiscount: number;
  delivery?: string;
  total: number;
  name?: string;
  phone?: string;
}

export function buildWhatsAppOrderText(o: WhatsAppOrderInput): string {
  const rows = o.lines.map((l, i) => `${i + 1}. ${l.name} — арт. ${l.sku}, размер ${l.size === "ONE" ? "универсальный" : l.size}, ${l.qty} шт. × ${formatSom(l.unitPrice)}`);
  const parts: (string | null)[] = [
    "Здравствуйте! Хочу оформить заказ в The Bull 🐂",
    "",
    ...rows,
    "",
    `Сумма: ${formatSom(o.subtotal)}`,
    o.setDiscount > 0 ? `Скидка за образ: −${formatSom(o.setDiscount)}` : null,
    o.delivery ?? `Филиал: ${getBranch(o.branchId).name}`,
    `Итого: ${formatSom(o.total)}`,
    o.name ? `Имя: ${o.name}` : null,
    o.phone ? `Телефон: ${o.phone}` : null,
  ];
  return parts.filter((p): p is string => p !== null).join("\n");
}

export function whatsappUrl(text: string, phone: string = MANAGER_WHATSAPP): string {
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}

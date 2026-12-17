"use client";

import { motion, AnimatePresence } from "framer-motion";
import { MessageCircle, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";
import { CompleteTheLook } from "@/components/catalog/CompleteTheLook";
import { ProductArt } from "@/components/catalog/ProductArt";
import { StockDot } from "@/components/ui/Badge";
import { Overlay } from "@/components/ui/Overlay";
import { LOOKS } from "@/data/catalog";
import { getBranch } from "@/data/branches";
import { track } from "@/lib/analytics";
import { formatSom, pluralRu } from "@/lib/format";
import { toOrderLines } from "@/lib/pricing";
import { buildWhatsAppOrderText, whatsappUrl } from "@/lib/whatsapp";
import { stockLabel } from "@/services/inventoryService";
import { useShop } from "@/store/useShop";
import { useUi } from "@/store/useUi";
import { useCartTotals } from "./useCartTotals";

export function CartDrawer() {
  const open = useUi((s) => s.cartOpen);
  const setOpen = useUi((s) => s.setCartOpen);
  const toast = useUi((s) => s.toast);
  const openProduct = useUi((s) => s.openProduct);
  const branchId = useShop((s) => s.branchId);
  const cart = useShop((s) => s.cart);
  const setQty = useShop((s) => s.setQty);
  const remove = useShop((s) => s.removeFromCart);
  const restore = useShop((s) => s.restoreCartItem);
  const totals = useCartTotals();

  const suggestion = useMemo(() => {
    const ids = new Set(cart.map((c) => c.productId));
    const done = new Set(totals.completedLooks.map((l) => l.id));
    return LOOKS.find((l) => !done.has(l.id) && l.productIds.some((id) => ids.has(id)));
  }, [cart, totals.completedLooks]);

  const lines = toOrderLines(totals.lines);
  const waText = buildWhatsAppOrderText({ lines, branchId, subtotal: totals.subtotal, setDiscount: totals.setDiscount, total: totals.total });

  return (
    <Overlay open={open} onClose={() => setOpen(false)} title={`Корзина${totals.count ? ` · ${totals.count}` : ""}`} variant="drawer-right">
      {totals.lines.length === 0 ? (
        <div className="grid h-full place-items-center px-6 text-center">
          <div>
            <div className="mx-auto mb-4 grid size-20 place-items-center rounded-full bg-white/5 shadow-[var(--shadow-soft)]">
              <ShoppingBag className="size-8 text-sand" aria-hidden />
            </div>
            <p className="font-display text-lg font-bold">Корзина пуста</p>
            <p className="mt-1 text-sm text-bone/60">Выберите вещи в каталоге — покажем, где они есть прямо сейчас.</p>
            <a
              href="/#catalog"
              onClick={() => setOpen(false)}
              className="mt-6 inline-flex h-11 items-center rounded-2xl bg-gradient-to-b from-forest-2 to-forest px-5 font-semibold shadow-[var(--shadow-glow)]"
            >
              Перейти в каталог
            </a>
          </div>
        </div>
      ) : (
        <div className="flex min-h-full flex-col">
          <ul className="space-y-3 px-4 pt-2">
            <AnimatePresence initial={false}>
              {totals.lines.map(({ item, product, lineTotal }, idx) => {
                const st = stockLabel(product, branchId, item.size);
                return (
                  <motion.li
                    key={`${item.productId}-${item.size}`}
                    layout
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -40, height: 0, marginTop: 0 }}
                    className="flex gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-3 shadow-[var(--shadow-soft)]"
                  >
                    <button
                      type="button"
                      onClick={() => { setOpen(false); openProduct(product.slug); }}
                      className="relative size-20 shrink-0 overflow-hidden rounded-xl bg-gradient-to-b from-[#ece6db] to-sand-2"
                      aria-label={`Открыть ${product.name}`}
                    >
                      <ProductArt art={product.art} color={product.color} className="absolute inset-0 m-auto size-[90%]" />
                    </button>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <p className="truncate text-sm font-semibold">{product.name}</p>
                        <button
                          type="button"
                          aria-label={`Удалить ${product.name}, размер ${item.size}`}
                          onClick={() => {
                            remove(item.productId, item.size);
                            toast(`${product.name} удалён`, { label: "Вернуть", run: () => restore(item, idx) });
                          }}
                          className="-m-1 grid size-8 shrink-0 place-items-center rounded-lg text-bone/50 hover:bg-white/10 hover:text-bone"
                        >
                          <Trash2 className="size-4" aria-hidden />
                        </button>
                      </div>
                      <p className="text-xs text-bone/55">
                        {item.size === "ONE" ? "Универсальный" : `Размер ${item.size}`} · арт. {product.sku}
                      </p>
                      <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-bone/60"><StockDot level={st.level} />{st.level === "none" ? "Под заказ 2–3 дня" : `${getBranch(branchId).short}: ${st.text.toLowerCase()}`}</p>
                      <div className="mt-2 flex items-center justify-between">
                        <div className="flex items-center rounded-xl border border-white/10 bg-obsidian/50">
                          <button type="button" aria-label={`Уменьшить количество: ${product.name}`} disabled={item.qty <= 1} onClick={() => setQty(item.productId, item.size, item.qty - 1)} className="grid size-9 place-items-center disabled:opacity-30"><Minus className="size-4" aria-hidden /></button>
                          <span className="w-6 text-center text-sm tabular-nums" aria-live="polite">{item.qty}</span>
                          <button type="button" aria-label={`Увеличить количество: ${product.name}`} disabled={item.qty >= 10} onClick={() => setQty(item.productId, item.size, item.qty + 1)} className="grid size-9 place-items-center disabled:opacity-30"><Plus className="size-4" aria-hidden /></button>
                        </div>
                        <span className="font-display font-bold tabular-nums">{formatSom(lineTotal)}</span>
                      </div>
                    </div>
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ul>

          {suggestion && (
            <div className="px-4 pt-5">
              <CompleteTheLook look={suggestion} compact />
            </div>
          )}

          <div className="pb-safe sticky bottom-0 mt-auto space-y-3 border-t border-white/10 bg-obsidian-2/95 p-4 backdrop-blur-md">
            <dl className="space-y-1 text-sm">
              <div className="flex justify-between text-bone/65"><dt>{totals.count} {pluralRu(totals.count, ["товар", "товара", "товаров"])}</dt><dd className="tabular-nums">{formatSom(totals.subtotal)}</dd></div>
              {totals.setDiscount > 0 && (
                <div className="flex justify-between text-emerald-300"><dt>Скидка за образ ({totals.completedLooks.map((l) => l.title).join(", ")})</dt><dd className="tabular-nums">−{formatSom(totals.setDiscount)}</dd></div>
              )}
              <div className="flex justify-between pt-1 text-base font-bold"><dt>Итого</dt><dd className="font-display tabular-nums">{formatSom(totals.total)}</dd></div>
            </dl>
            <Link
              href="/checkout"
              onClick={() => {
                setOpen(false);
                track({ name: "InitiateCheckout", value: totals.total, items: lines.map((l) => ({ id: l.productId, sku: l.sku, name: l.name, category: "", price: l.unitPrice, quantity: l.qty, size: l.size })) });
              }}
              className="flex h-14 w-full items-center justify-center rounded-2xl bg-gradient-to-b from-forest-2 to-forest font-semibold shadow-[var(--shadow-glow)] transition-[filter] hover:brightness-110"
            >
              Оформить заказ · {formatSom(totals.total)}
            </Link>
            <a
              href={whatsappUrl(waText)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl border border-white/15 bg-white/5 text-sm font-semibold hover:bg-white/10"
            >
              <MessageCircle className="size-4 text-emerald-400" aria-hidden /> Оформить через WhatsApp
            </a>
          </div>
        </div>
      )}
    </Overlay>
  );
}

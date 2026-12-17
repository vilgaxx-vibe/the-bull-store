"use client";

import { motion } from "framer-motion";
import { Check, Sparkles } from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/Button";
import { track } from "@/lib/analytics";
import { formatSom } from "@/lib/format";
import { lookPrice } from "@/lib/pricing";
import { stockQty } from "@/services/inventoryService";
import { useProducts } from "@/store/useProducts";
import { useShop } from "@/store/useShop";
import { useUi } from "@/store/useUi";
import type { BranchId, Look, Product, Size } from "@/types";
import { ProductArt } from "./ProductArt";

function defaultSize(p: Product, branchId: BranchId, preferred?: Size): Size {
  if (preferred && p.sizes.includes(preferred)) return preferred;
  const pref: Size[] = p.category === "shoes" ? ["42", "43", "41"] : ["L", "M", "XL"];
  return pref.find((s) => p.sizes.includes(s) && stockQty(p, branchId, s) > 0) ?? p.sizes.find((s) => stockQty(p, branchId, s) > 0) ?? p.sizes[0];
}

interface Props {
  look: Look;
  /** Размер, выбранный пользователем для основного товара */
  anchor?: { productId: string; size: Size };
  compact?: boolean;
}

export function CompleteTheLook({ look, anchor, compact = false }: Props) {
  const products = useProducts((s) => s.products);
  const branchId = useShop((s) => s.branchId);
  const cart = useShop((s) => s.cart);
  const addToCart = useShop((s) => s.addToCart);
  const toast = useUi((s) => s.toast);
  const openProduct = useUi((s) => s.openProduct);

  const items = useMemo(() => look.productIds.map((id) => products.find((p) => p.id === id)).filter((p): p is Product => Boolean(p)), [look, products]);
  const [sizes, setSizes] = useState<Record<string, Size>>({});
  const sizeOf = (p: Product) => sizes[p.id] ?? defaultSize(p, branchId, anchor?.productId === p.id ? anchor.size : undefined);
  const { full, discounted } = lookPrice(look, products);
  const inCart = (p: Product) => cart.some((c) => c.productId === p.id);
  const missing = items.filter((p) => !inCart(p));

  const addAll = () => {
    const toAdd = missing.map((p) => ({ productId: p.id, size: sizeOf(p), qty: 1 }));
    addToCart(toAdd);
    track({
      name: "AddToCart",
      lookId: look.id,
      value: discounted,
      items: missing.map((p) => ({ id: p.id, sku: p.sku, name: p.name, category: p.category, price: p.price, quantity: 1, size: sizeOf(p) })),
    });
    toast(`Образ «${look.title}» в корзине — скидка ${Math.round(look.discount * 100)}% применена`);
  };

  if (items.length === 0) return null;

  return (
    <div className={`relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-khaki/60 via-graphite to-obsidian p-4 shadow-[var(--shadow-lift)] ${compact ? "" : "sm:p-5"}`}>
      <div aria-hidden className="absolute -right-10 -top-10 size-40 rounded-full bg-sand/10 blur-2xl" />
      <div className="relative flex items-start justify-between gap-3">
        <div>
          <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-sand">
            <Sparkles className="size-3.5" aria-hidden /> Собери полный образ
          </p>
          <h3 className="mt-1 font-display text-lg font-bold tracking-tight">{look.title}</h3>
          {!compact && <p className="mt-1 text-sm text-bone/65">{look.stylistNote}</p>}
        </div>
        <span className="shrink-0 rounded-full bg-sand px-2.5 py-1 text-xs font-bold text-obsidian">−{Math.round(look.discount * 100)}%</span>
      </div>

      <ul className={`relative mt-4 grid gap-2 ${compact ? "grid-cols-4" : "grid-cols-2 sm:grid-cols-4"}`}>
        {items.map((p, i) => (
          <motion.li key={p.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="min-w-0">
            <button
              type="button"
              onClick={() => openProduct(p.slug)}
              className="relative block aspect-square w-full overflow-hidden rounded-2xl border border-black/10 bg-gradient-to-b from-[#ece6db] to-sand-2"
              aria-label={`${p.name}, ${formatSom(p.price)}`}
            >
              <ProductArt art={p.art} color={p.color} className="absolute inset-0 m-auto size-[88%]" />
              {inCart(p) && (
                <span className="absolute right-1.5 top-1.5 grid size-6 place-items-center rounded-full bg-forest-2 text-bone">
                  <Check className="size-3.5" aria-hidden />
                  <span className="sr-only">уже в корзине</span>
                </span>
              )}
            </button>
            {!compact && (
              <div className="mt-1.5 space-y-1">
                <p className="truncate text-xs font-semibold">{p.name}</p>
                <p className="text-xs text-bone/60">{formatSom(p.price)}</p>
                {p.sizes.length > 1 && !inCart(p) && (
                  <select
                    aria-label={`Размер: ${p.name}`}
                    value={sizeOf(p)}
                    onChange={(e) => setSizes((s) => ({ ...s, [p.id]: e.target.value as Size }))}
                    className="h-9 w-full rounded-lg border border-white/15 bg-obsidian/60 px-2 text-xs"
                  >
                    {p.sizes.map((s) => (
                      <option key={s} value={s}>
                        {s}{stockQty(p, branchId, s) === 0 ? " — под заказ" : ""}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            )}
          </motion.li>
        ))}
      </ul>

      <div className="relative mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="flex items-baseline gap-2">
          <span className="font-display text-xl font-bold">{formatSom(discounted)}</span>
          <s className="text-sm text-bone/45">{formatSom(full)}</s>
        </p>
        {missing.length === 0 ? (
          <span className="flex items-center gap-1.5 text-sm font-semibold text-emerald-300">
            <Check className="size-4" aria-hidden /> Весь образ в корзине
          </span>
        ) : (
          <Button variant="sand" onClick={addAll}>
            {missing.length === items.length ? "Добавить весь образ" : `Добавить недостающее (${missing.length})`}
          </Button>
        )}
      </div>
    </div>
  );
}

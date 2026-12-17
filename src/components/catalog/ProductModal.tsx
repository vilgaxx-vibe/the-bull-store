"use client";

import { AnimatePresence, motion } from "framer-motion";
import { CalendarCheck, Heart, Info, ShoppingBag, User } from "lucide-react";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { Badge, StockDot } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Overlay } from "@/components/ui/Overlay";
import { BRANCHES } from "@/data/branches";
import { LOOKS } from "@/data/catalog";
import { track } from "@/lib/analytics";
import { formatSom } from "@/lib/format";
import { stockLabel, stockLevel, stockQty } from "@/services/inventoryService";
import { useProducts } from "@/store/useProducts";
import { useShop } from "@/store/useShop";
import { useUi } from "@/store/useUi";
import type { Product, Size } from "@/types";
import { CompleteTheLook } from "./CompleteTheLook";
import { ProductArt, type ArtView } from "./ProductArt";
import { ReserveDialog } from "./ReserveDialog";
import { SizeCalculator } from "./SizeCalculator";

const VIEWS: { id: ArtView; label: string }[] = [
  { id: "front", label: "Вид спереди" },
  { id: "model", label: "На модели" },
  { id: "detail", label: "Фактура" },
];

export function ProductModal() {
  const slug = useUi((s) => s.productSlug);
  const openProduct = useUi((s) => s.openProduct);
  const products = useProducts((s) => s.products);
  const status = useProducts((s) => s.status);
  const product = products.find((p) => p.slug === slug);

  useEffect(() => {
    if (slug && status === "ready" && !product) openProduct(null);
  }, [slug, status, product, openProduct]);

  return (
    <Overlay open={Boolean(product)} onClose={() => openProduct(null)} title={product?.name ?? "Товар"} hideTitle>
      {product && <ProductDetails key={product.id} product={product} />}
    </Overlay>
  );
}

function ProductDetails({ product }: { product: Product }) {
  const branchId = useShop((s) => s.branchId);
  const addToCart = useShop((s) => s.addToCart);
  const isFav = useShop((s) => s.favorites.includes(product.id));
  const toggleFavorite = useShop((s) => s.toggleFavorite);
  const toast = useUi((s) => s.toast);
  const setCartOpen = useUi((s) => s.setCartOpen);

  const [view, setView] = useState<ArtView>("front");
  const [size, setSize] = useState<Size | null>(product.sizes.length === 1 ? product.sizes[0] : null);
  const [sizeError, setSizeError] = useState(false);
  const [reserveOpen, setReserveOpen] = useState(false);
  const look = useMemo(() => LOOKS.find((l) => l.productIds.includes(product.id)), [product.id]);
  const branchStock = stockLabel(product, branchId, size ?? undefined);

  useEffect(() => {
    track({ name: "ViewContent", item: { id: product.id, sku: product.sku, name: product.name, category: product.category, price: product.price, quantity: 1 } });
  }, [product]);

  const requireSize = (): boolean => {
    if (size) return true;
    setSizeError(true);
    document.getElementById("size-picker")?.scrollIntoView({ behavior: "smooth", block: "center" });
    return false;
  };

  const add = () => {
    if (!requireSize() || !size) return;
    addToCart([{ productId: product.id, size, qty: 1 }]);
    track({ name: "AddToCart", value: product.price, items: [{ id: product.id, sku: product.sku, name: product.name, category: product.category, price: product.price, quantity: 1, size }] });
    toast(`${product.name} (${size === "ONE" ? "универсальный" : size}) в корзине`, { label: "Открыть", run: () => setCartOpen(true) });
  };

  return (
    <div className="grid gap-6 px-4 pb-28 pt-2 md:grid-cols-[1.1fr_1fr] md:gap-8 md:px-8 md:pb-8 md:pt-14">
      {/* Галерея */}
      <div className="md:sticky md:top-0 md:self-start">
        <div className="relative aspect-square overflow-hidden rounded-[28px] sm:aspect-[4/5] border border-black/10 bg-gradient-to-b from-[#efe9df] to-sand-2 shadow-[var(--shadow-lift)]">
          <div aria-hidden className="absolute inset-0 bg-[radial-gradient(circle_at_50%_30%,#f8f7f4_0%,transparent_65%)]" />
          <AnimatePresence mode="wait">
            <motion.div key={view} initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.02 }} transition={{ duration: 0.25 }} className="absolute inset-0">
              {product.images.length > 0 ? (
                <Image src={product.images[VIEWS.findIndex((v) => v.id === view)] ?? product.images[0]} alt={`${product.name} — ${view}`} fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" />
              ) : (
                <ProductArt art={product.art} color={product.color} view={view} title={`${product.name}: ${VIEWS.find((v) => v.id === view)?.label}`} className="absolute inset-0 m-auto size-[88%]" />
              )}
            </motion.div>
          </AnimatePresence>
          {product.modelFit && view === "model" && (
            <div className="absolute inset-x-3 bottom-3 flex items-center gap-2 rounded-2xl border border-black/10 bg-white/70 p-3 text-sm text-obsidian backdrop-blur-md">
              <User className="size-4 shrink-0" aria-hidden />
              На модели размер <b>{product.modelFit.size}</b>. Рост {product.modelFit.heightCm} см, вес {product.modelFit.weightKg} кг
            </div>
          )}
        </div>
        <div role="tablist" aria-label="Ракурсы" className="mt-3 flex gap-2">
          {VIEWS.filter((v) => v.id !== "model" || product.modelFit).map((v) => (
            <button
              key={v.id}
              role="tab"
              aria-selected={view === v.id}
              type="button"
              onClick={() => setView(v.id)}
              className={`relative aspect-square w-20 overflow-hidden rounded-2xl border bg-gradient-to-b from-[#ece6db] to-sand-2 transition-[box-shadow,border-color] ${view === v.id ? "border-sand shadow-[0_0_0_2px_#ddd4c5]" : "border-white/10 opacity-70 hover:opacity-100"}`}
            >
              <ProductArt art={product.art} color={product.color} view={v.id} className="absolute inset-0 m-auto size-[85%]" />
              <span className="sr-only">{v.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Информация */}
      <div className="space-y-5">
        <div>
          <div className="mb-2 flex flex-wrap gap-1.5">
            {product.badges.includes("new") && <Badge tone="forest">Новинка</Badge>}
            {product.badges.includes("hit") && <Badge tone="sand">Хит продаж</Badge>}
            {product.badges.includes("sale") && <Badge tone="danger">Скидка</Badge>}
          </div>
          <h3 className="font-display text-2xl font-bold tracking-[-0.02em] sm:text-3xl">{product.name}</h3>
          <p className="mt-1 text-sm text-bone/55">{product.colorName} · арт. {product.sku}</p>
          <p className="mt-3 flex items-baseline gap-3">
            <span className="font-display text-3xl font-bold tracking-tight">{formatSom(product.price)}</span>
            {product.oldPrice && <s className="text-bone/45">{formatSom(product.oldPrice)}</s>}
          </p>
        </div>

        {product.modelFit && (
          <p className="flex items-start gap-2 rounded-2xl border border-khaki-2/40 bg-khaki/25 p-3 text-sm">
            <Info className="mt-0.5 size-4 shrink-0 text-sand" aria-hidden />
            <span>
              На модели размер <b>{product.modelFit.size}</b>. Рост {product.modelFit.heightCm} см, вес {product.modelFit.weightKg} кг. Посадка: {product.fit.toLowerCase()}.
            </span>
          </p>
        )}

        {/* Размеры */}
        <fieldset id="size-picker">
          <legend className="mb-2 flex w-full items-center justify-between text-sm font-semibold">
            Размер
            <span className="flex items-center gap-1.5 text-xs font-medium text-bone/65">
              <StockDot level={branchStock.level} /> {branchStock.text}
            </span>
          </legend>
          <div className="flex flex-wrap gap-2">
            {product.sizes.map((s) => {
              const qty = stockQty(product, branchId, s);
              const active = size === s;
              return (
                <button
                  key={s}
                  type="button"
                  aria-pressed={active}
                  onClick={() => { setSize(s); setSizeError(false); }}
                  className={`relative h-12 min-w-14 rounded-xl border px-3 text-sm font-bold transition-[background-color,border-color,box-shadow] ${
                    active ? "border-sand bg-sand text-obsidian shadow-[0_6px_18px_-6px_rgb(221_212_197/0.6)]" : qty === 0 ? "border-white/10 text-bone/35" : "border-white/15 bg-white/5 hover:bg-white/10"
                  }`}
                  aria-label={`${s === "ONE" ? "Универсальный" : s}: ${qty === 0 ? "нет в этом филиале" : `${qty} шт.`}`}
                >
                  {s === "ONE" ? "One size" : s}
                  {qty === 0 && <span aria-hidden className="absolute inset-x-2 top-1/2 h-px -rotate-12 bg-current" />}
                  {qty === 1 && <span aria-hidden className="absolute -right-1 -top-1 size-2.5 rounded-full bg-orange-500" />}
                </button>
              );
            })}
          </div>
          {sizeError && <p role="alert" className="mt-2 text-sm text-red-300">Выберите размер</p>}
        </fieldset>

        {product.sizes.length > 1 && <SizeCalculator product={product} onPick={(s) => { setSize(s); setSizeError(false); }} />}

        {/* Наличие по филиалам */}
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
          <p className="mb-2 text-sm font-semibold">Наличие {size && size !== "ONE" ? `размера ${size}` : ""} по филиалам</p>
          <ul className="space-y-2 text-sm">
            {BRANCHES.map((b) => {
              const qty = stockQty(product, b.id, size ?? undefined);
              const lvl = stockLevel(qty);
              return (
                <li key={b.id} className={`flex items-center justify-between gap-2 ${b.id === branchId ? "font-semibold" : "text-bone/70"}`}>
                  <span className="flex min-w-0 items-center gap-2"><StockDot level={lvl} /><span className="truncate">{b.name}</span></span>
                  <span className="shrink-0 tabular-nums">{lvl === "none" ? "Нет" : lvl === "last" ? "Последняя" : `${qty} шт.`}</span>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="text-sm leading-relaxed text-bone/75">
          <p>{product.description}</p>
          <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-bone/60">
            <dt>Состав</dt><dd className="text-bone/85">{product.material}</dd>
            <dt>Посадка</dt><dd className="text-bone/85">{product.fit}</dd>
          </dl>
        </div>

        {/* CTA — на мобильных липкая панель под большой палец */}
        <div className="pb-safe fixed inset-x-0 bottom-0 z-10 flex gap-2 border-t border-white/10 bg-obsidian-2/95 p-3 backdrop-blur-md md:static md:border-0 md:bg-transparent md:p-0">
          <motion.button
            type="button"
            whileTap={{ scale: 0.85 }}
            onClick={() => toggleFavorite(product.id)}
            aria-pressed={isFav}
            aria-label={isFav ? "Убрать из избранного" : "В избранное"}
            className="grid size-14 shrink-0 place-items-center rounded-2xl border border-white/15 bg-white/5"
          >
            <Heart className={`size-5 ${isFav ? "fill-sand text-sand" : ""}`} aria-hidden />
          </motion.button>
          <Button size="lg" className="flex-1" onClick={add}>
            <ShoppingBag className="size-5" aria-hidden /> В корзину
          </Button>
        </div>
        <Button
          variant="ghost"
          size="lg"
          className="w-full"
          disabled={size !== null && stockQty(product, branchId, size) === 0}
          onClick={() => requireSize() && setReserveOpen(true)}
        >
          <CalendarCheck className="size-5 text-sand" aria-hidden /> Забронировать в магазине на 24 часа
        </Button>

        {look && <CompleteTheLook look={look} anchor={size ? { productId: product.id, size } : undefined} />}
      </div>

      {size && <ReserveDialog open={reserveOpen} onClose={() => setReserveOpen(false)} product={product} size={size} />}
    </div>
  );
}

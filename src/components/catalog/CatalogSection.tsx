"use client";

import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, Heart, RotateCcw, SlidersHorizontal } from "lucide-react";
import { useDeferredValue, useMemo, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Overlay } from "@/components/ui/Overlay";
import { CATEGORIES } from "@/data/catalog";
import { getBranch } from "@/data/branches";
import { activeFilterCount, filterProducts } from "@/lib/filter";
import { pluralRu } from "@/lib/format";
import { useProducts } from "@/store/useProducts";
import { useShop } from "@/store/useShop";
import { useUi } from "@/store/useUi";
import { FilterPanel } from "./FilterPanel";
import { ProductCard, ProductCardSkeleton } from "./ProductCard";

export function CatalogSection() {
  const { products, status, error, load } = useProducts();
  const filters = useShop((s) => s.filters);
  const setFilters = useShop((s) => s.setFilters);
  const resetFilters = useShop((s) => s.resetFilters);
  const branchId = useShop((s) => s.branchId);
  const favorites = useShop((s) => s.favorites);
  const favoritesOnly = useUi((s) => s.favoritesOnly);
  const setFavoritesOnly = useUi((s) => s.setFavoritesOnly);
  const [sheetOpen, setSheetOpen] = useState(false);

  const deferredFilters = useDeferredValue(filters);
  const list = useMemo(
    () => filterProducts(products, deferredFilters, branchId, favoritesOnly ? favorites : null),
    [products, deferredFilters, branchId, favoritesOnly, favorites],
  );
  const activeCount = activeFilterCount(filters);
  const loading = status === "idle" || status === "loading";

  return (
    <section id="catalog" aria-labelledby="catalog-title" className="relative scroll-mt-16 bg-sand text-obsidian">
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,#f8f7f4_0%,transparent_60%)] opacity-70" />
      <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 md:py-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-khaki">Каталог</p>
            <h2 id="catalog-title" className="mt-2 font-display text-3xl font-bold tracking-[-0.03em] sm:text-5xl">
              {favoritesOnly ? "Избранное" : "Наличие сейчас"}
            </h2>
            <p className="mt-2 text-sm text-obsidian/60">
              Остатки: {getBranch(branchId).name} · обновлено сегодня в 09:00
            </p>
          </div>
          <div className="flex gap-2">
            {favoritesOnly && (
              <Button variant="outline" size="md" onClick={() => setFavoritesOnly(false)}>
                Весь каталог
              </Button>
            )}
            <Button variant="dark" size="md" onClick={() => setSheetOpen(true)} className="lg:hidden">
              <SlidersHorizontal className="size-4" aria-hidden /> Фильтры{activeCount > 0 && ` · ${activeCount}`}
            </Button>
          </div>
        </div>

        <div role="tablist" aria-label="Категории" className="no-scrollbar -mx-4 mt-6 flex gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
          {[{ id: "all" as const, label: "Все" }, ...CATEGORIES].map((c) => {
            const active = filters.category === c.id;
            return (
              <button
                key={c.id}
                role="tab"
                aria-selected={active}
                type="button"
                onClick={() => setFilters({ category: c.id })}
                className="relative h-11 shrink-0 rounded-full px-4 text-sm font-semibold"
              >
                {active && (
                  <motion.span layoutId="cat-pill" className="absolute inset-0 rounded-full bg-obsidian shadow-[var(--shadow-soft)]" transition={{ type: "spring", stiffness: 400, damping: 32 }} />
                )}
                <span className={`relative ${active ? "text-bone" : "text-obsidian/75"}`}>{c.label}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-6 grid gap-8 lg:grid-cols-[260px_1fr]">
          <aside className="hidden lg:block" aria-label="Фильтры">
            <div className="sticky top-24 rounded-3xl border border-black/10 bg-white/30 p-5 shadow-[var(--shadow-soft)] backdrop-blur-md">
              <FilterPanel />
              {activeCount > 0 && (
                <button type="button" onClick={resetFilters} className="mt-5 flex items-center gap-1.5 text-sm font-semibold text-forest-2 hover:underline">
                  <RotateCcw className="size-4" aria-hidden /> Сбросить фильтры
                </button>
              )}
            </div>
          </aside>

          <div aria-busy={loading} aria-live="polite">
            {!loading && status !== "error" && (
              <p className="mb-3 text-sm text-obsidian/60">
                {list.length} {pluralRu(list.length, ["товар", "товара", "товаров"])}
              </p>
            )}
            {status === "error" ? (
              <div role="alert" className="grid place-items-center rounded-3xl border border-black/10 bg-white/40 p-10 text-center">
                <AlertTriangle className="mb-3 size-8 text-danger" aria-hidden />
                <p className="font-semibold">{error ?? "Не удалось загрузить каталог"}</p>
                <p className="mt-1 text-sm text-obsidian/60">Проверьте интернет и попробуйте ещё раз.</p>
                <Button variant="dark" className="mt-5" onClick={() => void load()}>
                  <RotateCcw className="size-4" aria-hidden /> Повторить
                </Button>
              </div>
            ) : loading ? (
              <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3">
                {Array.from({ length: 6 }, (_, i) => <ProductCardSkeleton key={i} />)}
                <span className="sr-only" role="status">Загружаем каталог…</span>
              </div>
            ) : list.length === 0 ? (
              <div className="grid place-items-center rounded-3xl border border-dashed border-black/20 bg-white/30 p-10 text-center">
                {favoritesOnly ? <Heart className="mb-3 size-8 text-khaki" aria-hidden /> : <SlidersHorizontal className="mb-3 size-8 text-khaki" aria-hidden />}
                <p className="font-semibold">{favoritesOnly ? "В избранном пока пусто" : "Ничего не нашлось с такими фильтрами"}</p>
                <p className="mt-1 max-w-sm text-sm text-obsidian/60">
                  {favoritesOnly ? "Нажмите ♡ на карточке товара, чтобы сохранить его." : "Попробуйте другой размер, цвет или выберите другой филиал."}
                </p>
                <Button variant="dark" className="mt-5" onClick={() => (favoritesOnly ? setFavoritesOnly(false) : resetFilters())}>
                  {favoritesOnly ? "Смотреть каталог" : "Сбросить фильтры"}
                </Button>
              </div>
            ) : (
              <motion.ul layout className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3">
                <AnimatePresence mode="popLayout">
                  {list.map((p, i) => (
                    <li key={p.id} className="list-none">
                      <ProductCard product={p} index={i} />
                    </li>
                  ))}
                </AnimatePresence>
              </motion.ul>
            )}
          </div>
        </div>
      </div>

      <Overlay open={sheetOpen} onClose={() => setSheetOpen(false)} title="Фильтры" variant="sheet" tone="sand">
        <div className="px-5 pb-4">
          <FilterPanel />
        </div>
        <div className="sticky bottom-0 flex gap-2 border-t border-black/10 bg-sand/95 p-4 backdrop-blur-md">
          <Button variant="outline" className="flex-1 text-obsidian" onClick={resetFilters}>Сбросить</Button>
          <Button variant="dark" className="flex-[2]" onClick={() => setSheetOpen(false)}>
            Показать {list.length} {pluralRu(list.length, ["товар", "товара", "товаров"])}
          </Button>
        </div>
      </Overlay>
    </section>
  );
}

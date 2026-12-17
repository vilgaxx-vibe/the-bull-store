"use client";

import { motion } from "framer-motion";
import { Heart, Home, LayoutGrid, MapPin, ShoppingBag } from "lucide-react";
import { useCartTotals } from "@/components/checkout/useCartTotals";
import { formatSom } from "@/lib/format";
import { useShop } from "@/store/useShop";
import { useUi } from "@/store/useUi";

/** Нижнее меню под большой палец (только мобильные). */
export function BottomNav() {
  const { count, total } = useCartTotals();
  const favCount = useShop((s) => s.favorites.length);
  const setCartOpen = useUi((s) => s.setCartOpen);
  const setBranchOpen = useUi((s) => s.setBranchPickerOpen);
  const setFavoritesOnly = useUi((s) => s.setFavoritesOnly);

  const item = "flex flex-1 flex-col items-center justify-center gap-0.5 py-2 text-[11px] font-medium text-bone/70 active:text-bone";

  return (
    <nav aria-label="Мобильная навигация" className="pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-obsidian/85 backdrop-blur-md md:hidden">
      <div className="flex h-16 items-stretch px-1">
        <a href="#top" className={item}><Home className="size-5" aria-hidden />Главная</a>
        <a href="#catalog" onClick={() => setFavoritesOnly(false)} className={item}><LayoutGrid className="size-5" aria-hidden />Каталог</a>
        <div className="relative flex flex-1 justify-center">
          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            onClick={() => setCartOpen(true)}
            aria-label={`Корзина: ${count} товаров на ${formatSom(total)}`}
            className="absolute -top-6 grid size-16 place-items-center rounded-full border-4 border-obsidian bg-gradient-to-b from-forest-2 to-forest shadow-[var(--shadow-glow)]"
          >
            <ShoppingBag className="size-6" aria-hidden />
            {count > 0 && <span className="absolute -right-1 -top-1 grid min-w-6 place-items-center rounded-full bg-sand px-1 text-xs font-bold text-obsidian">{count}</span>}
          </motion.button>
        </div>
        <a href="#catalog" onClick={() => setFavoritesOnly(true)} className={`${item} relative`}>
          <Heart className="size-5" aria-hidden />Избранное
          {favCount > 0 && <span className="absolute right-[22%] top-1 size-2 rounded-full bg-sand" aria-hidden />}
        </a>
        <button type="button" onClick={() => setBranchOpen(true)} className={item}><MapPin className="size-5" aria-hidden />Филиал</button>
      </div>
    </nav>
  );
}

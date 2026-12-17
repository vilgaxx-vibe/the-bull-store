"use client";

import { motion, useMotionValueEvent, useScroll } from "framer-motion";
import { ChevronDown, Heart, MapPin, ShoppingBag } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { getBranch } from "@/data/branches";
import { useCartTotals } from "@/components/checkout/useCartTotals";
import { useShop } from "@/store/useShop";
import { useUi } from "@/store/useUi";
import { BrandMark } from "./BrandMark";

export function Header() {
  const branchId = useShop((s) => s.branchId);
  const favCount = useShop((s) => s.favorites.length);
  const { count } = useCartTotals();
  const setCartOpen = useUi((s) => s.setCartOpen);
  const setBranchOpen = useUi((s) => s.setBranchPickerOpen);
  const setFavoritesOnly = useUi((s) => s.setFavoritesOnly);
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  useMotionValueEvent(scrollY, "change", (v) => setScrolled(v > 24));

  return (
    <motion.header
      className={`fixed inset-x-0 top-0 z-40 transition-[background-color,border-color,backdrop-filter] duration-300 ${scrolled ? "border-b border-white/10 bg-obsidian/75 backdrop-blur-md" : "border-b border-transparent"}`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5 rounded-full" aria-label="The Bull — на главную">
          <BrandMark size={38} />
          <span className="hidden font-display text-[15px] font-bold tracking-tight sm:inline">THE BULL</span>
        </Link>

        <button
          type="button"
          onClick={() => setBranchOpen(true)}
          className="ml-1 flex min-w-0 items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-2 text-sm backdrop-blur-md transition-colors hover:bg-white/10"
          aria-label={`Филиал: ${getBranch(branchId).name}. Сменить`}
        >
          <MapPin className="size-4 shrink-0 text-sand" aria-hidden />
          <span className="truncate">{getBranch(branchId).short}</span>
          <ChevronDown className="size-4 shrink-0 opacity-60" aria-hidden />
        </button>

        <nav aria-label="Основная навигация" className="ml-auto hidden items-center gap-6 text-sm text-bone/70 md:flex">
          <a href="#catalog" className="hover:text-bone">Каталог</a>
          <a href="#looks" className="hover:text-bone">Образы</a>
          <a href="#branches" className="hover:text-bone">Магазины</a>
        </nav>

        <div className="ml-auto flex items-center gap-2 md:ml-4">
          <a
            href="#catalog"
            onClick={() => setFavoritesOnly(true)}
            className="relative hidden size-10 place-items-center rounded-full bg-white/5 hover:bg-white/10 md:grid"
            aria-label={`Избранное: ${favCount}`}
          >
            <Heart className="size-5" aria-hidden />
            {favCount > 0 && <span className="absolute -right-0.5 -top-0.5 grid min-w-5 place-items-center rounded-full bg-sand px-1 text-[11px] font-bold text-obsidian">{favCount}</span>}
          </a>
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="relative grid size-10 place-items-center rounded-full bg-gradient-to-b from-forest-2 to-forest shadow-[var(--shadow-glow)]"
            aria-label={`Корзина: ${count} товаров`}
          >
            <ShoppingBag className="size-5" aria-hidden />
            {count > 0 && (
              <motion.span key={count} initial={{ scale: 0.4 }} animate={{ scale: 1 }} className="absolute -right-1 -top-1 grid min-w-5 place-items-center rounded-full bg-sand px-1 text-[11px] font-bold text-obsidian">
                {count}
              </motion.span>
            )}
          </button>
        </div>
      </div>
    </motion.header>
  );
}

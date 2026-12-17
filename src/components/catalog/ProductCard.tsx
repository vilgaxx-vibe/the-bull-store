"use client";

import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { Heart } from "lucide-react";
import Image from "next/image";
import { Badge, StockDot } from "@/components/ui/Badge";
import { formatSom } from "@/lib/format";
import { stockLabel } from "@/services/inventoryService";
import { useShop } from "@/store/useShop";
import { useUi } from "@/store/useUi";
import type { Product } from "@/types";
import { ProductArt } from "./ProductArt";

const BADGE_LABEL = { new: "New", hit: "Хит", sale: "Sale" } as const;
const BADGE_TONE = { new: "forest", hit: "dark", sale: "danger" } as const;

export function ProductCard({ product, index }: { product: Product; index: number }) {
  const branchId = useShop((s) => s.branchId);
  const isFav = useShop((s) => s.favorites.includes(product.id));
  const toggleFavorite = useShop((s) => s.toggleFavorite);
  const openProduct = useUi((s) => s.openProduct);
  const stock = stockLabel(product, branchId);

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [7, -7]), { stiffness: 200, damping: 18 });
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-9, 9]), { stiffness: 200, damping: 18 });
  const glareX = useTransform(mx, [-0.5, 0.5], ["0%", "100%"]);

  const onMove = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };
  const onLeave = () => {
    mx.set(0);
    my.set(0);
  };

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.4, delay: Math.min(index, 8) * 0.04, ease: [0.22, 1, 0.36, 1] }}
      style={{ perspective: 900 }}
      className="group"
    >
      <motion.div
        onPointerMove={onMove}
        onPointerLeave={onLeave}
        style={{ rotateX: rx, rotateY: ry, transformStyle: "preserve-3d" }}
        className="relative overflow-hidden rounded-[22px] border border-black/10 bg-gradient-to-b from-[#ece6db] to-sand-2/70 shadow-[var(--shadow-lift)] transition-shadow"
      >
        <button
          type="button"
          onClick={() => openProduct(product.slug)}
          className="block w-full text-left"
          aria-label={`${product.name}, ${product.colorName}, ${formatSom(product.price)}. Подробнее`}
        >
          <div className="relative aspect-[4/5] overflow-hidden">
            <div aria-hidden className="absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,#f8f7f4_0%,transparent_65%)]" />
            {product.images[0] ? (
              <Image src={product.images[0]} alt="" fill sizes="(max-width: 768px) 50vw, 25vw" className="object-cover" />
            ) : (
              <ProductArt
                art={product.art}
                color={product.color}
                className="absolute inset-0 m-auto size-[86%] transition-transform duration-500 ease-out group-hover:scale-[1.04]"
              />
            )}
            <motion.div
              aria-hidden
              style={{ left: glareX }}
              className="pointer-events-none absolute -top-1/2 h-[200%] w-1/3 -translate-x-1/2 rotate-12 bg-gradient-to-r from-transparent via-white/25 to-transparent opacity-0 transition-opacity group-hover:opacity-100"
            />
            <div className="absolute left-2.5 top-2.5 flex flex-wrap gap-1">
              {product.badges.map((b) => (
                <Badge key={b} tone={BADGE_TONE[b]}>{BADGE_LABEL[b]}</Badge>
              ))}
            </div>
          </div>
          <div className="space-y-1.5 border-t border-black/5 bg-white/35 p-3 backdrop-blur-md sm:p-4" style={{ transform: "translateZ(24px)" }}>
            <h3 className="line-clamp-1 text-sm font-bold text-obsidian sm:text-base">{product.name}</h3>
            <p className="text-xs text-obsidian/55">{product.colorName}</p>
            <p className="flex items-baseline gap-2">
              <span className="font-display text-base font-bold tracking-tight text-obsidian sm:text-lg">{formatSom(product.price)}</span>
              {product.oldPrice && <s className="text-xs text-obsidian/45">{formatSom(product.oldPrice)}</s>}
            </p>
            <p className="flex items-center gap-1.5 text-[11px] font-semibold text-obsidian/70 sm:text-xs">
              <StockDot level={stock.level} />
              <span className="line-clamp-1">{stock.text}</span>
            </p>
          </div>
        </button>
        <motion.button
          type="button"
          whileTap={{ scale: 0.8 }}
          onClick={() => toggleFavorite(product.id)}
          aria-pressed={isFav}
          aria-label={isFav ? `Убрать «${product.name}» из избранного` : `Добавить «${product.name}» в избранное`}
          className="absolute right-2.5 top-2.5 grid size-10 place-items-center rounded-full border border-black/10 bg-white/60 text-obsidian backdrop-blur-md"
        >
          <Heart className={`size-[18px] ${isFav ? "fill-forest-2 text-forest-2" : ""}`} aria-hidden />
        </motion.button>
      </motion.div>
    </motion.article>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-[22px] border border-black/10 bg-white/30" aria-hidden>
      <div className="skeleton aspect-[4/5]" />
      <div className="space-y-2 p-4">
        <div className="skeleton h-4 w-3/4 rounded" />
        <div className="skeleton h-3 w-1/3 rounded" />
        <div className="skeleton h-5 w-1/2 rounded" />
      </div>
    </div>
  );
}

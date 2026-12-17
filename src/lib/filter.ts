import { stockQty } from "@/services/inventoryService";
import type { Filters, PriceRange } from "@/store/useShop";
import type { BranchId, Product } from "@/types";

const PRICE: Record<PriceRange, [number, number]> = {
  all: [0, Infinity],
  to3000: [0, 3000],
  "3000-6000": [3000, 6000],
  "6000-10000": [6000, 10000],
  from10000: [10000, Infinity],
};

export const PRICE_LABELS: Record<PriceRange, string> = {
  all: "Любая",
  to3000: "до 3 000 с",
  "3000-6000": "3 000–6 000 с",
  "6000-10000": "6 000–10 000 с",
  from10000: "от 10 000 с",
};

export const SORT_LABELS = {
  popular: "Популярные",
  new: "Новинки",
  "price-asc": "Сначала дешевле",
  "price-desc": "Сначала дороже",
} as const;

const popularity = (p: Product) => (p.badges.includes("hit") ? 2 : 0) + (p.badges.includes("new") ? 1 : 0);

export function filterProducts(products: Product[], f: Filters, branchId: BranchId, favorites: string[] | null): Product[] {
  const [min, max] = PRICE[f.price];
  const list = products.filter((p) => {
    if (favorites && !favorites.includes(p.id)) return false;
    if (f.category !== "all" && p.category !== f.category) return false;
    if (f.colors.length && !f.colors.includes(p.color)) return false;
    if (p.price < min || p.price >= max) return false;
    if (f.sizes.length) {
      const match = f.sizes.filter((s) => p.sizes.includes(s));
      if (match.length === 0 && !p.sizes.includes("ONE")) return false;
      if (f.inBranchOnly && !match.some((s) => stockQty(p, branchId, s) > 0) && !p.sizes.includes("ONE")) return false;
    }
    if (f.inBranchOnly && stockQty(p, branchId) === 0) return false;
    return true;
  });
  const sorted = [...list];
  switch (f.sort) {
    case "price-asc": sorted.sort((a, b) => a.price - b.price); break;
    case "price-desc": sorted.sort((a, b) => b.price - a.price); break;
    case "new": sorted.sort((a, b) => Number(b.badges.includes("new")) - Number(a.badges.includes("new"))); break;
    default: sorted.sort((a, b) => popularity(b) - popularity(a));
  }
  return sorted;
}

export function activeFilterCount(f: Filters): number {
  return f.sizes.length + f.colors.length + (f.price !== "all" ? 1 : 0) + (f.inBranchOnly ? 1 : 0);
}

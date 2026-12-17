"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { DEFAULT_BRANCH } from "@/data/branches";
import type { BranchId, CartItem, Category, ColorId, Size } from "@/types";

export type SortKey = "popular" | "price-asc" | "price-desc" | "new";
export type PriceRange = "all" | "to3000" | "3000-6000" | "6000-10000" | "from10000";

export interface Filters {
  category: Category | "all";
  sizes: Size[];
  colors: ColorId[];
  price: PriceRange;
  inBranchOnly: boolean;
  sort: SortKey;
}

export const DEFAULT_FILTERS: Filters = {
  category: "all",
  sizes: [],
  colors: [],
  price: "all",
  inBranchOnly: false,
  sort: "popular",
};

interface ShopState {
  branchId: BranchId;
  cart: CartItem[];
  favorites: string[];
  filters: Filters;
  setBranch: (id: BranchId) => void;
  addToCart: (items: CartItem[]) => void;
  setQty: (productId: string, size: Size, qty: number) => void;
  removeFromCart: (productId: string, size: Size) => void;
  restoreCartItem: (item: CartItem, index: number) => void;
  clearCart: () => void;
  toggleFavorite: (productId: string) => void;
  setFilters: (patch: Partial<Filters>) => void;
  resetFilters: () => void;
}

const sameLine = (a: CartItem, productId: string, size: Size) => a.productId === productId && a.size === size;

export const useShop = create<ShopState>()(
  persist(
    (set) => ({
      branchId: DEFAULT_BRANCH,
      cart: [],
      favorites: [],
      filters: DEFAULT_FILTERS,
      setBranch: (branchId) => set({ branchId }),
      addToCart: (items) =>
        set((s) => {
          const cart = [...s.cart];
          for (const item of items) {
            const idx = cart.findIndex((c) => sameLine(c, item.productId, item.size));
            if (idx >= 0) cart[idx] = { ...cart[idx], qty: Math.min(10, cart[idx].qty + item.qty) };
            else cart.push(item);
          }
          return { cart };
        }),
      setQty: (productId, size, qty) =>
        set((s) => ({
          cart: s.cart.map((c) => (sameLine(c, productId, size) ? { ...c, qty: Math.max(1, Math.min(10, qty)) } : c)),
        })),
      removeFromCart: (productId, size) => set((s) => ({ cart: s.cart.filter((c) => !sameLine(c, productId, size)) })),
      restoreCartItem: (item, index) =>
        set((s) => {
          const cart = [...s.cart];
          cart.splice(Math.min(index, cart.length), 0, item);
          return { cart };
        }),
      clearCart: () => set({ cart: [] }),
      toggleFavorite: (id) =>
        set((s) => ({ favorites: s.favorites.includes(id) ? s.favorites.filter((f) => f !== id) : [...s.favorites, id] })),
      setFilters: (patch) => set((s) => ({ filters: { ...s.filters, ...patch } })),
      resetFilters: () => set((s) => ({ filters: { ...DEFAULT_FILTERS, sort: s.filters.sort } })),
    }),
    {
      name: "the-bull-shop",
      version: 1,
      // На сервере хранилища нет (и в Node 22+ глобальный localStorage выдаёт предупреждение) — не трогаем его.
      storage: createJSONStorage(() => {
        if (typeof window === "undefined") throw new Error("localStorage is browser-only");
        return window.localStorage;
      }),
      skipHydration: true,
      partialize: (s) => ({ branchId: s.branchId, cart: s.cart, favorites: s.favorites, filters: s.filters }),
    },
  ),
);

"use client";

import { useMemo } from "react";
import { computeTotals, type CartTotals } from "@/lib/pricing";
import { useProducts } from "@/store/useProducts";
import { useShop } from "@/store/useShop";

export function useCartTotals(): CartTotals {
  const cart = useShop((s) => s.cart);
  const products = useProducts((s) => s.products);
  return useMemo(() => computeTotals(cart, products), [cart, products]);
}

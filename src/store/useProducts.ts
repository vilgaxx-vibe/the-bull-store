"use client";

import { create } from "zustand";
import { inventoryService } from "@/services/inventoryService";
import type { Product } from "@/types";

interface ProductsState {
  products: Product[];
  status: "idle" | "loading" | "ready" | "error";
  error?: string;
  load: () => Promise<void>;
}

export const useProducts = create<ProductsState>()((set, get) => ({
  products: [],
  status: "idle",
  load: async () => {
    if (get().status === "loading") return;
    set({ status: "loading", error: undefined });
    try {
      const products = await inventoryService.listProducts();
      set({ products, status: "ready" });
    } catch (e) {
      set({ status: "error", error: e instanceof Error ? e.message : "Ошибка загрузки" });
    }
  },
}));

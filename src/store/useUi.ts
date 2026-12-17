"use client";

import { create } from "zustand";

export interface Toast {
  id: number;
  text: string;
  action?: { label: string; run: () => void };
}

interface UiState {
  cartOpen: boolean;
  branchPickerOpen: boolean;
  favoritesOnly: boolean;
  productSlug: string | null;
  openProduct: (slug: string | null) => void;
  toasts: Toast[];
  setCartOpen: (open: boolean) => void;
  setBranchPickerOpen: (open: boolean) => void;
  setFavoritesOnly: (v: boolean) => void;
  toast: (text: string, action?: Toast["action"]) => void;
  dismissToast: (id: number) => void;
}

let toastId = 0;

export const useUi = create<UiState>()((set, get) => ({
  cartOpen: false,
  branchPickerOpen: false,
  favoritesOnly: false,
  productSlug: null,
  openProduct: (productSlug) => {
    set({ productSlug });
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    if (productSlug) url.searchParams.set("p", productSlug);
    else url.searchParams.delete("p");
    window.history.replaceState(null, "", url);
  },
  toasts: [],
  setCartOpen: (cartOpen) => set({ cartOpen }),
  setBranchPickerOpen: (branchPickerOpen) => set({ branchPickerOpen }),
  setFavoritesOnly: (favoritesOnly) => set({ favoritesOnly }),
  toast: (text, action) => {
    const id = ++toastId;
    set((s) => ({ toasts: [...s.toasts.slice(-2), { id, text, action }] }));
    setTimeout(() => get().dismissToast(id), action ? 6000 : 3200);
  },
  dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}));

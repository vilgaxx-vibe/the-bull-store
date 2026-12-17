"use client";

import { MotionConfig } from "framer-motion";
import { useEffect } from "react";
import { useProducts } from "@/store/useProducts";
import { useShop } from "@/store/useShop";
import { useUi } from "@/store/useUi";
import { Toaster } from "@/components/ui/Toaster";

export function Providers({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    void useShop.persist.rehydrate();
    void useProducts.getState().load();
    const slug = new URLSearchParams(window.location.search).get("p");
    if (slug) useUi.setState({ productSlug: slug });
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      {children}
      <Toaster />
    </MotionConfig>
  );
}

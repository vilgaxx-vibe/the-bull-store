"use client";

import { useEffect, useState } from "react";
import { useShop } from "./useShop";

/** true, когда корзина/филиал восстановлены из localStorage. */
export function useHydrated(): boolean {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    if (useShop.persist.hasHydrated()) setHydrated(true);
    return useShop.persist.onFinishHydration(() => setHydrated(true));
  }, []);
  return hydrated;
}

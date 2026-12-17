"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";

function Skeleton() {
  return (
    <div className="absolute inset-0 grid place-items-center" role="status" aria-label="Загрузка 3D-эмблемы">
      <div className="size-48 animate-pulse rounded-full bg-gradient-to-br from-forest-2/40 to-transparent blur-xl" />
    </div>
  );
}

const BullScene = dynamic(() => import("./BullScene"), { ssr: false, loading: () => <Skeleton /> });

function supportsWebGL(): boolean {
  try {
    const c = document.createElement("canvas");
    return Boolean(c.getContext("webgl2") ?? c.getContext("webgl"));
  } catch {
    return false;
  }
}

interface Props {
  modelUrl?: string;
  className?: string;
}

/** Интерактивная 3D-эмблема The Bull. Без WebGL — показывает фирменный 2D-логотип. */
export function Bull3DLogo({ modelUrl, className }: Props) {
  const reduced = useReducedMotion() ?? false;
  const [mode, setMode] = useState<"pending" | "3d" | "2d">("pending");

  useEffect(() => {
    setMode(supportsWebGL() ? "3d" : "2d");
  }, []);

  return (
    <div className={`relative ${className ?? ""}`}>
      <div aria-hidden className="absolute inset-[12%] rounded-full bg-forest-2/35 blur-3xl" />
      {mode === "pending" && <Skeleton />}
      {mode === "3d" && <BullScene modelUrl={modelUrl} reducedMotion={reduced} />}
      {mode === "2d" && (
        <div className="absolute inset-0 grid place-items-center">
          <Image src="/bull-logo.jpg" alt="The Bull" width={260} height={260} className="rounded-full" />
        </div>
      )}
    </div>
  );
}

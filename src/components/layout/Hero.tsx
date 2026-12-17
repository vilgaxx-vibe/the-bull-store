"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowDown, Clock3, MapPin, ShieldCheck } from "lucide-react";
import { useRef } from "react";
import { Bull3DLogo } from "@/components/3d/Bull3DLogo";
import { useUi } from "@/store/useUi";

const STATS = [
  { icon: MapPin, value: "3", label: "магазина в Бишкеке" },
  { icon: Clock3, value: "15 мин", label: "сборка самовывоза" },
  { icon: ShieldCheck, value: "24 ч", label: "бронь без оплаты" },
];

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const yText = useTransform(scrollYProgress, [0, 1], ["0%", "35%"]);
  const yBull = useTransform(scrollYProgress, [0, 1], ["0%", "-12%"]);
  const fade = useTransform(scrollYProgress, [0, 0.8], [1, 0]);
  const setBranchOpen = useUi((s) => s.setBranchPickerOpen);

  return (
    <section ref={ref} id="top" className="grain relative isolate overflow-hidden bg-obsidian pt-16">
      {/* Глубина: слои свечения */}
      <div aria-hidden className="absolute inset-0 -z-10">
        <div className="absolute -left-1/4 top-0 h-[80vh] w-[80vw] rounded-full bg-forest/70 blur-[120px]" />
        <div className="absolute -right-1/4 bottom-0 h-[60vh] w-[60vw] rounded-full bg-forest-2/30 blur-[140px]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,#0d0f0e_85%)]" />
        <div className="absolute inset-0 opacity-[0.06] [background-image:linear-gradient(#f8f7f4_1px,transparent_1px),linear-gradient(90deg,#f8f7f4_1px,transparent_1px)] [background-size:64px_64px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" />
      </div>

      <div className="mx-auto grid min-h-[calc(100svh-4rem)] max-w-7xl items-center gap-4 px-4 pb-24 sm:px-6 md:grid-cols-[1.05fr_1fr] md:pb-16">
        <motion.div style={{ y: yText, opacity: fade }} className="order-2 md:order-1">
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-sand backdrop-blur-md"
          >
            <span className="size-1.5 rounded-full bg-emerald-400 shadow-[0_0_10px_#34d399]" /> Новая коллекция · Зима 2026
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="font-display text-[clamp(2.4rem,8vw,5.5rem)] font-bold leading-[0.95] tracking-[-0.04em]"
          >
            Одевайся
            <br />
            <span className="bg-gradient-to-r from-sand via-bone to-sand-2 bg-clip-text text-transparent">как The Bull</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.18 }}
            className="mt-5 max-w-md text-base leading-relaxed text-bone/70 sm:text-lg"
          >
            Streetwear и smart-casual для мужчин Бишкека. Смотри наличие в своём ТЦ, бронируй размер на 24 часа и забирай через 15 минут.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.26 }} className="mt-8 flex flex-wrap gap-3">
            <a
              href="#catalog"
              className="inline-flex h-14 items-center gap-2 rounded-2xl bg-gradient-to-b from-sand to-sand-2 px-6 font-semibold text-obsidian shadow-[0_1px_0_0_rgb(255_255_255/0.5)_inset,0_14px_30px_-10px_rgb(221_212_197/0.45)] transition-[filter] hover:brightness-105"
            >
              Смотреть каталог <ArrowDown className="size-4" aria-hidden />
            </a>
            <button
              type="button"
              onClick={() => setBranchOpen(true)}
              className="inline-flex h-14 items-center gap-2 rounded-2xl border border-white/15 bg-white/5 px-6 font-semibold backdrop-blur-md transition-colors hover:bg-white/10"
            >
              <MapPin className="size-4 text-sand" aria-hidden /> Выбрать филиал
            </button>
          </motion.div>
          <ul className="mt-10 grid max-w-lg grid-cols-3 gap-2 sm:gap-3">
            {STATS.map(({ icon: Icon, value, label }, i) => (
              <motion.li
                key={label}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.34 + i * 0.06 }}
                className="rounded-2xl border border-white/10 bg-white/[0.04] p-3 shadow-[var(--shadow-soft)] backdrop-blur-md sm:p-4"
              >
                <Icon className="mb-2 size-4 text-sand" aria-hidden />
                <span className="block font-display text-lg font-bold tracking-tight sm:text-2xl">{value}</span>
                <span className="block text-[11px] leading-tight text-bone/55 sm:text-xs">{label}</span>
              </motion.li>
            ))}
          </ul>
        </motion.div>

        <motion.div style={{ y: yBull }} className="order-1 md:order-2">
          <Bull3DLogo className="mx-auto aspect-square w-full max-w-[min(88vw,560px)]" />
        </motion.div>
      </div>
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-b from-transparent to-sand/10" />
    </section>
  );
}

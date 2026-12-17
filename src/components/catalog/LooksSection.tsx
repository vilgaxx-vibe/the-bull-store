"use client";

import { motion } from "framer-motion";
import { LOOKS } from "@/data/catalog";
import { useProducts } from "@/store/useProducts";
import { CompleteTheLook } from "./CompleteTheLook";

export function LooksSection() {
  const status = useProducts((s) => s.status);
  return (
    <section id="looks" aria-labelledby="looks-title" className="grain relative scroll-mt-16 overflow-hidden bg-gradient-to-b from-khaki via-graphite to-obsidian">
      <div aria-hidden className="absolute -left-40 top-20 size-[520px] rounded-full bg-khaki-2/30 blur-[120px]" />
      <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-24">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-80px" }}>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-sand">Стилисты The Bull</p>
          <h2 id="looks-title" className="mt-2 max-w-2xl font-display text-3xl font-bold tracking-[-0.03em] sm:text-5xl">Собери полный образ — скидка 10% на сет</h2>
          <p className="mt-3 max-w-xl text-bone/65">Готовые комплекты, которые уже собраны под Бишкек. Добавь весь образ одной кнопкой — скидка применится в корзине автоматически.</p>
        </motion.div>
        <div className="mt-10 grid gap-5 lg:grid-cols-2">
          {status === "ready"
            ? LOOKS.map((look, i) => (
                <motion.div key={look.id} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }} transition={{ delay: (i % 2) * 0.08 }}>
                  <CompleteTheLook look={look} />
                </motion.div>
              ))
            : Array.from({ length: 2 }, (_, i) => <div key={i} className="skeleton-dark h-80 rounded-3xl" aria-hidden />)}
        </div>
      </div>
    </section>
  );
}

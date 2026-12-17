"use client";

import { motion } from "framer-motion";
import { Clock, ExternalLink, MapPin, Phone } from "lucide-react";
import { BRANCHES } from "@/data/branches";
import { useShop } from "@/store/useShop";

export function BranchesSection() {
  const branchId = useShop((s) => s.branchId);
  const setBranch = useShop((s) => s.setBranch);
  return (
    <section id="branches" aria-labelledby="branches-title" className="scroll-mt-16 bg-sand text-obsidian">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-20">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-khaki">Магазины</p>
        <h2 id="branches-title" className="mt-2 font-display text-3xl font-bold tracking-[-0.03em] sm:text-5xl">Примерь в Бишкеке</h2>
        <ul className="mt-8 grid gap-4 md:grid-cols-3">
          {BRANCHES.map((b, i) => {
            const active = b.id === branchId;
            return (
              <motion.li
                key={b.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.06 }}
                className={`flex flex-col rounded-3xl border p-5 shadow-[var(--shadow-lift)] ${active ? "border-forest-2 bg-obsidian text-bone" : "border-black/10 bg-white/40 backdrop-blur-md"}`}
              >
                <MapPin className={`size-6 ${active ? "text-sand" : "text-forest-2"}`} aria-hidden />
                <h3 className="mt-3 font-display text-lg font-bold">{b.name}</h3>
                <p className="mt-1 text-sm opacity-70">{b.address}</p>
                <p className="mt-3 flex items-center gap-2 text-sm"><Clock className="size-4 opacity-60" aria-hidden /> {b.hours}</p>
                <p className="mt-1 flex items-center gap-2 text-sm"><Phone className="size-4 opacity-60" aria-hidden /> <a href={`tel:${b.phone.replace(/[^\d+]/g, "")}`} className="hover:underline">{b.phone}</a></p>
                <div className="mt-5 flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    aria-pressed={active}
                    onClick={() => setBranch(b.id)}
                    className={`h-10 rounded-xl px-4 text-sm font-semibold ${active ? "bg-sand text-obsidian" : "bg-obsidian text-bone"}`}
                  >
                    {active ? "Ваш филиал" : "Выбрать"}
                  </button>
                  <a href={b.mapUrl} target="_blank" rel="noopener noreferrer" className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-current/20 px-4 text-sm font-semibold">
                    2ГИС <ExternalLink className="size-3.5" aria-hidden /><span className="sr-only">(откроется в новой вкладке)</span>
                  </a>
                </div>
              </motion.li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

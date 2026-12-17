"use client";

import { APPAREL_SIZES, COLORS, SHOE_SIZES } from "@/data/catalog";
import { getBranch } from "@/data/branches";
import { PRICE_LABELS, SORT_LABELS } from "@/lib/filter";
import { useShop, type PriceRange, type SortKey } from "@/store/useShop";
import type { ColorId, Size } from "@/types";

function toggle<T>(arr: T[], v: T): T[] {
  return arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v];
}

const chip = (active: boolean) =>
  `min-h-10 rounded-xl border px-3 text-sm font-semibold transition-[background-color,border-color,color,box-shadow] ${
    active ? "border-obsidian bg-obsidian text-bone shadow-[var(--shadow-soft)]" : "border-black/10 bg-white/40 text-obsidian hover:bg-white/70"
  }`;

export function FilterPanel() {
  const f = useShop((s) => s.filters);
  const setFilters = useShop((s) => s.setFilters);
  const branchId = useShop((s) => s.branchId);

  return (
    <div className="space-y-6 text-obsidian">
      <fieldset>
        <legend className="mb-2 text-xs font-bold uppercase tracking-widest text-obsidian/60">Сортировка</legend>
        <select
          value={f.sort}
          onChange={(e) => setFilters({ sort: e.target.value as SortKey })}
          className="h-11 w-full rounded-xl border border-black/10 bg-white/60 px-3 text-sm font-semibold"
          aria-label="Сортировка"
        >
          {(Object.keys(SORT_LABELS) as SortKey[]).map((k) => (
            <option key={k} value={k}>{SORT_LABELS[k]}</option>
          ))}
        </select>
      </fieldset>

      <label className="flex cursor-pointer items-center justify-between gap-3 rounded-2xl border border-black/10 bg-white/40 p-3">
        <span className="text-sm">
          <span className="block font-semibold">Только в наличии</span>
          <span className="text-obsidian/60">в филиале «{getBranch(branchId).short}»</span>
        </span>
        <input
          type="checkbox"
          checked={f.inBranchOnly}
          onChange={(e) => setFilters({ inBranchOnly: e.target.checked })}
          className="size-5 accent-forest-2"
        />
      </label>

      <fieldset>
        <legend className="mb-2 text-xs font-bold uppercase tracking-widest text-obsidian/60">Размер одежды</legend>
        <div className="flex flex-wrap gap-2">
          {APPAREL_SIZES.map((s) => (
            <button key={s} type="button" aria-pressed={f.sizes.includes(s)} onClick={() => setFilters({ sizes: toggle<Size>(f.sizes, s) })} className={`${chip(f.sizes.includes(s))} min-w-12`}>
              {s}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-2 text-xs font-bold uppercase tracking-widest text-obsidian/60">Размер обуви</legend>
        <div className="flex flex-wrap gap-2">
          {SHOE_SIZES.map((s) => (
            <button key={s} type="button" aria-pressed={f.sizes.includes(s)} onClick={() => setFilters({ sizes: toggle<Size>(f.sizes, s) })} className={`${chip(f.sizes.includes(s))} min-w-12`}>
              {s}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-2 text-xs font-bold uppercase tracking-widest text-obsidian/60">Цвет</legend>
        <div className="flex flex-wrap gap-2">
          {COLORS.map((c) => {
            const active = f.colors.includes(c.id);
            return (
              <button key={c.id} type="button" aria-pressed={active} onClick={() => setFilters({ colors: toggle<ColorId>(f.colors, c.id) })} className={`${chip(active)} flex items-center gap-2`}>
                <span aria-hidden className="size-4 rounded-full ring-1 ring-black/20" style={{ background: c.hex }} />
                {c.label}
              </button>
            );
          })}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-2 text-xs font-bold uppercase tracking-widest text-obsidian/60">Цена, сом</legend>
        <div className="flex flex-wrap gap-2">
          {(Object.keys(PRICE_LABELS) as PriceRange[]).map((k) => (
            <button key={k} type="button" aria-pressed={f.price === k} onClick={() => setFilters({ price: k })} className={chip(f.price === k)}>
              {PRICE_LABELS[k]}
            </button>
          ))}
        </div>
      </fieldset>
    </div>
  );
}

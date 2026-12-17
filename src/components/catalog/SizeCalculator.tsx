"use client";

import { Ruler } from "lucide-react";
import { useState } from "react";
import { isApparel, recommendApparelSize, recommendShoeSize, SHOE_TABLE, SIZE_TABLE } from "@/lib/sizing";
import type { Product, Size } from "@/types";

interface Props {
  product: Product;
  onPick: (size: Size) => void;
}

export function SizeCalculator({ product, onPick }: Props) {
  const apparel = isApparel(product.category);
  const [height, setHeight] = useState("");
  const [weight, setWeight] = useState("");
  const [foot, setFoot] = useState("");

  const apparelRec = apparel && height && weight ? recommendApparelSize(Number(height), Number(weight), product.fit) : null;
  const shoeRec = !apparel && foot ? recommendShoeSize(Number(foot.replace(",", "."))) : null;
  const touched = apparel ? Boolean(height && weight) : Boolean(foot);
  const rec: Size | null = apparel ? (apparelRec?.size ?? null) : shoeRec;

  const field = "h-11 w-full rounded-xl border border-white/15 bg-white/5 px-3 text-base tabular-nums";

  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
      <p className="mb-3 flex items-center gap-2 text-sm font-semibold">
        <Ruler className="size-4 text-sand" aria-hidden /> Подбор размера
      </p>
      {apparel ? (
        <div className="grid grid-cols-2 gap-2">
          <label className="text-xs text-bone/60">
            Рост, см
            <input inputMode="numeric" type="number" min={150} max={210} value={height} onChange={(e) => setHeight(e.target.value)} placeholder="183" className={`${field} mt-1`} />
          </label>
          <label className="text-xs text-bone/60">
            Вес, кг
            <input inputMode="numeric" type="number" min={45} max={140} value={weight} onChange={(e) => setWeight(e.target.value)} placeholder="78" className={`${field} mt-1`} />
          </label>
        </div>
      ) : (
        <label className="block text-xs text-bone/60">
          Длина стопы, см
          <input inputMode="decimal" value={foot} onChange={(e) => setFoot(e.target.value)} placeholder="27.0" className={`${field} mt-1`} />
        </label>
      )}

      <div aria-live="polite" className="mt-3 min-h-6 text-sm">
        {rec ? (
          <div className="flex flex-wrap items-center gap-2">
            <span>Ваш размер:</span>
            <span className="rounded-lg bg-sand px-2 py-0.5 font-display font-bold text-obsidian">{rec}</span>
            <button type="button" onClick={() => onPick(rec)} className="font-semibold text-emerald-300 underline-offset-4 hover:underline">
              Выбрать
            </button>
            {apparelRec && <p className="w-full text-xs text-bone/55">{apparelRec.note}</p>}
          </div>
        ) : touched ? (
          <span className="text-bone/55">Проверьте значения: рост 150–210 см, вес 45–140 кг, стопа 24–31 см.</span>
        ) : null}
      </div>

      <details className="mt-2 text-sm">
        <summary className="cursor-pointer text-bone/70 hover:text-bone">Таблица размеров</summary>
        <div className="mt-3 overflow-x-auto">
          {apparel ? (
            <table className="w-full text-left text-xs tabular-nums">
              <thead className="text-bone/50">
                <tr><th scope="col" className="py-1.5 pr-2">Размер</th><th scope="col" className="pr-2">Грудь</th><th scope="col" className="pr-2">Талия</th><th scope="col" className="pr-2">Рост</th><th scope="col">Вес</th></tr>
              </thead>
              <tbody>
                {SIZE_TABLE.map((r) => (
                  <tr key={r.size} className={`border-t border-white/5 ${rec === r.size ? "bg-forest/50" : ""}`}>
                    <th scope="row" className="py-1.5 pr-2 font-bold">{r.size}</th><td className="pr-2">{r.chest}</td><td className="pr-2">{r.waist}</td><td className="pr-2">{r.height}</td><td>{r.weight}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <table className="w-full text-left text-xs tabular-nums">
              <thead className="text-bone/50"><tr><th scope="col" className="py-1.5">EU</th><th scope="col">Стопа, см</th></tr></thead>
              <tbody>
                {SHOE_TABLE.map((r) => (
                  <tr key={r.size} className={`border-t border-white/5 ${rec === r.size ? "bg-forest/50" : ""}`}>
                    <th scope="row" className="py-1.5 font-bold">{r.size}</th><td>{r.footCm}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </details>
    </div>
  );
}

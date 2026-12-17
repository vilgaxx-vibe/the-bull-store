"use client";

import { Check, Clock, MapPin } from "lucide-react";
import { BRANCHES } from "@/data/branches";
import { useShop } from "@/store/useShop";
import { useUi } from "@/store/useUi";
import { Overlay } from "@/components/ui/Overlay";

export function BranchPicker() {
  const open = useUi((s) => s.branchPickerOpen);
  const setOpen = useUi((s) => s.setBranchPickerOpen);
  const branchId = useShop((s) => s.branchId);
  const setBranch = useShop((s) => s.setBranch);
  const toast = useUi((s) => s.toast);

  return (
    <Overlay open={open} onClose={() => setOpen(false)} title="Ваш филиал в Бишкеке" variant="sheet">
      <p className="px-5 pb-3 text-sm text-bone/60">Покажем реальное наличие размеров в выбранном магазине.</p>
      <ul className="space-y-2 px-4 pb-6">
        {BRANCHES.map((b) => {
          const active = b.id === branchId;
          return (
            <li key={b.id}>
              <button
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setBranch(b.id);
                  setOpen(false);
                  toast(`Филиал: ${b.name}`);
                }}
                className={`flex w-full items-start gap-3 rounded-2xl border p-4 text-left transition-colors ${active ? "border-forest-2 bg-forest/40 shadow-[var(--shadow-glow)]" : "border-white/10 bg-white/[0.03] hover:bg-white/[0.07]"}`}
              >
                <MapPin className="mt-0.5 size-5 shrink-0 text-sand" aria-hidden />
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{b.name}</span>
                  <span className="block text-sm text-bone/60">{b.address}</span>
                  <span className="mt-1 flex items-center gap-1 text-xs text-bone/50">
                    <Clock className="size-3.5" aria-hidden /> {b.hours}
                  </span>
                </span>
                {active && <Check className="size-5 text-emerald-400" aria-hidden />}
              </button>
            </li>
          );
        })}
      </ul>
    </Overlay>
  );
}

import type { StockLevel } from "@/services/inventoryService";

type Tone = "khaki" | "forest" | "sand" | "dark" | "danger" | "glass";

const TONES: Record<Tone, string> = {
  khaki: "bg-khaki text-bone",
  forest: "bg-forest-2 text-bone",
  sand: "bg-sand text-obsidian",
  dark: "bg-obsidian text-bone",
  danger: "bg-danger text-bone",
  glass: "bg-white/60 text-obsidian backdrop-blur-md border border-black/10",
};

export function Badge({ tone = "khaki", children, className = "" }: { tone?: Tone; children: React.ReactNode; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide ${TONES[tone]} ${className}`}>
      {children}
    </span>
  );
}

const DOT: Record<StockLevel, string> = {
  ok: "bg-emerald-500",
  low: "bg-amber-500",
  last: "bg-orange-500",
  none: "bg-neutral-400",
};

export function StockDot({ level }: { level: StockLevel }) {
  return <span aria-hidden className={`inline-block size-2 shrink-0 rounded-full ${DOT[level]} ${level !== "none" ? "shadow-[0_0_8px_currentColor]" : ""}`} />;
}

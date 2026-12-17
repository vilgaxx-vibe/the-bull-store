import type { ApparelSize, Category, ShoeSize } from "@/types";

export interface SizeRow {
  size: ApparelSize;
  chest: string;
  waist: string;
  height: string;
  weight: string;
}

export const SIZE_TABLE: SizeRow[] = [
  { size: "S", chest: "88–94", waist: "74–80", height: "165–172", weight: "55–65" },
  { size: "M", chest: "94–100", waist: "80–86", height: "170–178", weight: "64–74" },
  { size: "L", chest: "100–106", waist: "86–92", height: "176–184", weight: "73–84" },
  { size: "XL", chest: "106–112", waist: "92–98", height: "182–190", weight: "83–95" },
  { size: "XXL", chest: "112–120", waist: "98–106", height: "186–196", weight: "94–110" },
];

export const SHOE_TABLE: { size: ShoeSize; footCm: string }[] = [
  { size: "40", footCm: "25.5" },
  { size: "41", footCm: "26.0" },
  { size: "42", footCm: "26.5–27.0" },
  { size: "43", footCm: "27.5" },
  { size: "44", footCm: "28.0–28.5" },
  { size: "45", footCm: "29.0" },
];

const ORDER: ApparelSize[] = ["S", "M", "L", "XL", "XXL"];

/**
 * Подбор размера одежды по росту и весу.
 * Вес даёт основной сигнал (обхват), рост корректирует при высоком/низком ИМТ. Oversize-модели — на размер меньше по желанию.
 */
export function recommendApparelSize(heightCm: number, weightKg: number, fit: string): { size: ApparelSize; note: string } | null {
  if (!Number.isFinite(heightCm) || !Number.isFinite(weightKg)) return null;
  if (heightCm < 150 || heightCm > 210 || weightKg < 45 || weightKg > 140) return null;
  const byWeight = weightKg < 64 ? 0 : weightKg < 74 ? 1 : weightKg < 84 ? 2 : weightKg < 95 ? 3 : 4;
  const byHeight = heightCm < 171 ? 0 : heightCm < 178 ? 1 : heightCm < 185 ? 2 : heightCm < 191 ? 3 : 4;
  const idx = Math.round(byWeight * 0.7 + byHeight * 0.3);
  const size = ORDER[Math.min(4, Math.max(0, idx))];
  const oversize = /oversize|relaxed|loose/i.test(fit);
  const note = oversize
    ? `Модель свободного кроя: ${size} сядет как задумано, ${ORDER[Math.max(0, ORDER.indexOf(size) - 1)]} — ближе к телу.`
    : byWeight !== byHeight
      ? "Вы между размерами — для свободной посадки возьмите больший."
      : "Сядет точно по сетке.";
  return { size, note };
}

export function recommendShoeSize(footCm: number): ShoeSize | null {
  if (!Number.isFinite(footCm) || footCm < 24 || footCm > 31) return null;
  if (footCm <= 25.7) return "40";
  if (footCm <= 26.2) return "41";
  if (footCm <= 27.1) return "42";
  if (footCm <= 27.7) return "43";
  if (footCm <= 28.6) return "44";
  return "45";
}

export function isApparel(category: Category): boolean {
  return category === "outerwear" || category === "hoodies" || category === "pants";
}

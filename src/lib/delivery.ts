export const COURIER_DISTRICTS = [
  { id: "center", label: "Центр (Ленинский, Первомайский)", price: 200, eta: "40–60 мин" },
  { id: "south", label: "Юг (Асанбай, Джал, Магистраль)", price: 250, eta: "50–70 мин" },
  { id: "east", label: "Восток (Восток-5, Кок-Жар, Аламедин-1)", price: 250, eta: "50–70 мин" },
  { id: "west", label: "Запад (Джал, Ала-Арча, Кызыл-Аскер)", price: 300, eta: "60–80 мин" },
  { id: "suburb", label: "Пригород (Орто-Сай, Новопокровка)", price: 400, eta: "70–100 мин" },
] as const;

export const REGION_CITIES = [
  { id: "osh", label: "Ош", price: 450, eta: "2–3 дня", country: "KG" },
  { id: "jalal-abad", label: "Джалал-Абад", price: 450, eta: "2–3 дня", country: "KG" },
  { id: "karakol", label: "Каракол", price: 350, eta: "1–2 дня", country: "KG" },
  { id: "naryn", label: "Нарын", price: 350, eta: "1–2 дня", country: "KG" },
  { id: "talas", label: "Талас", price: 350, eta: "1–2 дня", country: "KG" },
  { id: "almaty", label: "Алматы (Казахстан)", price: 900, eta: "2–4 дня", country: "KZ" },
  { id: "astana", label: "Астана (Казахстан)", price: 1200, eta: "3–5 дней", country: "KZ" },
] as const;

export type DistrictId = (typeof COURIER_DISTRICTS)[number]["id"];
export type CityId = (typeof REGION_CITIES)[number]["id"];

/** Бесплатная экспресс-доставка по Бишкеку от этой суммы. */
export const FREE_COURIER_FROM = 10000;

export function courierPrice(district: DistrictId, subtotal: number): number {
  if (subtotal >= FREE_COURIER_FROM) return 0;
  return COURIER_DISTRICTS.find((d) => d.id === district)?.price ?? 250;
}

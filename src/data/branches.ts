import type { Branch, BranchId } from "@/types";

/**
 * Филиалы The Bull в Бишкеке.
 * ВНИМАНИЕ: адреса, телефоны и externalStoreId — демо-значения. Замените на реальные перед запуском.
 */
export const BRANCHES: Branch[] = [
  {
    id: "flagship",
    name: "Флагман в центре",
    short: "Флагман",
    address: "Бишкек, центр города (уточните адрес)",
    hours: "Ежедневно 10:00–21:00",
    phone: "+996 (700) 00-00-01",
    externalStoreId: "ms-store-flagship",
    mapUrl: "https://2gis.kg/bishkek/search/The%20Bull",
  },
  {
    id: "asia-mall",
    name: "ТЦ «Азия Молл»",
    short: "Азия Молл",
    address: "Бишкек, ТЦ «Азия Молл» (уточните этаж)",
    hours: "Ежедневно 10:00–22:00",
    phone: "+996 (700) 00-00-02",
    externalStoreId: "ms-store-asia-mall",
    mapUrl: "https://2gis.kg/bishkek/search/Asia%20Mall",
  },
  {
    id: "dordoi-plaza",
    name: "ТЦ «Дордой Плаза»",
    short: "Дордой Плаза",
    address: "Бишкек, ТЦ «Дордой Плаза» (уточните этаж)",
    hours: "Ежедневно 10:00–22:00",
    phone: "+996 (700) 00-00-03",
    externalStoreId: "ms-store-dordoi-plaza",
    mapUrl: "https://2gis.kg/bishkek/search/Dordoi%20Plaza",
  },
];

export const DEFAULT_BRANCH: BranchId = "flagship";

/** Номер WhatsApp менеджера в международном формате без «+». Демо-значение — замените. */
export const MANAGER_WHATSAPP = process.env.NEXT_PUBLIC_WHATSAPP_PHONE ?? "996700000000";
export const INSTAGRAM_URL = "https://instagram.com/";

export function getBranch(id: BranchId): Branch {
  const branch = BRANCHES.find((b) => b.id === id);
  if (!branch) throw new Error(`Unknown branch ${id}`);
  return branch;
}

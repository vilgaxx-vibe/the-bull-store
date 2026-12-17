import type { ApparelSize, BranchId, BranchStock, Category, ColorId, Look, Product, ShoeSize, Size } from "@/types";

export const CATEGORIES: { id: Category; label: string }[] = [
  { id: "outerwear", label: "Верхняя одежда" },
  { id: "hoodies", label: "Худи и свитшоты" },
  { id: "pants", label: "Брюки и джинсы" },
  { id: "shoes", label: "Обувь" },
  { id: "accessories", label: "Аксессуары" },
];

export const COLORS: { id: ColorId; label: string; hex: string }[] = [
  { id: "black", label: "Чёрный", hex: "#16181a" },
  { id: "khaki", label: "Хакки", hex: "#5c634e" },
  { id: "sand", label: "Бежевый", hex: "#d2c6b2" },
  { id: "green", label: "Зелёный", hex: "#234f3c" },
  { id: "graphite", label: "Графит", hex: "#3a3f44" },
  { id: "white", label: "Белый", hex: "#f1efea" },
];

export const APPAREL_SIZES: ApparelSize[] = ["S", "M", "L", "XL", "XXL"];
export const SHOE_SIZES: ShoeSize[] = ["40", "41", "42", "43", "44", "45"];

const BRANCH_IDS: BranchId[] = ["flagship", "asia-mall", "dordoi-plaza"];
const SYNCED_AT = "2026-12-17T09:00:00+06:00";

/** Детерминированный псевдослучайный генератор: стабильные остатки при SSR и на клиенте. */
function seeded(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

function makeStock(seed: number, sizes: Size[]): BranchStock[] {
  const rnd = seeded(seed);
  return BRANCH_IDS.flatMap((branchId) =>
    sizes.map((size) => {
      const r = rnd();
      const quantity = r < 0.22 ? 0 : r < 0.42 ? 1 : Math.floor(r * 6);
      return { branchId, size, quantity, updatedAt: SYNCED_AT };
    }),
  );
}

type Seed = Omit<Product, "stock" | "images" | "badges" | "sizes"> & {
  sizes?: Size[];
  badges?: Product["badges"];
};

function product(seed: Seed, n: number): Product {
  const sizes: Size[] =
    seed.sizes ?? (seed.category === "shoes" ? SHOE_SIZES : seed.category === "accessories" ? ["ONE"] : APPAREL_SIZES);
  return { ...seed, sizes, badges: seed.badges ?? [], images: [], stock: makeStock(n * 97 + 13, sizes) };
}

const MODEL_L = { size: "L" as const, heightCm: 183, weightKg: 78 };
const MODEL_M = { size: "M" as const, heightCm: 178, weightKg: 72 };

const SEEDS: Seed[] = [
  {
    id: "p01", sku: "TB-OW-101-KH", slug: "bomber-field-khaki", name: "Бомбер Field", category: "outerwear",
    color: "khaki", colorName: "Хакки", price: 8990, art: "bomber", badges: ["hit"],
    description: "Утеплённый бомбер из плотного нейлона с матовым финишем. Трикотажные манжеты, карман-утилита на рукаве.",
    material: "100% нейлон, утеплитель 120 г/м²", fit: "Regular, чуть укороченный", modelFit: MODEL_L,
  },
  {
    id: "p02", sku: "TB-OW-102-BK", slug: "parka-steppe-black", name: "Парка Steppe", category: "outerwear",
    color: "black", colorName: "Чёрный", price: 12490, art: "parka", badges: ["new"],
    description: "Тёплая парка для бишкекской зимы: ветрозащитная мембрана, капюшон с регулировкой, 4 наружных кармана.",
    material: "Полиэстер с мембраной 10K, утеплитель 200 г/м²", fit: "Relaxed, до середины бедра", modelFit: MODEL_L,
  },
  {
    id: "p03", sku: "TB-OW-103-SD", slug: "overshirt-raw-sand", name: "Овершот Raw Stone", category: "outerwear",
    color: "sand", colorName: "Песочный", price: 7490, oldPrice: 8490, art: "overshirt", badges: ["sale"],
    description: "Рубашка-куртка из плотного хлопкового твила. Носится поверх худи или футболки — весной и осенью.",
    material: "100% хлопок, твил 320 г/м²", fit: "Oversize", modelFit: MODEL_M,
  },
  {
    id: "p04", sku: "TB-HD-201-GR", slug: "hoodie-heavy-forest", name: "Худи Heavy", category: "hoodies",
    color: "green", colorName: "Forest Green", price: 4990, art: "hoodie", badges: ["hit"],
    description: "Тяжёлое худи с начёсом и двойным капюшоном. Вышивка быка на груди.",
    material: "80% хлопок, 20% полиэстер, 420 г/м²", fit: "Oversize, спущенное плечо", modelFit: MODEL_L,
  },
  {
    id: "p05", sku: "TB-HD-202-BK", slug: "hoodie-obsidian-logo", name: "Худи Obsidian", category: "hoodies",
    color: "black", colorName: "Чёрный", price: 4790, art: "hoodie",
    description: "Базовое чёрное худи с тонким тоновым логотипом. Держит форму после стирок.",
    material: "80% хлопок, 20% полиэстер, 380 г/м²", fit: "Regular", modelFit: MODEL_M,
  },
  {
    id: "p06", sku: "TB-HD-203-SD", slug: "sweatshirt-raw-sand", name: "Свитшот Sand", category: "hoodies",
    color: "sand", colorName: "Песочный", price: 3990, art: "sweatshirt", badges: ["new"],
    description: "Свитшот цвета необработанного камня. Рубчик на манжетах и поясе, мягкий начёс.",
    material: "100% хлопок, 360 г/м²", fit: "Regular", modelFit: MODEL_L,
  },
  {
    id: "p07", sku: "TB-PT-301-SD", slug: "cargo-sand-utility", name: "Карго Utility", category: "pants",
    color: "sand", colorName: "Бежевый", price: 4490, art: "cargo", badges: ["hit"],
    description: "Свободные карго с объёмными карманами и утяжкой по низу. Главная пара сезона.",
    material: "98% хлопок, 2% эластан", fit: "Loose, утяжка по низу", modelFit: MODEL_L,
  },
  {
    id: "p08", sku: "TB-PT-302-BK", slug: "jeans-straight-black", name: "Джинсы Straight", category: "pants",
    color: "black", colorName: "Чёрный деним", price: 4990, art: "jeans",
    description: "Прямые джинсы из плотного денима 13 oz, не выцветают после стирки.",
    material: "99% хлопок, 1% эластан, 13 oz", fit: "Straight", modelFit: MODEL_M,
  },
  {
    id: "p09", sku: "TB-PT-303-KH", slug: "chino-khaki", name: "Чинос Tactical", category: "pants",
    color: "khaki", colorName: "Хакки", price: 3990, oldPrice: 4590, art: "chino", badges: ["sale"],
    description: "Зауженные чиносы для smart-casual: в офис и на вечер.",
    material: "97% хлопок, 3% эластан", fit: "Tapered", modelFit: MODEL_L,
  },
  {
    id: "p10", sku: "TB-SH-401-BK", slug: "runner-black", name: "Кроссовки Runner", category: "shoes",
    color: "black", colorName: "Чёрный", price: 7990, art: "sneaker", badges: ["hit"],
    description: "Лёгкие кроссовки на амортизирующей подошве. Сетка + замшевые вставки.",
    material: "Текстиль, натуральная замша, подошва EVA", fit: "В размер",
  },
  {
    id: "p11", sku: "TB-SH-402-WH", slug: "court-white", name: "Кеды Court", category: "shoes",
    color: "white", colorName: "Белый", price: 5490, art: "court",
    description: "Минималистичные кожаные кеды. Идут ко всему — от карго до чиносов.",
    material: "Натуральная кожа, резиновая подошва", fit: "В размер",
  },
  {
    id: "p12", sku: "TB-SH-403-SD", slug: "boot-ala-too", name: "Ботинки Ala-Too", category: "shoes",
    color: "sand", colorName: "Песочная замша", price: 9490, art: "boot", badges: ["new"],
    description: "Замшевые ботинки на тракторной подошве с утеплением. Готовы к горам и городу.",
    material: "Натуральная замша, байка, подошва TPR", fit: "Маломерят на полразмера",
  },
  {
    id: "p13", sku: "TB-AC-501-GR", slug: "cap-bull-forest", name: "Кепка Bull", category: "accessories",
    color: "green", colorName: "Forest Green", price: 1490, art: "cap",
    description: "Шестиклинка с вышитым логотипом и регулировкой.",
    material: "100% хлопок", fit: "Универсальный размер",
  },
  {
    id: "p14", sku: "TB-AC-502-KH", slug: "sling-tactical", name: "Сумка-слинг Tactical", category: "accessories",
    color: "khaki", colorName: "Хакки", price: 2490, art: "sling",
    description: "Компактная сумка через плечо: телефон, кошелёк, ключи. Водоотталкивающая ткань.",
    material: "Cordura 500D", fit: "Регулируемый ремень",
  },
  {
    id: "p15", sku: "TB-HD-204-GP", slug: "hoodie-zip-graphite", name: "Зип-худи Graphite", category: "hoodies",
    color: "graphite", colorName: "Графит", price: 5290, art: "hoodie",
    description: "Худи на двухзамковой молнии. Удобно под бомбер и парку.",
    material: "80% хлопок, 20% полиэстер, 400 г/м²", fit: "Regular", modelFit: MODEL_L,
  },
];

export const PRODUCTS: Product[] = SEEDS.map((seed, i) => product(seed, i + 1));

export const LOOKS: Look[] = [
  {
    id: "look-field", title: "Field Day", tone: "khaki", discount: 0.1,
    stylistNote: "Хакки + песок + чёрный низ: главный уличный контраст сезона.",
    productIds: ["p01", "p07", "p10", "p13"],
  },
  {
    id: "look-steppe", title: "Steppe Winter", tone: "graphite", discount: 0.1,
    stylistNote: "Тёплый монохром с зелёным акцентом — для холодного Бишкека.",
    productIds: ["p02", "p04", "p08", "p12"],
  },
  {
    id: "look-weekend", title: "Smart Weekend", tone: "forest", discount: 0.1,
    stylistNote: "Овершот, чиносы и белые кеды — на встречу и в ресторан.",
    productIds: ["p03", "p09", "p11", "p14"],
  },
  {
    id: "look-street", title: "Obsidian Street", tone: "graphite", discount: 0.1,
    stylistNote: "Чёрное худи и бежевые карго: просто, громко, удобно.",
    productIds: ["p05", "p07", "p10", "p14"],
  },
  {
    id: "look-layers", title: "Layers", tone: "khaki", discount: 0.1,
    stylistNote: "Зип-худи под свитшот-цвет песка и прямые джинсы.",
    productIds: ["p15", "p06", "p08", "p11"],
  },
];

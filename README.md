# The Bull — e-commerce (Next.js)

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
```

## Что где
- `src/components/3d/` — `<Bull3DLogo />` (процедурная эмблема, R3F). Свой `.glb`: `<Bull3DLogo modelUrl="/models/bull.glb" />`.
- `src/components/catalog/` — каталог, фильтры, карточка (tilt), модалка товара, калькулятор размера, «Собери образ», бронь 24 ч.
- `src/components/checkout/` — drawer-корзина, оформление, QR-оплата, WhatsApp.
- `src/services/inventoryService.ts` — слой данных (`Product`, `BranchStock`, `OrderPayload`), сейчас моки; заготовка маппинга МойСклад.
- `src/lib/analytics.ts` — события `ViewContent / AddToCart / InitiateCheckout / Purchase / BranchReserve` для Meta Pixel и GA4.
- `src/data/` — каталог (15 позиций, 5 образов) и филиалы.

## Перед запуском заменить
- Адреса, телефоны и `externalStoreId` филиалов — `src/data/branches.ts` (сейчас демо).
- Номер WhatsApp менеджера — env `NEXT_PUBLIC_WHATSAPP_PHONE` (формат `996XXXXXXXXX`).
- Фото товаров — поле `images` у товара (пока рисуются фирменные SVG-иллюстрации).
- QR / карта — подключить платёжный шлюз в `inventoryService.createOrder` / `checkPayment` (сейчас демо: оплата подтверждается сразу).

## Проверка состояний
- `?fail=inventory` — ошибка загрузки каталога, `?fail=reserve` — ошибка брони, `?fail=order` — ошибка заказа.
- `?p=<slug>` — прямая ссылка на товар (для Instagram), напр. `?p=bomber-field-khaki`.

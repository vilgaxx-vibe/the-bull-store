"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Banknote, CheckCircle2, CreditCard, MessageCircle, QrCode, Store, Truck, Zap } from "lucide-react";
import Link from "next/link";
import { useCallback, useId, useState } from "react";
import { ProductArt } from "@/components/catalog/ProductArt";
import { Button } from "@/components/ui/Button";
import { PhoneInput } from "@/components/ui/PhoneInput";
import { BRANCHES, getBranch } from "@/data/branches";
import { track } from "@/lib/analytics";
import { COURIER_DISTRICTS, courierPrice, FREE_COURIER_FROM, REGION_CITIES, type CityId, type DistrictId } from "@/lib/delivery";
import { formatPhone, formatSom, isPhoneComplete, toE164 } from "@/lib/format";
import { toOrderLines } from "@/lib/pricing";
import { buildWhatsAppOrderText, whatsappUrl } from "@/lib/whatsapp";
import { inventoryService } from "@/services/inventoryService";
import { useHydrated } from "@/store/useHydrated";
import { useProducts } from "@/store/useProducts";
import { useShop } from "@/store/useShop";
import type { BranchId, DeliveryMethod, OrderPayload, PaymentMethod, PhoneCountry, QrProvider } from "@/types";
import { QR_PROVIDERS, QrPayment } from "./QrPayment";
import { useCartTotals } from "./useCartTotals";

type Phase =
  | { step: "form" }
  | { step: "qr"; orderId: string; payload: string; total: number; provider: QrProvider }
  | { step: "card"; orderId: string; total: number }
  | { step: "done"; orderId: string; total: number; method: PaymentMethod };

const card = (active: boolean) =>
  `flex w-full items-start gap-3 rounded-2xl border p-4 text-left transition-[background-color,border-color,box-shadow] ${
    active ? "border-forest-2 bg-forest/35 shadow-[var(--shadow-glow)]" : "border-white/10 bg-white/[0.03] hover:bg-white/[0.06]"
  }`;
const input = "h-12 w-full rounded-xl border border-white/15 bg-white/5 px-3 text-base placeholder:text-bone/35 aria-[invalid]:border-danger";

export function CheckoutForm() {
  const hydrated = useHydrated();
  const productsStatus = useProducts((s) => s.status);
  const storeBranch = useShop((s) => s.branchId);
  const clearCart = useShop((s) => s.clearCart);
  const totals = useCartTotals();
  const ids = { name: useId(), phone: useId(), comment: useId(), address: useId(), errors: useId() };

  const [name, setName] = useState("");
  const [digits, setDigits] = useState("");
  const [country, setCountry] = useState<PhoneCountry>("KG");
  const [comment, setComment] = useState("");
  const [method, setMethod] = useState<DeliveryMethod>("pickup");
  const [branchId, setBranchId] = useState<BranchId | null>(null);
  const [district, setDistrict] = useState<DistrictId>("center");
  const [city, setCity] = useState<CityId>("osh");
  const [address, setAddress] = useState("");
  const [payment, setPayment] = useState<PaymentMethod>("qr");
  const [provider, setProvider] = useState<QrProvider>("mbank");
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [phase, setPhase] = useState<Phase>({ step: "form" });

  const pickupBranch = branchId ?? storeBranch;
  const cityInfo = REGION_CITIES.find((c) => c.id === city) ?? REGION_CITIES[0];
  const districtInfo = COURIER_DISTRICTS.find((d) => d.id === district) ?? COURIER_DISTRICTS[0];
  const deliveryPrice = method === "pickup" ? 0 : method === "courier" ? courierPrice(district, totals.total) : cityInfo.price;
  const grandTotal = totals.total + deliveryPrice;
  const deliveryText =
    method === "pickup"
      ? `Самовывоз: ${getBranch(pickupBranch).name} (бесплатно, через 15 минут)`
      : method === "courier"
        ? `Яндекс-курьер по Бишкеку, ${districtInfo.label}, ${address || "адрес уточню"} — ${deliveryPrice ? formatSom(deliveryPrice) : "бесплатно"}, ${districtInfo.eta}`
        : `Доставка: ${cityInfo.label}, ${address || "адрес уточню"} — ${formatSom(deliveryPrice)}, ${cityInfo.eta}`;

  const errors = {
    name: name.trim().length < 2 ? "Введите имя" : null,
    phone: !isPhoneComplete(digits, country) ? "Введите номер телефона полностью" : null,
    address: method !== "pickup" && address.trim().length < 5 ? "Укажите адрес доставки" : null,
  };
  const hasErrors = Object.values(errors).some(Boolean);
  const lines = toOrderLines(totals.lines);
  const cashLabel = method === "pickup" ? "На кассе при примерке" : "Наличными или картой курьеру";

  const waText = buildWhatsAppOrderText({
    lines, branchId: pickupBranch, subtotal: totals.subtotal, setDiscount: totals.setDiscount, total: grandTotal, delivery: deliveryText,
    name: name.trim() || undefined, phone: digits ? formatPhone(digits, country) : undefined,
  });

  const finish = useCallback(
    (orderId: string, total: number, m: PaymentMethod) => {
      track({ name: "Purchase", orderId, value: total, paymentMethod: m, items: lines.map((l) => ({ id: l.productId, sku: l.sku, name: l.name, category: "", price: l.unitPrice, quantity: l.qty, size: l.size })) });
      clearCart();
      setPhase({ step: "done", orderId, total, method: m });
      window.scrollTo({ top: 0 });
    },
    [lines, clearCart],
  );

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setServerError(null);
    if (hasErrors) {
      document.getElementById(ids.errors)?.focus();
      return;
    }
    const payload: OrderPayload = {
      customer: { name: name.trim(), phone: toE164(digits, country), comment: comment.trim() || undefined },
      delivery: method === "pickup" ? { method, branchId: pickupBranch } : method === "courier" ? { method, district, address: address.trim() } : { method, city, address: address.trim() },
      payment: { method: payment, provider: payment === "qr" ? provider : undefined },
      lines,
      totals: { subtotal: totals.subtotal, setDiscount: totals.setDiscount, delivery: deliveryPrice, total: grandTotal },
      currency: "KGS",
      source: "web",
      createdAt: new Date().toISOString(),
    };
    setSending(true);
    try {
      const res = await inventoryService.createOrder(payload);
      if (payment === "qr" && res.qrPayload) setPhase({ step: "qr", orderId: res.orderId, payload: res.qrPayload, total: grandTotal, provider });
      else if (payment === "card") setPhase({ step: "card", orderId: res.orderId, total: grandTotal });
      else finish(res.orderId, grandTotal, payment);
      window.scrollTo({ top: 0 });
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "Не удалось оформить заказ");
    } finally {
      setSending(false);
    }
  };

  const onQrExpired = useCallback(() => {
    setPhase({ step: "form" });
    setServerError("Время оплаты по QR истекло. Подтвердите заказ ещё раз, чтобы получить новый код.");
  }, []);

  if (phase.step === "qr") {
    return (
      <Shell>
        <QrPayment orderId={phase.orderId} payload={phase.payload} amount={phase.total} provider={phase.provider} onPaid={() => finish(phase.orderId, phase.total, "qr")} onExpired={onQrExpired} />
      </Shell>
    );
  }

  if (phase.step === "card") {
    return (
      <Shell>
        <div className="mx-auto max-w-sm text-center">
          <CreditCard className="mx-auto size-12 text-sand" aria-hidden />
          <h2 className="mt-3 font-display text-2xl font-bold">Оплата картой</h2>
          <p className="mt-2 text-bone/70">Visa, Mastercard и Элкарт принимаются на защищённой странице банка-эквайера (3-D Secure). Данные карты не проходят через наш сайт.</p>
          <p className="mt-4 font-display text-3xl font-bold">{formatSom(phase.total)}</p>
          <p className="mt-2 rounded-xl border border-amber-400/30 bg-amber-400/10 p-3 text-xs text-amber-200">Демо-режим: платёжный шлюз ещё не подключён, оплата будет подтверждена автоматически.</p>
          <Button size="lg" className="mt-6 w-full" onClick={() => finish(phase.orderId, phase.total, "card")}>Перейти к оплате</Button>
        </div>
      </Shell>
    );
  }

  if (phase.step === "done") {
    return (
      <Shell>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mx-auto max-w-md text-center" role="status">
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", delay: 0.1 }}>
            <CheckCircle2 className="mx-auto size-16 text-emerald-400" aria-hidden />
          </motion.div>
          <h2 className="mt-4 font-display text-3xl font-bold">Заказ № {phase.orderId} принят</h2>
          <p className="mt-2 text-bone/70">
            {phase.method === "qr" || phase.method === "card" ? `Оплата ${formatSom(phase.total)} получена. ` : `К оплате при получении: ${formatSom(phase.total)}. `}
            Менеджер свяжется с вами в течение 10 минут.
          </p>
          <p className="mt-4 rounded-2xl border border-white/10 bg-white/5 p-4 text-sm">{deliveryText}</p>
          <Link href="/" className="mt-6 inline-flex h-12 items-center rounded-2xl bg-gradient-to-b from-sand to-sand-2 px-6 font-semibold text-obsidian">Вернуться в магазин</Link>
        </motion.div>
      </Shell>
    );
  }

  if (!hydrated || productsStatus === "loading" || productsStatus === "idle") {
    return (
      <Shell>
        <div className="grid gap-4 lg:grid-cols-[1fr_380px]" role="status" aria-label="Загрузка корзины">
          <div className="skeleton-dark h-96 rounded-3xl" />
          <div className="skeleton-dark h-72 rounded-3xl" />
        </div>
      </Shell>
    );
  }

  if (totals.lines.length === 0) {
    return (
      <Shell>
        <div className="mx-auto max-w-sm text-center">
          <p className="font-display text-2xl font-bold">Корзина пуста</p>
          <p className="mt-2 text-bone/60">Добавьте вещи из каталога, чтобы оформить заказ.</p>
          <Link href="/#catalog" className="mt-6 inline-flex h-12 items-center rounded-2xl bg-gradient-to-b from-forest-2 to-forest px-6 font-semibold">В каталог</Link>
        </div>
      </Shell>
    );
  }

  const showErr = (k: keyof typeof errors) => submitted && errors[k];

  return (
    <Shell>
      <h1 className="font-display text-3xl font-bold tracking-[-0.03em] sm:text-4xl">Оформление заказа</h1>
      <p className="mt-1 text-bone/60">30 секунд — и вещи едут к вам.</p>

      <form onSubmit={submit} noValidate className="mt-8 grid gap-6 lg:grid-cols-[1fr_380px] lg:items-start">
        <div className="space-y-6">
          <Section n={1} title="Контакты">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor={ids.name} className="mb-1 block text-sm font-semibold">Имя</label>
                <input id={ids.name} name="name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Азамат" aria-invalid={Boolean(showErr("name")) || undefined} className={input} />
                {showErr("name") && <p className="mt-1 text-sm text-red-300">{errors.name}</p>}
              </div>
              <div>
                <label htmlFor={ids.phone} className="mb-1 block text-sm font-semibold">Телефон</label>
                <PhoneInput id={ids.phone} digits={digits} country={country} onChange={(d, c) => { setDigits(d); setCountry(c); }} invalid={Boolean(showErr("phone"))} />
                {showErr("phone") && <p className="mt-1 text-sm text-red-300">{errors.phone}</p>}
              </div>
            </div>
          </Section>

          <Section n={2} title="Получение">
            <div role="radiogroup" aria-label="Способ получения" className="grid gap-2 sm:grid-cols-3">
              {([
                { id: "pickup", icon: Store, t: "Самовывоз", d: "Бесплатно · 15 мин" },
                { id: "courier", icon: Zap, t: "Яндекс-курьер", d: "По Бишкеку · от 40 мин" },
                { id: "region", icon: Truck, t: "Регионы и КЗ", d: "Ош, Каракол, Алматы…" },
              ] as const).map(({ id, icon: Icon, t, d }) => (
                <button key={id} type="button" role="radio" aria-checked={method === id} onClick={() => setMethod(id)} className={card(method === id)}>
                  <Icon className="mt-0.5 size-5 shrink-0 text-sand" aria-hidden />
                  <span><span className="block font-semibold">{t}</span><span className="text-xs text-bone/55">{d}</span></span>
                </button>
              ))}
            </div>

            <AnimatePresence mode="wait">
              <motion.div key={method} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }} className="mt-4">
                {method === "pickup" && (
                  <div role="radiogroup" aria-label="Филиал самовывоза" className="space-y-2">
                    {BRANCHES.map((b) => (
                      <button key={b.id} type="button" role="radio" aria-checked={pickupBranch === b.id} onClick={() => setBranchId(b.id)} className={card(pickupBranch === b.id)}>
                        <span className="min-w-0"><span className="block font-semibold">{b.name}</span><span className="text-xs text-bone/55">{b.address} · {b.hours}</span></span>
                      </button>
                    ))}
                  </div>
                )}
                {method === "courier" && (
                  <div className="grid gap-3">
                    <label className="text-sm font-semibold">
                      Район
                      <select value={district} onChange={(e) => setDistrict(e.target.value as DistrictId)} className={`${input} mt-1`}>
                        {COURIER_DISTRICTS.map((d) => <option key={d.id} value={d.id}>{d.label} — {formatSom(d.price)}, {d.eta}</option>)}
                      </select>
                    </label>
                    <p className="text-xs text-bone/55">
                      {deliveryPrice === 0 ? "Бесплатная доставка — сумма заказа больше 10 000 с." : `Бесплатно от ${formatSom(FREE_COURIER_FROM)}. Ориентировочно: ${districtInfo.eta}.`}
                    </p>
                  </div>
                )}
                {method === "region" && (
                  <label className="text-sm font-semibold">
                    Город
                    <select value={city} onChange={(e) => setCity(e.target.value as CityId)} className={`${input} mt-1`}>
                      <optgroup label="Кыргызстан">
                        {REGION_CITIES.filter((c) => c.country === "KG").map((c) => <option key={c.id} value={c.id}>{c.label} — {formatSom(c.price)}, {c.eta}</option>)}
                      </optgroup>
                      <optgroup label="Казахстан">
                        {REGION_CITIES.filter((c) => c.country === "KZ").map((c) => <option key={c.id} value={c.id}>{c.label} — {formatSom(c.price)}, {c.eta}</option>)}
                      </optgroup>
                    </select>
                  </label>
                )}
                {method !== "pickup" && (
                  <div className="mt-3">
                    <label htmlFor={ids.address} className="mb-1 block text-sm font-semibold">Адрес</label>
                    <input id={ids.address} name="address" autoComplete="street-address" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Улица, дом, квартира / ориентир" aria-invalid={Boolean(showErr("address")) || undefined} className={input} />
                    {showErr("address") && <p className="mt-1 text-sm text-red-300">{errors.address}</p>}
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </Section>

          <Section n={3} title="Оплата">
            <div role="radiogroup" aria-label="Способ оплаты" className="grid gap-2 sm:grid-cols-3">
              {([
                { id: "qr", icon: QrCode, t: "QR-оплата", d: "MBank, O!Деньги, Bakai24" },
                { id: "card", icon: CreditCard, t: "Банковская карта", d: "Visa, Mastercard, Элкарт" },
                { id: "cash", icon: Banknote, t: "При получении", d: cashLabel },
              ] as const).map(({ id, icon: Icon, t, d }) => (
                <button key={id} type="button" role="radio" aria-checked={payment === id} onClick={() => setPayment(id)} className={card(payment === id)}>
                  <Icon className="mt-0.5 size-5 shrink-0 text-sand" aria-hidden />
                  <span><span className="block font-semibold">{t}</span><span className="text-xs text-bone/55">{d}</span></span>
                </button>
              ))}
            </div>
            {payment === "qr" && (
              <div role="radiogroup" aria-label="Приложение для QR-оплаты" className="mt-3 flex flex-wrap gap-2">
                {QR_PROVIDERS.map((p) => (
                  <button key={p.id} type="button" role="radio" aria-checked={provider === p.id} onClick={() => setProvider(p.id)}
                    className={`flex h-11 items-center gap-2 rounded-xl border px-4 text-sm font-semibold ${provider === p.id ? "border-sand bg-sand text-obsidian" : "border-white/15 bg-white/5"}`}>
                    <span aria-hidden className="size-2.5 rounded-full" style={{ background: p.color }} /> {p.label}
                  </button>
                ))}
              </div>
            )}
          </Section>

          <Section n={4} title="Комментарий">
            <label htmlFor={ids.comment} className="sr-only">Комментарий к заказу</label>
            <textarea id={ids.comment} value={comment} onChange={(e) => setComment(e.target.value)} rows={2} placeholder="Например: позвонить за 15 минут" className={`${input} h-auto py-3`} />
          </Section>
        </div>

        <aside className="lg:sticky lg:top-24">
          <div className="rounded-3xl border border-white/10 bg-gradient-to-b from-white/[0.06] to-white/[0.02] p-5 shadow-[var(--shadow-lift)] backdrop-blur-md">
            <h2 className="font-display text-lg font-bold">Ваш заказ</h2>
            <ul className="mt-4 space-y-3">
              {totals.lines.map(({ item, product, lineTotal }) => (
                <li key={`${item.productId}-${item.size}`} className="flex items-center gap-3">
                  <span className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-gradient-to-b from-[#ece6db] to-sand-2">
                    <ProductArt art={product.art} color={product.color} className="absolute inset-0 m-auto size-[90%]" />
                  </span>
                  <span className="min-w-0 flex-1 text-sm">
                    <span className="block truncate font-semibold">{product.name}</span>
                    <span className="text-xs text-bone/55">{item.size === "ONE" ? "Универсальный" : item.size} · {item.qty} шт.</span>
                  </span>
                  <span className="text-sm tabular-nums">{formatSom(lineTotal)}</span>
                </li>
              ))}
            </ul>
            <dl className="mt-5 space-y-1.5 border-t border-white/10 pt-4 text-sm">
              <div className="flex justify-between text-bone/65"><dt>Товары</dt><dd className="tabular-nums">{formatSom(totals.subtotal)}</dd></div>
              {totals.setDiscount > 0 && <div className="flex justify-between text-emerald-300"><dt>Скидка за образ</dt><dd className="tabular-nums">−{formatSom(totals.setDiscount)}</dd></div>}
              <div className="flex justify-between text-bone/65"><dt>Доставка</dt><dd className="tabular-nums">{deliveryPrice ? formatSom(deliveryPrice) : "Бесплатно"}</dd></div>
              <div className="flex justify-between pt-2 text-lg font-bold"><dt>Итого</dt><dd className="font-display tabular-nums">{formatSom(grandTotal)}</dd></div>
            </dl>

            <div id={ids.errors} tabIndex={-1} role="alert" className="mt-3 text-sm text-red-300 outline-none">
              {submitted && hasErrors && "Заполните отмеченные поля."}
              {serverError}
            </div>

            <Button type="submit" size="lg" className="mt-3 w-full" loading={sending}>
              {payment === "qr" ? "Получить QR для оплаты" : payment === "card" ? "Перейти к оплате картой" : "Подтвердить заказ"}
            </Button>
            <a href={whatsappUrl(waText)} target="_blank" rel="noopener noreferrer" className="mt-2 flex h-12 w-full items-center justify-center gap-2 rounded-2xl border border-white/15 bg-white/5 text-sm font-semibold hover:bg-white/10">
              <MessageCircle className="size-4 text-emerald-400" aria-hidden /> Оформить через WhatsApp
            </a>
            <p className="mt-3 text-center text-xs text-bone/45">Нажимая кнопку, вы соглашаетесь на обработку персональных данных.</p>
          </div>
        </aside>
      </form>
    </Shell>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <main className="relative min-h-dvh overflow-hidden bg-obsidian pb-16 pt-20">
      <div aria-hidden className="absolute -left-1/3 -top-1/4 h-[60vh] w-[70vw] rounded-full bg-forest/50 blur-[120px]" />
      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        <Link href="/" className="mb-6 inline-flex items-center gap-1.5 text-sm text-bone/60 hover:text-bone">
          <ArrowLeft className="size-4" aria-hidden /> В магазин
        </Link>
        {children}
      </div>
    </main>
  );
}

function Section({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-3xl border border-white/10 bg-white/[0.03] p-5 shadow-[var(--shadow-soft)] backdrop-blur-md">
      <h2 className="mb-4 flex items-center gap-3 font-display text-lg font-bold">
        <span className="grid size-8 place-items-center rounded-full bg-sand text-sm text-obsidian">{n}</span>
        {title}
      </h2>
      {children}
    </section>
  );
}

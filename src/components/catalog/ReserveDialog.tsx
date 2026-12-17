"use client";

import { CalendarCheck, CheckCircle2 } from "lucide-react";
import { useId, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Overlay } from "@/components/ui/Overlay";
import { PhoneInput } from "@/components/ui/PhoneInput";
import { getBranch } from "@/data/branches";
import { track } from "@/lib/analytics";
import { formatPhone, isPhoneComplete, toE164 } from "@/lib/format";
import { inventoryService, type ReservationResult } from "@/services/inventoryService";
import { useShop } from "@/store/useShop";
import type { PhoneCountry, Product, Size } from "@/types";

interface Props {
  open: boolean;
  onClose: () => void;
  product: Product;
  size: Size;
}

export function ReserveDialog({ open, onClose, product, size }: Props) {
  const branchId = useShop((s) => s.branchId);
  const branch = getBranch(branchId);
  const [name, setName] = useState("");
  const [digits, setDigits] = useState("");
  const [country, setCountry] = useState<PhoneCountry>("KG");
  const [state, setState] = useState<{ status: "idle" | "sending" | "error" | "done"; error?: string; result?: ReservationResult }>({ status: "idle" });
  const [submitted, setSubmitted] = useState(false);
  const ids = { name: useId(), phone: useId(), err: useId() };

  const phoneOk = isPhoneComplete(digits, country);
  const nameOk = name.trim().length >= 2;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    if (!phoneOk || !nameOk) return;
    setState({ status: "sending" });
    try {
      const result = await inventoryService.reserve({ productId: product.id, size, branchId, name: name.trim(), phone: toE164(digits, country) });
      setState({ status: "done", result });
      track({ name: "BranchReserve", branchId, item: { id: product.id, sku: product.sku, name: product.name, category: product.category, price: product.price, quantity: 1, size } });
    } catch (err) {
      setState({ status: "error", error: err instanceof Error ? err.message : "Не удалось забронировать" });
    }
  };

  const close = () => {
    onClose();
    if (state.status === "done") setState({ status: "idle" });
  };

  return (
    <Overlay open={open} onClose={close} title="Бронь на 24 часа" variant="sheet">
      {state.status === "done" && state.result ? (
        <div className="px-5 pb-6 text-center" role="status">
          <CheckCircle2 className="mx-auto mb-3 size-12 text-emerald-400" aria-hidden />
          <p className="font-display text-xl font-bold">Забронировано!</p>
          <p className="mt-2 text-sm text-bone/70">
            {product.name}, размер {size === "ONE" ? "универсальный" : size} ждёт вас: {branch.name}, до{" "}
            {new Date(state.result.expiresAt).toLocaleString("ru-RU", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" })}.
          </p>
          <p className="mx-auto mt-4 w-fit rounded-2xl border border-white/10 bg-white/5 px-5 py-3 font-display text-2xl font-bold tracking-widest">{state.result.code}</p>
          <p className="mt-2 text-xs text-bone/50">Назовите код на кассе. SMS придёт на {formatPhone(digits, country)}.</p>
          <Button className="mt-6 w-full" onClick={close}>Готово</Button>
        </div>
      ) : (
        <form onSubmit={submit} noValidate className="space-y-4 px-5 pb-6">
          <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-3 text-sm">
            <CalendarCheck className="size-5 shrink-0 text-sand" aria-hidden />
            <p>
              <b>{product.name}</b>, {size === "ONE" ? "универсальный размер" : `размер ${size}`} · {branch.name}
              <span className="block text-bone/55">Без предоплаты. Примерка и оплата в магазине.</span>
            </p>
          </div>
          <div>
            <label htmlFor={ids.name} className="mb-1 block text-sm font-semibold">Имя</label>
            <input
              id={ids.name}
              name="name"
              autoComplete="given-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              aria-invalid={(submitted && !nameOk) || undefined}
              className="h-12 w-full rounded-xl border border-white/15 bg-white/5 px-3 text-base aria-[invalid]:border-danger"
              placeholder="Азамат"
            />
          </div>
          <div>
            <label htmlFor={ids.phone} className="mb-1 block text-sm font-semibold">Телефон</label>
            <PhoneInput id={ids.phone} digits={digits} country={country} onChange={(d, c) => { setDigits(d); setCountry(c); }} invalid={submitted && !phoneOk} describedBy={ids.err} />
          </div>
          <div id={ids.err} role="alert" className="min-h-5 text-sm text-red-300">
            {submitted && !nameOk ? "Введите имя. " : ""}
            {submitted && !phoneOk ? "Введите номер полностью." : ""}
            {state.status === "error" ? state.error : ""}
          </div>
          <Button type="submit" size="lg" className="w-full" loading={state.status === "sending"}>
            Забронировать на 24 часа
          </Button>
        </form>
      )}
    </Overlay>
  );
}

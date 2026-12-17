"use client";

import { motion } from "framer-motion";
import { CheckCircle2, Timer } from "lucide-react";
import Image from "next/image";
import QRCode from "qrcode";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { formatSom } from "@/lib/format";
import { inventoryService } from "@/services/inventoryService";
import type { QrProvider } from "@/types";

export const QR_PROVIDERS: { id: QrProvider; label: string; color: string }[] = [
  { id: "mbank", label: "MBank", color: "#00a650" },
  { id: "odengi", label: "O!Деньги", color: "#e6007e" },
  { id: "bakai24", label: "Bakai24", color: "#0057b8" },
  { id: "elqr", label: "Элкарт QR", color: "#1e3a8a" },
];

const TTL = 5 * 60;

interface Props {
  orderId: string;
  payload: string;
  amount: number;
  provider: QrProvider;
  onPaid: () => void;
  onExpired: () => void;
}

export function QrPayment({ orderId, payload, amount, provider, onPaid, onExpired }: Props) {
  const [src, setSrc] = useState<string | null>(null);
  const [left, setLeft] = useState(TTL);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const p = QR_PROVIDERS.find((x) => x.id === provider) ?? QR_PROVIDERS[0];

  useEffect(() => {
    let alive = true;
    QRCode.toDataURL(payload, { width: 520, margin: 1, color: { dark: "#0d0f0e", light: "#f8f7f4" }, errorCorrectionLevel: "M" })
      .then((url) => alive && setSrc(url))
      .catch(() => alive && setError("Не удалось построить QR-код. Выберите другой способ оплаты."));
    return () => {
      alive = false;
    };
  }, [payload]);

  useEffect(() => {
    if (left <= 0) {
      onExpired();
      return;
    }
    const t = window.setTimeout(() => setLeft((v) => v - 1), 1000);
    return () => window.clearTimeout(t);
  }, [left, onExpired]);

  const check = async () => {
    setChecking(true);
    setError(null);
    try {
      const status = await inventoryService.checkPayment(orderId);
      if (status === "paid") onPaid();
      else setError(status === "expired" ? "Время оплаты истекло" : "Оплата ещё не поступила. Попробуйте через минуту.");
    } catch {
      setError("Не удалось проверить оплату. Попробуйте ещё раз.");
    } finally {
      setChecking(false);
    }
  };

  const mm = String(Math.floor(left / 60)).padStart(2, "0");
  const ss = String(left % 60).padStart(2, "0");
  const progress = left / TTL;

  return (
    <div className="mx-auto max-w-sm text-center">
      <p className="text-sm text-bone/60">Заказ № {orderId}</p>
      <h2 className="mt-1 font-display text-2xl font-bold">Оплата по QR</h2>
      <p className="mt-1 text-bone/70">
        Откройте <b style={{ color: p.color === "#1e3a8a" ? "#93c5fd" : undefined }}>{p.label}</b> → «Сканировать QR»
      </p>

      <motion.div
        initial={{ opacity: 0, scale: 0.9, rotateX: 20 }}
        animate={{ opacity: 1, scale: 1, rotateX: 0 }}
        transition={{ type: "spring", damping: 18 }}
        className="relative mx-auto mt-6 w-fit rounded-[28px] border border-white/10 bg-gradient-to-b from-forest-2/60 to-forest/30 p-4 shadow-[0_30px_80px_-20px_rgb(35_79_60/0.8)]"
      >
        <div className="relative size-64 overflow-hidden rounded-2xl bg-bone p-2">
          {src ? <Image src={src} alt={`QR-код для оплаты ${formatSom(amount)}`} width={256} height={256} unoptimized className="size-full" /> : <div className="skeleton size-full rounded-xl" aria-label="Генерируем QR-код" role="status" />}
          <motion.span aria-hidden className="absolute inset-x-2 h-0.5 bg-forest-2/70 shadow-[0_0_12px_#234f3c]" animate={{ top: ["8%", "92%", "8%"] }} transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }} />
        </div>
        <p className="mt-3 font-display text-2xl font-bold tabular-nums">{formatSom(amount)}</p>
      </motion.div>

      <div className="mt-5 flex items-center justify-center gap-2 text-sm" role="timer" aria-live="off">
        <Timer className="size-4 text-sand" aria-hidden />
        QR действует ещё <b className="tabular-nums">{mm}:{ss}</b>
      </div>
      <div className="mx-auto mt-2 h-1.5 w-48 overflow-hidden rounded-full bg-white/10" aria-hidden>
        <div className="h-full rounded-full bg-gradient-to-r from-forest-2 to-sand transition-[width] duration-1000 ease-linear" style={{ width: `${progress * 100}%` }} />
      </div>

      {error && <p role="alert" className="mt-4 text-sm text-red-300">{error}</p>}

      <Button size="lg" className="mt-6 w-full" loading={checking} onClick={check}>
        <CheckCircle2 className="size-5" aria-hidden /> Я оплатил — проверить
      </Button>
      <p className="mt-3 text-xs text-bone/45">На смартфоне: сделайте скриншот QR и загрузите его в приложение банка.</p>
    </div>
  );
}

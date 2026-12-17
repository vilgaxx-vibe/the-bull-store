"use client";

import { formatPhone, PHONE_COUNTRIES, phoneDigits } from "@/lib/format";
import type { PhoneCountry } from "@/types";

interface Props {
  id: string;
  digits: string;
  country: PhoneCountry;
  onChange: (digits: string, country: PhoneCountry) => void;
  invalid?: boolean;
  describedBy?: string;
  tone?: "dark" | "sand";
}

/** Телефон с маской +996 (XXX) XX-XX-XX и переключением на +7. */
export function PhoneInput({ id, digits, country, onChange, invalid, describedBy, tone = "dark" }: Props) {
  const base = tone === "dark" ? "border-white/15 bg-white/5 text-bone placeholder:text-bone/35" : "border-black/15 bg-white/60 text-obsidian placeholder:text-obsidian/40";
  return (
    <div className="flex gap-2">
      <select
        aria-label="Код страны"
        value={country}
        onChange={(e) => {
          const next = e.target.value as PhoneCountry;
          onChange(digits.slice(0, PHONE_COUNTRIES[next].digits), next);
        }}
        className={`h-12 shrink-0 rounded-xl border px-2 text-sm font-semibold ${base}`}
      >
        {(Object.keys(PHONE_COUNTRIES) as PhoneCountry[]).map((c) => (
          <option key={c} value={c}>{PHONE_COUNTRIES[c].label}</option>
        ))}
      </select>
      <input
        id={id}
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        name="phone"
        placeholder={PHONE_COUNTRIES[country].placeholder}
        value={formatPhone(digits, country)}
        onChange={(e) => {
          const raw = e.target.value;
          // Удаление символа маски: если цифр не стало меньше, а строка короче — убираем последнюю цифру
          const next = phoneDigits(raw, country);
          const shrunk = raw.length < formatPhone(digits, country).length && next === digits;
          onChange(shrunk ? digits.slice(0, -1) : next, country);
        }}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        className={`h-12 min-w-0 flex-1 rounded-xl border px-3 text-base tabular-nums ${base} ${invalid ? "border-danger" : ""}`}
      />
    </div>
  );
}

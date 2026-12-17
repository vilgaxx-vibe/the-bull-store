import type { PhoneCountry } from "@/types";

const som = new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 0 });

/** 12490 → «12 490 с» */
export function formatSom(value: number): string {
  return `${som.format(Math.round(value))} с`;
}

export function pluralRu(n: number, forms: [string, string, string]): string {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return forms[0];
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return forms[1];
  return forms[2];
}

export const PHONE_COUNTRIES: Record<PhoneCountry, { code: string; label: string; digits: number; placeholder: string }> = {
  KG: { code: "+996", label: "🇰🇬 +996", digits: 9, placeholder: "+996 (___) __-__-__" },
  KZ_RU: { code: "+7", label: "🇰🇿 🇷🇺 +7", digits: 10, placeholder: "+7 (___) ___-__-__" },
};

/** Достаёт национальную часть номера (без кода страны), максимум нужной длины. */
export function phoneDigits(input: string, country: PhoneCountry): string {
  const { code, digits: max } = PHONE_COUNTRIES[country];
  const trimmed = input.trim();
  let digits: string;
  if (trimmed.startsWith(code)) {
    // Значение из нашей маски или вставка в международном формате: отрезаем код целиком.
    digits = trimmed.slice(code.length).replace(/\D/g, "");
  } else {
    digits = trimmed.replace(/\D/g, "");
    const bare = code.slice(1);
    if (digits.length > max && digits.startsWith(bare)) digits = digits.slice(bare.length);
    else if (country === "KZ_RU" && digits.length > max && digits.startsWith("8")) digits = digits.slice(1);
    else if (country === "KG" && digits.startsWith("0")) digits = digits.slice(1);
  }
  return digits.slice(0, max);
}

/** Маска: +996 (XXX) XX-XX-XX или +7 (XXX) XXX-XX-XX */
export function formatPhone(digits: string, country: PhoneCountry): string {
  const { code } = PHONE_COUNTRIES[country];
  if (!digits) return "";
  const groups = country === "KG" ? [3, 2, 2, 2] : [3, 3, 2, 2];
  const parts: string[] = [];
  let i = 0;
  for (const len of groups) {
    const chunk = digits.slice(i, i + len);
    if (!chunk) break;
    parts.push(chunk);
    i += len;
  }
  let out = `${code} (${parts[0]}`;
  if (parts.length > 1 || parts[0].length === 3) out += ")";
  if (parts[1]) out += ` ${parts[1]}`;
  if (parts[2]) out += `-${parts[2]}`;
  if (parts[3]) out += `-${parts[3]}`;
  return out;
}

export function isPhoneComplete(digits: string, country: PhoneCountry): boolean {
  return digits.length === PHONE_COUNTRIES[country].digits;
}

/** E.164 для API: +996700123456 */
export function toE164(digits: string, country: PhoneCountry): string {
  return `${PHONE_COUNTRIES[country].code}${digits}`;
}

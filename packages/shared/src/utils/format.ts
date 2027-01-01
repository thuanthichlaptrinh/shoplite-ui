import { getLocale, type Locale } from '../i18n/locale';

// Created once per language: building a formatter is far slower than using it.
const FORMATS: Record<Locale, { integer: Intl.NumberFormat; short: Intl.NumberFormat; million: string }> = {
  vi: {
    integer: new Intl.NumberFormat('vi-VN'),
    short: new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 1 }),
    million: 'tr',
  },
  en: {
    integer: new Intl.NumberFormat('en-US'),
    short: new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 }),
    million: 'm',
  },
};

/** 1290000 -> "1.290.000" in Vietnamese, "1,290,000" in English */
export const formatNumber = (value: number): string => FORMATS[getLocale()].integer.format(value);

/** Prices are always in dong, whatever the language. */
export const formatPrice = (amount: number): string => `₫${formatNumber(amount)}`;

/** 950 -> "950", 12345 -> "12,3k", 2500000 -> "2,5tr" */
export function formatCount(count: number): string {
  const { short, million } = FORMATS[getLocale()];
  if (count >= 1_000_000) {
    return `${short.format(count / 1_000_000)}${million}`;
  }
  return count >= 1000 ? `${short.format(count / 1000)}k` : String(count);
}

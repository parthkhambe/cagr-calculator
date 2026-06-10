export type Currency = "INR" | "USD" | "EUR";

export const CURRENCY_CONFIG: Record<Currency, { symbol: string; locale: string; code: string }> = {
  INR: { symbol: "₹", locale: "en-IN", code: "INR" },
  USD: { symbol: "$", locale: "en-US", code: "USD" },
  EUR: { symbol: "€", locale: "de-DE", code: "EUR" },
};

export function formatCurrency(value: number, currency: Currency = "INR"): string {
  const { locale, code } = CURRENCY_CONFIG[currency];
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: code,
    maximumFractionDigits: 0,
    minimumFractionDigits: 0,
  }).format(value);
}

export function formatCompact(value: number, currency: Currency = "INR"): string {
  const { symbol } = CURRENCY_CONFIG[currency];
  const abs = Math.abs(value);

  if (currency === "INR") {
    if (abs >= 1_00_00_000) return `${symbol}${(value / 1_00_00_000).toFixed(2)} Cr`;
    if (abs >= 1_00_000) return `${symbol}${(value / 1_00_000).toFixed(2)} L`;
    if (abs >= 1_000) return `${symbol}${(value / 1_000).toFixed(1)} K`;
    return `${symbol}${value.toFixed(0)}`;
  } else {
    if (abs >= 1_000_000_000) return `${symbol}${(value / 1_000_000_000).toFixed(2)}B`;
    if (abs >= 1_000_000) return `${symbol}${(value / 1_000_000).toFixed(2)}M`;
    if (abs >= 1_000) return `${symbol}${(value / 1_000).toFixed(1)}K`;
    return `${symbol}${value.toFixed(0)}`;
  }
}

export function formatPercent(value: number, decimals = 2): string {
  return `${value >= 0 ? "+" : ""}${value.toFixed(decimals)}%`;
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat("en-IN").format(Math.round(value));
}

export function parseInputValue(raw: string): number {
  // Handle K, L, Cr, M, B suffixes
  const s = raw.trim().toUpperCase();
  const num = parseFloat(s);
  if (isNaN(num)) return 0;
  if (s.endsWith("CR")) return num * 1_00_00_000;
  if (s.endsWith("L")) return num * 1_00_000;
  if (s.endsWith("K")) return num * 1_000;
  if (s.endsWith("M")) return num * 1_000_000;
  if (s.endsWith("B")) return num * 1_000_000_000;
  return num;
}

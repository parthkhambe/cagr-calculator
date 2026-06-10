"use client";

import type { Currency } from "@/lib/formatters";

const OPTIONS: { value: Currency; label: string }[] = [
  { value: "INR", label: "₹ INR" },
  { value: "USD", label: "$ USD" },
  { value: "EUR", label: "€ EUR" },
];

export default function CurrencyToggle({
  value,
  onChange,
}: {
  value: Currency;
  onChange: (c: Currency) => void;
}) {
  return (
    <div
      className="flex rounded-xl p-1 gap-1"
      style={{ background: "var(--bg-input)", border: "1px solid var(--border)" }}
    >
      {OPTIONS.map((opt) => (
        <button
          key={opt.value}
          onClick={() => onChange(opt.value)}
          className="px-3 py-1.5 rounded-lg text-xs font-semibold transition-all"
          style={
            value === opt.value
              ? { background: "var(--accent)", color: "#fff", boxShadow: "0 2px 8px rgba(99,102,241,0.35)" }
              : { color: "var(--text-3)" }
          }
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}

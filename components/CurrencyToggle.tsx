"use client";

import type { Currency } from "@/lib/formatters";

const OPTIONS: { value: Currency; label: string }[] = [
  { value: "INR", label: "₹" },
  { value: "USD", label: "$" },
  { value: "EUR", label: "€" },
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
      className="flex rounded-xl p-0.5 gap-0.5"
      style={{ background: "var(--bg-input)", border: "1px solid var(--border)" }}
    >
      {OPTIONS.map((opt) => (
        <button
          key={opt.value}
          onClick={() => onChange(opt.value)}
          className="px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all"
          style={
            value === opt.value
              ? { background: "var(--accent)", color: "#fff" }
              : { color: "var(--text-3)" }
          }
        >
          {opt.label} {opt.value}
        </button>
      ))}
    </div>
  );
}

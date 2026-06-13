"use client";

import { useEffect, useRef, useState } from "react";
import { formatCompact, formatPercent, type Currency } from "@/lib/formatters";

interface SummaryCardsProps {
  finalValue: number;
  totalInvested: number;
  totalGains: number;
  returnsPercent: number;
  currency: Currency;
}

function AnimatedNumber({
  value,
  isPercent,
  currency,
}: {
  value: number;
  isPercent?: boolean;
  currency: Currency;
}) {
  const [displayed, setDisplayed] = useState(value);
  const animRef = useRef<ReturnType<typeof requestAnimationFrame> | null>(null);
  const startRef = useRef<number | null>(null);
  const fromRef = useRef(value);

  useEffect(() => {
    const from = fromRef.current;
    const to = value;
    if (Math.abs(to - from) < 1) {
      setDisplayed(to);
      return;
    }
    const duration = 550;
    const animate = (ts: number) => {
      if (!startRef.current) startRef.current = ts;
      const elapsed = ts - startRef.current;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayed(from + (to - from) * eased);
      if (progress < 1) {
        animRef.current = requestAnimationFrame(animate);
      } else {
        fromRef.current = to;
        startRef.current = null;
      }
    };
    if (animRef.current) cancelAnimationFrame(animRef.current);
    startRef.current = null;
    fromRef.current = from;
    animRef.current = requestAnimationFrame(animate);
    return () => { if (animRef.current) cancelAnimationFrame(animRef.current); };
  }, [value]);

  if (isPercent) return <span>{formatPercent(displayed, 1)}</span>;
  return <span>{formatCompact(displayed, currency)}</span>;
}

export default function SummaryCards({
  finalValue,
  totalInvested,
  totalGains,
  returnsPercent,
  currency,
}: SummaryCardsProps) {
  return (
    <div className="flex flex-col gap-3">

      {/* ── Primary result card ── */}
      <div
        className="rounded-2xl p-5 relative overflow-hidden"
        style={{
          background: "var(--bg-card)",
          border: "1px solid var(--border)",
          boxShadow: "var(--shadow)",
        }}
      >
        {/* Decorative diagonal lines (right side) */}
        <div
          className="absolute right-0 top-0 h-full w-24 pointer-events-none"
          style={{ opacity: 0.06 }}
          aria-hidden
        >
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              style={{
                position: "absolute",
                right: i * 14 - 10,
                top: -20,
                bottom: -20,
                width: 6,
                background: "var(--mint)",
                transform: "rotate(-20deg)",
              }}
            />
          ))}
        </div>

        <div className="flex items-center justify-between gap-4 relative">
          {/* Left: label + growth */}
          <div>
            <p className="text-xs lowercase tracking-wide" style={{ color: "var(--text-3)" }}>
              future value
            </p>
            <p
              className="text-sm font-semibold mt-1"
              style={{ color: "var(--mint)" }}
            >
              +<AnimatedNumber value={returnsPercent} isPercent currency={currency} /> growth
            </p>
          </div>

          {/* Right: big number + gains */}
          <div className="text-right shrink-0">
            <p className="text-2xl font-black tracking-tight" style={{ color: "var(--text-1)" }}>
              <AnimatedNumber value={finalValue} currency={currency} />
            </p>
            <p className="text-xs mt-0.5" style={{ color: "var(--text-3)" }}>
              gains :{" "}
              <span style={{ color: "var(--mint)" }}>
                <AnimatedNumber value={totalGains} currency={currency} />
              </span>
            </p>
          </div>
        </div>
      </div>

      {/* ── Secondary stats row ── */}
      <div className="grid grid-cols-3 gap-2">
        {[
          { label: "invested", value: totalInvested, color: "var(--accent)" },
          { label: "gains", value: totalGains, color: "var(--mint)" },
          { label: "returns", value: returnsPercent, isPercent: true, color: "var(--mint)" },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-xl p-3"
            style={{ background: "var(--bg-card-2)", border: "1px solid var(--border)" }}
          >
            <p className="text-[10px] lowercase tracking-wide mb-1" style={{ color: "var(--text-3)" }}>
              {stat.label}
            </p>
            <p className="text-sm font-bold font-mono" style={{ color: stat.color }}>
              <AnimatedNumber
                value={stat.value}
                isPercent={stat.isPercent}
                currency={currency}
              />
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

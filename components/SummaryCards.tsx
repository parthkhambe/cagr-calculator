"use client";

import { useEffect, useRef, useState } from "react";
import { TrendingUp, Wallet, PiggyBank, BarChart2 } from "lucide-react";
import { formatCompact, formatPercent, type Currency } from "@/lib/formatters";

interface Metric {
  label: string;
  value: number;
  isPercent?: boolean;
  icon: React.ReactNode;
  color: string;
  bg: string;
}

interface SummaryCardsProps {
  finalValue: number;
  totalInvested: number;
  totalGains: number;
  returnsPercent: number;
  currency: Currency;
}

function AnimatedNumber({ value, isPercent, currency }: { value: number; isPercent?: boolean; currency: Currency }) {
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

    const duration = 600;

    const animate = (timestamp: number) => {
      if (!startRef.current) startRef.current = timestamp;
      const elapsed = timestamp - startRef.current;
      const progress = Math.min(elapsed / duration, 1);
      // ease out cubic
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

    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [value]);

  if (isPercent) {
    return <span>{formatPercent(displayed, 1)}</span>;
  }
  return <span>{formatCompact(displayed, currency)}</span>;
}

export default function SummaryCards({ finalValue, totalInvested, totalGains, returnsPercent, currency }: SummaryCardsProps) {
  const metrics: Metric[] = [
    {
      label: "Final Value",
      value: finalValue,
      icon: <TrendingUp size={18} />,
      color: "var(--accent)",
      bg: "var(--accent-light)",
    },
    {
      label: "Total Invested",
      value: totalInvested,
      icon: <Wallet size={18} />,
      color: "var(--blue)",
      bg: "var(--blue-bg)",
    },
    {
      label: "Total Gains",
      value: totalGains,
      icon: <PiggyBank size={18} />,
      color: "var(--green)",
      bg: "var(--green-bg)",
    },
    {
      label: "Returns",
      value: returnsPercent,
      isPercent: true,
      icon: <BarChart2 size={18} />,
      color: "var(--orange)",
      bg: "var(--orange-bg)",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3">
      {metrics.map((m) => (
        <div
          key={m.label}
          className="rounded-2xl p-4 flex flex-col gap-2 transition-all"
          style={{ background: "var(--bg-card)", border: "1px solid var(--border)", boxShadow: "var(--shadow)" }}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium" style={{ color: "var(--text-3)" }}>
              {m.label}
            </span>
            <span
              className="flex items-center justify-center w-8 h-8 rounded-xl"
              style={{ background: m.bg, color: m.color }}
            >
              {m.icon}
            </span>
          </div>
          <p className="text-xl font-bold tracking-tight" style={{ color: m.color }}>
            <AnimatedNumber value={m.value} isPercent={m.isPercent} currency={currency} />
          </p>
        </div>
      ))}
    </div>
  );
}

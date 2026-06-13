"use client";

import { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { formatCompact, type Currency } from "@/lib/formatters";

interface Props {
  data: { year: number; invested: number; gains: number; total: number }[];
  currency: Currency;
}

/* Dark teal = invested, mint green = gains — matching the screenshot palette */
const COLOR_INVESTED = "#1c3b30";
const COLOR_GAINS = "#39c48d";
/* In dark mode we lighten the invested bar */
const COLOR_INVESTED_DARK = "#2a5544";

function CustomTooltip({
  active,
  payload,
  label,
  currency,
}: {
  active?: boolean;
  payload?: { value: number; name: string; dataKey: string }[];
  label?: string | number;
  currency: Currency;
}) {
  if (!active || !payload?.length) return null;
  const invested = payload.find((p) => p.dataKey === "invested")?.value ?? 0;
  const gains = payload.find((p) => p.dataKey === "gains")?.value ?? 0;
  return (
    <div
      className="rounded-2xl p-3.5 text-xs min-w-[148px]"
      style={{
        background: "var(--bg-card)",
        border: "1px solid var(--border)",
        boxShadow: "var(--shadow)",
      }}
    >
      <p className="font-semibold mb-2.5 text-[11px]" style={{ color: "var(--text-3)" }}>
        YEAR {label}
      </p>
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between gap-3">
          <span className="flex items-center gap-1.5" style={{ color: "var(--text-2)" }}>
            <span className="w-2 h-2 rounded-sm inline-block" style={{ background: COLOR_GAINS }} />
            Gains
          </span>
          <span className="font-mono font-bold" style={{ color: COLOR_GAINS }}>
            {formatCompact(gains, currency)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-3">
          <span className="flex items-center gap-1.5" style={{ color: "var(--text-2)" }}>
            <span className="w-2 h-2 rounded-sm inline-block" style={{ background: "var(--accent)" }} />
            Invested
          </span>
          <span className="font-mono font-bold" style={{ color: "var(--text-1)" }}>
            {formatCompact(invested, currency)}
          </span>
        </div>
        <div
          className="flex items-center justify-between gap-3 mt-1 pt-1.5"
          style={{ borderTop: "1px solid var(--border)" }}
        >
          <span style={{ color: "var(--text-3)" }}>Total</span>
          <span className="font-mono font-bold" style={{ color: "var(--text-1)" }}>
            {formatCompact(invested + gains, currency)}
          </span>
        </div>
      </div>
    </div>
  );
}

export default function GrowthChart({ data, currency }: Props) {
  const [mounted, setMounted] = useState(false);
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    setMounted(true);
    const checkDark = () =>
      setIsDark(document.documentElement.classList.contains("dark"));
    checkDark();
    const observer = new MutationObserver(checkDark);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);

  if (!mounted || !data.length) {
    return (
      <div style={{ height: 240, background: "var(--bg-card-2)", borderRadius: 12 }} />
    );
  }

  const investedColor = isDark ? COLOR_INVESTED_DARK : COLOR_INVESTED;

  return (
    <div style={{ height: 240 }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{ top: 4, right: 0, left: -16, bottom: 0 }}
          maxBarSize={36}
          barCategoryGap="28%"
        >
          <XAxis
            dataKey="year"
            tick={{ fontSize: 10, fill: "var(--text-3)" }}
            tickLine={false}
            axisLine={false}
            tickFormatter={(v) => `${v}YR`}
          />
          <YAxis
            tick={{ fontSize: 10, fill: "var(--text-3)" }}
            tickLine={false}
            axisLine={false}
            tickFormatter={(v) => formatCompact(v, currency)}
            width={60}
          />
          <Tooltip
            content={<CustomTooltip currency={currency} />}
            cursor={{ fill: "var(--accent-light)", radius: 6 }}
          />

          {/* Bottom bar: invested (dark teal) */}
          <Bar dataKey="invested" stackId="a" radius={[0, 0, 6, 6]}>
            {data.map((_, i) => (
              <Cell key={i} fill={investedColor} />
            ))}
          </Bar>

          {/* Top bar: gains (mint green) */}
          <Bar dataKey="gains" stackId="a" radius={[6, 6, 0, 0]}>
            {data.map((_, i) => (
              <Cell key={i} fill={COLOR_GAINS} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

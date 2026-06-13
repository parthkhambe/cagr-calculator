"use client";

import { useEffect, useState } from "react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import { formatCompact, formatPercent, type Currency } from "@/lib/formatters";

interface Props {
  invested: number;
  gains: number;
  currency: Currency;
}

const COLOR_INVESTED = "#1c3b30";
const COLOR_GAINS = "#39c48d";

function CustomTooltip({
  active,
  payload,
  currency,
}: {
  active?: boolean;
  payload?: { name: string; value: number }[];
  currency: Currency;
}) {
  if (!active || !payload?.length) return null;
  const p = payload[0];
  return (
    <div
      className="rounded-xl p-3 text-sm"
      style={{
        background: "var(--bg-card)",
        border: "1px solid var(--border)",
        boxShadow: "var(--shadow)",
      }}
    >
      <p className="text-xs mb-1" style={{ color: "var(--text-3)" }}>
        {p.name}
      </p>
      <p className="font-mono font-bold" style={{ color: "var(--text-1)" }}>
        {formatCompact(p.value, currency)}
      </p>
    </div>
  );
}

export default function BreakdownDonut({ invested, gains, currency }: Props) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const total = invested + gains;
  const gainsPercent = total > 0 ? (gains / total) * 100 : 0;

  const data = [
    { name: "Invested", value: invested },
    { name: "Gains", value: Math.max(0, gains) },
  ];

  if (!mounted || total <= 0) {
    return <div style={{ height: 160, background: "var(--bg-card-2)", borderRadius: 12 }} />;
  }

  return (
    <div className="flex items-center gap-4">
      {/* Donut */}
      <div style={{ width: 140, height: 140, flexShrink: 0 }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius="56%"
              outerRadius="82%"
              paddingAngle={2}
              dataKey="value"
              startAngle={90}
              endAngle={450}
              strokeWidth={0}
            >
              <Cell fill={COLOR_INVESTED} />
              <Cell fill={COLOR_GAINS} />
            </Pie>
            <Tooltip content={<CustomTooltip currency={currency} />} />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Legend + stats */}
      <div className="flex flex-col gap-3 flex-1">
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-sm" style={{ background: COLOR_INVESTED, flexShrink: 0 }} />
            <span className="text-xs" style={{ color: "var(--text-3)" }}>Invested</span>
          </div>
          <p className="text-sm font-bold font-mono ml-4" style={{ color: "var(--text-1)" }}>
            {formatCompact(invested, currency)}
          </p>
        </div>

        <div className="h-px" style={{ background: "var(--border)" }} />

        <div className="flex flex-col gap-1.5">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-sm" style={{ background: COLOR_GAINS, flexShrink: 0 }} />
            <span className="text-xs" style={{ color: "var(--text-3)" }}>Gains</span>
          </div>
          <p className="text-sm font-bold font-mono ml-4" style={{ color: COLOR_GAINS }}>
            {formatCompact(gains, currency)}
          </p>
          <p className="text-[10px] ml-4" style={{ color: "var(--text-3)" }}>
            {formatPercent(gainsPercent, 1)} of total
          </p>
        </div>
      </div>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import { formatCompact, formatPercent, type Currency } from "@/lib/formatters";

interface Props {
  invested: number;
  gains: number;
  currency: Currency;
}

function CustomTooltip({ active, payload, currency }: {
  active?: boolean;
  payload?: { name: string; value: number }[];
  currency: Currency;
}) {
  if (!active || !payload?.length) return null;
  const p = payload[0];
  return (
    <div
      className="rounded-xl p-3 text-sm"
      style={{ background: "var(--bg-card)", border: "1px solid var(--border)", boxShadow: "var(--shadow)" }}
    >
      <p style={{ color: "var(--text-2)" }}>{p.name}</p>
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
    return <div style={{ height: 180, background: "var(--bg-card-2)", borderRadius: 12 }} />;
  }

  return (
    <div className="flex flex-col items-center gap-2">
      <div style={{ width: "100%", height: 180 }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius="55%"
              outerRadius="80%"
              paddingAngle={3}
              dataKey="value"
              startAngle={90}
              endAngle={450}
            >
              <Cell fill="#60a5fa" />
              <Cell fill="#818cf8" />
            </Pie>
            <Tooltip content={<CustomTooltip currency={currency} />} />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <div className="flex gap-4 text-xs">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full" style={{ background: "#60a5fa" }} />
          <span style={{ color: "var(--text-2)" }}>
            Invested{" "}
            <span className="font-semibold" style={{ color: "var(--blue)" }}>
              {formatCompact(invested, currency)}
            </span>
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full" style={{ background: "#818cf8" }} />
          <span style={{ color: "var(--text-2)" }}>
            Gains{" "}
            <span className="font-semibold" style={{ color: "var(--accent)" }}>
              {formatPercent(gainsPercent, 1)}
            </span>
          </span>
        </div>
      </div>
    </div>
  );
}

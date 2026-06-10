"use client";

import { useEffect, useState } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { formatCompact, type Currency } from "@/lib/formatters";

interface Props {
  data: { year: number; invested: number; gains: number; total: number }[];
  currency: Currency;
}

function CustomTooltip({ active, payload, label, currency }: {
  active?: boolean;
  payload?: { value: number; name: string; color: string }[];
  label?: string;
  currency: Currency;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div
      className="rounded-xl p-3 text-sm min-w-[160px]"
      style={{
        background: "var(--bg-card)",
        border: "1px solid var(--border)",
        boxShadow: "var(--shadow)",
      }}
    >
      <p className="font-semibold mb-2" style={{ color: "var(--text-2)" }}>
        Year {label}
      </p>
      {payload.map((p) => (
        <div key={p.name} className="flex justify-between gap-4">
          <span style={{ color: p.color }}>{p.name}</span>
          <span className="font-mono font-bold" style={{ color: "var(--text-1)" }}>
            {formatCompact(p.value, currency)}
          </span>
        </div>
      ))}
    </div>
  );
}

export default function GrowthChart({ data, currency }: Props) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  if (!mounted || !data.length) {
    return <div style={{ height: 260, background: "var(--bg-card-2)", borderRadius: 12 }} />;
  }

  return (
    <div style={{ height: 260 }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="gradInvested" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#60a5fa" stopOpacity={0.35} />
              <stop offset="95%" stopColor="#60a5fa" stopOpacity={0.03} />
            </linearGradient>
            <linearGradient id="gradGains" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#818cf8" stopOpacity={0.45} />
              <stop offset="95%" stopColor="#818cf8" stopOpacity={0.04} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
          <XAxis
            dataKey="year"
            tick={{ fontSize: 11, fill: "var(--text-3)" }}
            tickLine={false}
            axisLine={false}
            tickFormatter={(v) => `Y${v}`}
          />
          <YAxis
            tick={{ fontSize: 11, fill: "var(--text-3)" }}
            tickLine={false}
            axisLine={false}
            tickFormatter={(v) => formatCompact(v, currency)}
            width={72}
          />
          <Tooltip content={<CustomTooltip currency={currency} />} />
          <Legend
            wrapperStyle={{ fontSize: 12, color: "var(--text-2)", paddingTop: 8 }}
            iconType="circle"
            iconSize={8}
          />
          <Area
            type="monotone"
            dataKey="invested"
            name="Invested"
            stackId="1"
            stroke="#60a5fa"
            strokeWidth={2}
            fill="url(#gradInvested)"
          />
          <Area
            type="monotone"
            dataKey="gains"
            name="Gains"
            stackId="1"
            stroke="#818cf8"
            strokeWidth={2}
            fill="url(#gradGains)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

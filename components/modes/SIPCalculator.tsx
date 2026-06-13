"use client";

import { useState } from "react";
import NumberField from "@/components/ui/NumberField";
import SummaryCards from "@/components/SummaryCards";
import GrowthChart from "@/components/charts/GrowthChart";
import BreakdownDonut from "@/components/charts/BreakdownDonut";
import YearlyTable from "@/components/charts/YearlyTable";
import { sipResult, buildChartData } from "@/lib/calculations";
import { formatCompact, type Currency } from "@/lib/formatters";

interface Props { currency: Currency; }

const sym = (c: Currency) => c === "INR" ? "₹" : c === "USD" ? "$" : "€";

export default function SIPCalculator({ currency }: Props) {
  const [initialCorpus, setInitialCorpus] = useState(0);
  const [monthlySIP, setMonthlySIP] = useState(10000);
  const [cagr, setCagr] = useState(12);
  const [years, setYears] = useState(10);

  const result = sipResult(initialCorpus, monthlySIP, cagr, years);
  const chartData = buildChartData(result.yearlyData);
  const s = sym(currency);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">

      {/* ── Left: inputs ─────────────────────────────── */}
      <div className="lg:col-span-2 flex flex-col gap-4">

        {/* Input card */}
        <div
          className="rounded-2xl p-5 flex flex-col gap-5"
          style={{ background: "var(--bg-card)", border: "1px solid var(--border)", boxShadow: "var(--shadow)" }}
        >
          <NumberField
            label="initial corpus"
            value={initialCorpus}
            onChange={setInitialCorpus}
            min={0}
            max={100_000_000}
            step={50000}
            prefix={s}
            currency={currency}
            hint="Leave 0 if starting fresh"
          />
          <div className="h-px" style={{ background: "var(--border)" }} />
          <NumberField
            label="monthly SIP amount"
            value={monthlySIP}
            onChange={setMonthlySIP}
            min={500}
            max={1_000_000}
            step={500}
            prefix={s}
            currency={currency}
          />
          <div className="h-px" style={{ background: "var(--border)" }} />
          <NumberField
            label="expected CAGR"
            value={cagr}
            onChange={(v) => setCagr(Math.min(100, v))}
            min={1}
            max={100}
            step={0.5}
            suffix="%"
            showCompact={false}
          />
          <div className="h-px" style={{ background: "var(--border)" }} />
          <NumberField
            label="time period"
            value={years}
            onChange={setYears}
            min={1}
            max={50}
            step={1}
            suffix="yrs"
            showCompact={false}
          />
        </div>

        {/* Investment breakdown */}
        <div
          className="rounded-2xl p-4 flex flex-col gap-2"
          style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}
        >
          <p className="text-[10px] uppercase tracking-wide font-semibold mb-1" style={{ color: "var(--text-3)" }}>
            Investment breakdown
          </p>
          {[
            { label: "Lump sum", value: initialCorpus },
            { label: "Total SIP", value: monthlySIP * years * 12 },
          ].map((row) => (
            <div key={row.label} className="flex justify-between items-center text-sm">
              <span style={{ color: "var(--text-2)" }}>{row.label}</span>
              <span className="font-mono font-semibold" style={{ color: "var(--text-1)" }}>
                {formatCompact(row.value, currency)}
              </span>
            </div>
          ))}
          <div className="h-px my-1" style={{ background: "var(--border)" }} />
          <div className="flex justify-between items-center text-sm">
            <span className="font-semibold" style={{ color: "var(--text-1)" }}>Total invested</span>
            <span className="font-mono font-bold" style={{ color: "var(--accent)" }}>
              {formatCompact(result.totalInvested, currency)}
            </span>
          </div>
        </div>
      </div>

      {/* ── Right: result + charts ────────────────────── */}
      <div className="lg:col-span-3 flex flex-col gap-4">

        <SummaryCards
          finalValue={result.finalValue}
          totalInvested={result.totalInvested}
          totalGains={result.totalGains}
          returnsPercent={result.returnsPercent}
          currency={currency}
        />

        <div
          className="rounded-2xl p-5"
          style={{ background: "var(--bg-card)", border: "1px solid var(--border)", boxShadow: "var(--shadow)" }}
        >
          <div className="flex items-center justify-between mb-4">
            <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: "var(--text-3)" }}>
              Corpus growth over time
            </p>
            <div className="flex items-center gap-3 text-[10px]" style={{ color: "var(--text-3)" }}>
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-sm inline-block" style={{ background: "#1c3b30" }} />
                Invested
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-sm inline-block" style={{ background: "#39c48d" }} />
                Gains
              </span>
            </div>
          </div>
          <GrowthChart data={chartData} currency={currency} />
        </div>

        <div
          className="rounded-2xl p-5"
          style={{ background: "var(--bg-card)", border: "1px solid var(--border)", boxShadow: "var(--shadow)" }}
        >
          <p className="text-xs font-semibold uppercase tracking-wide mb-4" style={{ color: "var(--text-3)" }}>
            Capital breakdown
          </p>
          <BreakdownDonut invested={result.totalInvested} gains={result.totalGains} currency={currency} />
        </div>

        <YearlyTable data={result.yearlyData} currency={currency} />
      </div>
    </div>
  );
}

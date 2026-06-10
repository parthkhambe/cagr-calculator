"use client";

import { useState } from "react";
import NumberField from "@/components/ui/NumberField";
import SummaryCards from "@/components/SummaryCards";
import GrowthChart from "@/components/charts/GrowthChart";
import BreakdownDonut from "@/components/charts/BreakdownDonut";
import YearlyTable from "@/components/charts/YearlyTable";
import { simpleCAGRResult, calcCAGR } from "@/lib/calculations";
import { buildChartData } from "@/lib/calculations";
import { formatPercent, type Currency } from "@/lib/formatters";
import type { CalcResult } from "@/lib/calculations";

interface Props {
  currency: Currency;
}

export default function SimpleCAGR({ currency }: Props) {
  const [mode, setMode] = useState<"forward" | "reverse">("forward");

  // Forward
  const [pv, setPv] = useState(100000);
  const [cagr, setCagr] = useState(12);
  const [years, setYears] = useState(10);

  // Reverse
  const [pvR, setPvR] = useState(100000);
  const [fvR, setFvR] = useState(300000);
  const [yearsR, setYearsR] = useState(10);

  let result: CalcResult;
  let computedCAGR: number | null = null;

  if (mode === "forward") {
    result = simpleCAGRResult(pv, cagr, years);
  } else {
    computedCAGR = calcCAGR(pvR, fvR, yearsR);
    result = simpleCAGRResult(pvR, computedCAGR, yearsR);
  }

  const chartData = buildChartData(result.yearlyData);

  return (
    <div className="flex flex-col gap-6">
      {/* Mode toggle */}
      <div
        className="flex rounded-xl p-1 gap-1 self-start"
        style={{ background: "var(--bg-input)", border: "1px solid var(--border)" }}
      >
        {(["forward", "reverse"] as const).map((m) => (
          <button
            key={m}
            onClick={() => setMode(m)}
            className="px-4 py-2 rounded-lg text-sm font-semibold capitalize transition-all"
            style={
              mode === m
                ? { background: "var(--accent)", color: "#fff", boxShadow: "0 2px 8px rgba(99,102,241,0.35)" }
                : { color: "var(--text-3)" }
            }
          >
            {m === "forward" ? "Compute Final Value" : "Find CAGR %"}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Inputs */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          <div
            className="rounded-2xl p-5 flex flex-col gap-5"
            style={{ background: "var(--bg-card)", border: "1px solid var(--border)", boxShadow: "var(--shadow)" }}
          >
            {mode === "forward" ? (
              <>
                <NumberField label="Initial Investment" value={pv} onChange={setPv} min={0} max={100_000_000} step={10000} prefix={currency === "INR" ? "₹" : currency === "USD" ? "$" : "€"} currency={currency} />
                <NumberField label="Expected CAGR" value={cagr} onChange={(v) => setCagr(Math.min(100, v))} min={1} max={100} step={0.5} suffix="%" showCompact={false} hint={`Your investment grows at ${cagr}% per year`} />
                <NumberField label="Time Period" value={years} onChange={setYears} min={1} max={50} step={1} suffix="yrs" showCompact={false} />
              </>
            ) : (
              <>
                <NumberField label="Initial Investment" value={pvR} onChange={setPvR} min={0} max={100_000_000} step={10000} prefix={currency === "INR" ? "₹" : currency === "USD" ? "$" : "€"} currency={currency} />
                <NumberField label="Final / Target Value" value={fvR} onChange={setFvR} min={0} max={1_000_000_000} step={10000} prefix={currency === "INR" ? "₹" : currency === "USD" ? "$" : "€"} currency={currency} />
                <NumberField label="Time Period" value={yearsR} onChange={setYearsR} min={1} max={50} step={1} suffix="yrs" showCompact={false} />
              </>
            )}
          </div>

          {mode === "reverse" && computedCAGR !== null && (
            <div
              className="rounded-2xl p-4 text-center"
              style={{ background: "var(--accent-light)", border: "1px solid var(--accent)" }}
            >
              <p className="text-xs font-medium mb-1" style={{ color: "var(--text-2)" }}>Required CAGR</p>
              <p className="text-3xl font-black" style={{ color: "var(--accent)" }}>
                {computedCAGR.toFixed(2)}%
              </p>
              <p className="text-xs mt-1" style={{ color: "var(--text-3)" }}>
                per year for {mode === "reverse" ? yearsR : years} years
              </p>
            </div>
          )}

          <SummaryCards
            finalValue={result.finalValue}
            totalInvested={result.totalInvested}
            totalGains={result.totalGains}
            returnsPercent={result.returnsPercent}
            currency={currency}
          />
        </div>

        {/* Charts */}
        <div className="lg:col-span-3 flex flex-col gap-4">
          <div
            className="rounded-2xl p-5"
            style={{ background: "var(--bg-card)", border: "1px solid var(--border)", boxShadow: "var(--shadow)" }}
          >
            <p className="text-sm font-semibold mb-4" style={{ color: "var(--text-2)" }}>
              Growth Over Time
            </p>
            <GrowthChart data={chartData} currency={currency} />
          </div>

          <div
            className="rounded-2xl p-5"
            style={{ background: "var(--bg-card)", border: "1px solid var(--border)", boxShadow: "var(--shadow)" }}
          >
            <p className="text-sm font-semibold mb-2" style={{ color: "var(--text-2)" }}>
              Breakdown
            </p>
            <BreakdownDonut invested={result.totalInvested} gains={result.totalGains} currency={currency} />
          </div>

          <YearlyTable data={result.yearlyData} currency={currency} />
        </div>
      </div>
    </div>
  );
}

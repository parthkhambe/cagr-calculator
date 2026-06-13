"use client";

import { useState } from "react";
import NumberField from "@/components/ui/NumberField";
import SummaryCards from "@/components/SummaryCards";
import GrowthChart from "@/components/charts/GrowthChart";
import BreakdownDonut from "@/components/charts/BreakdownDonut";
import YearlyTable from "@/components/charts/YearlyTable";
import { simpleCAGRResult, calcCAGR, buildChartData } from "@/lib/calculations";
import type { Currency } from "@/lib/formatters";
import type { CalcResult } from "@/lib/calculations";

interface Props {
  currency: Currency;
}

const sym = (c: Currency) => c === "INR" ? "₹" : c === "USD" ? "$" : "€";

export default function SimpleCAGR({ currency }: Props) {
  const [mode, setMode] = useState<"forward" | "reverse">("forward");

  const [pv, setPv] = useState(100000);
  const [cagr, setCagr] = useState(12);
  const [years, setYears] = useState(10);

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
    <div className="flex flex-col gap-5">

      {/* Sub-mode toggle */}
      <div
        className="inline-flex p-1 gap-1 rounded-2xl self-start"
        style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}
      >
        {(["forward", "reverse"] as const).map((m) => (
          <button
            key={m}
            onClick={() => setMode(m)}
            className="px-4 py-1.5 rounded-xl text-xs font-semibold transition-all"
            style={
              mode === m
                ? { background: "var(--accent)", color: "#fff" }
                : { color: "var(--text-3)" }
            }
          >
            {m === "forward" ? "Compute Final Value" : "Find CAGR %"}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">

        {/* ── Left: inputs ─────────────────────────────── */}
        <div className="lg:col-span-2 flex flex-col gap-4">

          {/* Reverse-mode: computed CAGR badge */}
          {mode === "reverse" && computedCAGR !== null && (
            <div
              className="rounded-2xl p-4 flex items-center justify-between"
              style={{ background: "var(--mint-bg)", border: "1px solid var(--mint)" }}
            >
              <div>
                <p className="text-xs font-medium" style={{ color: "var(--text-2)" }}>
                  Required CAGR
                </p>
                <p className="text-xs mt-0.5" style={{ color: "var(--text-3)" }}>
                  per year for {yearsR} years
                </p>
              </div>
              <p className="text-3xl font-black" style={{ color: "var(--accent)" }}>
                {computedCAGR.toFixed(2)}%
              </p>
            </div>
          )}

          {/* Input card */}
          <div
            className="rounded-2xl p-5 flex flex-col gap-5"
            style={{ background: "var(--bg-card)", border: "1px solid var(--border)", boxShadow: "var(--shadow)" }}
          >
            {mode === "forward" ? (
              <>
                <NumberField
                  label="initial investment"
                  value={pv}
                  onChange={setPv}
                  min={0}
                  max={100_000_000}
                  step={10000}
                  prefix={sym(currency)}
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
              </>
            ) : (
              <>
                <NumberField
                  label="initial investment"
                  value={pvR}
                  onChange={setPvR}
                  min={0}
                  max={100_000_000}
                  step={10000}
                  prefix={sym(currency)}
                  currency={currency}
                />
                <div className="h-px" style={{ background: "var(--border)" }} />
                <NumberField
                  label="final / target value"
                  value={fvR}
                  onChange={setFvR}
                  min={0}
                  max={1_000_000_000}
                  step={10000}
                  prefix={sym(currency)}
                  currency={currency}
                />
                <div className="h-px" style={{ background: "var(--border)" }} />
                <NumberField
                  label="time period"
                  value={yearsR}
                  onChange={setYearsR}
                  min={1}
                  max={50}
                  step={1}
                  suffix="yrs"
                  showCompact={false}
                />
              </>
            )}
          </div>
        </div>

        {/* ── Right: result + charts ────────────────────── */}
        <div className="lg:col-span-3 flex flex-col gap-4">

          {/* Result cards at top of right column */}
          <SummaryCards
            finalValue={result.finalValue}
            totalInvested={result.totalInvested}
            totalGains={result.totalGains}
            returnsPercent={result.returnsPercent}
            currency={currency}
          />

          {/* Growth bar chart */}
          <div
            className="rounded-2xl p-5"
            style={{ background: "var(--bg-card)", border: "1px solid var(--border)", boxShadow: "var(--shadow)" }}
          >
            <div className="flex items-center justify-between mb-4">
              <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: "var(--text-3)" }}>
                Growth over time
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

          {/* Donut breakdown */}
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
    </div>
  );
}

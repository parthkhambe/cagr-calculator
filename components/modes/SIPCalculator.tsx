"use client";

import { useState } from "react";
import NumberField from "@/components/ui/NumberField";
import SummaryCards from "@/components/SummaryCards";
import GrowthChart from "@/components/charts/GrowthChart";
import BreakdownDonut from "@/components/charts/BreakdownDonut";
import YearlyTable from "@/components/charts/YearlyTable";
import { sipResult, buildChartData } from "@/lib/calculations";
import type { Currency } from "@/lib/formatters";

interface Props { currency: Currency; }

const currencySymbol = (c: Currency) => c === "INR" ? "₹" : c === "USD" ? "$" : "€";

export default function SIPCalculator({ currency }: Props) {
  const [initialCorpus, setInitialCorpus] = useState(0);
  const [monthlySIP, setMonthlySIP] = useState(10000);
  const [cagr, setCagr] = useState(12);
  const [years, setYears] = useState(10);

  const result = sipResult(initialCorpus, monthlySIP, cagr, years);
  const chartData = buildChartData(result.yearlyData);
  const sym = currencySymbol(currency);

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Inputs */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          <div
            className="rounded-2xl p-5 flex flex-col gap-5"
            style={{ background: "var(--bg-card)", border: "1px solid var(--border)", boxShadow: "var(--shadow)" }}
          >
            <div className="flex flex-col gap-1">
              <p className="text-sm font-semibold" style={{ color: "var(--text-1)" }}>
                Monthly SIP + Lump Sum Growth
              </p>
              <p className="text-xs" style={{ color: "var(--text-3)" }}>
                Combine an initial corpus with regular monthly investments
              </p>
            </div>

            <NumberField
              label="Initial Corpus"
              value={initialCorpus}
              onChange={setInitialCorpus}
              min={0}
              max={100_000_000}
              step={50000}
              prefix={sym}
              currency={currency}
              hint="Leave 0 if starting fresh"
            />
            <NumberField
              label="Monthly SIP Amount"
              value={monthlySIP}
              onChange={setMonthlySIP}
              min={500}
              max={1_000_000}
              step={500}
              prefix={sym}
              currency={currency}
            />
            <NumberField
              label="Expected CAGR"
              value={cagr}
              onChange={(v) => setCagr(Math.min(100, v))}
              min={1}
              max={100}
              step={0.5}
              suffix="%"
              showCompact={false}
            />
            <NumberField
              label="Time Period"
              value={years}
              onChange={setYears}
              min={1}
              max={50}
              step={1}
              suffix="yrs"
              showCompact={false}
            />
          </div>

          {/* Quick stats */}
          <div
            className="rounded-2xl p-4 flex flex-col gap-2"
            style={{ background: "var(--bg-card)", border: "1px solid var(--border)", boxShadow: "var(--shadow)" }}
          >
            <p className="text-xs font-semibold" style={{ color: "var(--text-3)" }}>INVESTMENT BREAKDOWN</p>
            <div className="flex justify-between text-sm">
              <span style={{ color: "var(--text-2)" }}>Lump sum invested</span>
              <span className="font-mono font-semibold" style={{ color: "var(--blue)" }}>
                {sym}{initialCorpus.toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span style={{ color: "var(--text-2)" }}>Total SIP invested</span>
              <span className="font-mono font-semibold" style={{ color: "var(--blue)" }}>
                {sym}{(monthlySIP * years * 12).toLocaleString()}
              </span>
            </div>
            <div className="h-px" style={{ background: "var(--border)" }} />
            <div className="flex justify-between text-sm">
              <span style={{ color: "var(--text-2)" }}>Total invested</span>
              <span className="font-mono font-semibold" style={{ color: "var(--text-1)" }}>
                {sym}{result.totalInvested.toLocaleString()}
              </span>
            </div>
          </div>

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
              Corpus Growth Over Time
            </p>
            <GrowthChart data={chartData} currency={currency} />
          </div>
          <div
            className="rounded-2xl p-5"
            style={{ background: "var(--bg-card)", border: "1px solid var(--border)", boxShadow: "var(--shadow)" }}
          >
            <p className="text-sm font-semibold mb-2" style={{ color: "var(--text-2)" }}>Breakdown</p>
            <BreakdownDonut invested={result.totalInvested} gains={result.totalGains} currency={currency} />
          </div>
          <YearlyTable data={result.yearlyData} currency={currency} />
        </div>
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import { Target, TrendingUp, Wallet, Calendar } from "lucide-react";
import NumberField from "@/components/ui/NumberField";
import GrowthChart from "@/components/charts/GrowthChart";
import YearlyTable from "@/components/charts/YearlyTable";
import { goalResult, sipResult, buildChartData } from "@/lib/calculations";
import { formatCompact, formatCurrency, type Currency } from "@/lib/formatters";

const currencySymbol = (c: Currency) => c === "INR" ? "₹" : c === "USD" ? "$" : "€";

interface Props { currency: Currency; }

export default function GoalBased({ currency }: Props) {
  const [target, setTarget] = useState(10_000_000); // 1 Cr
  const [cagr, setCagr] = useState(12);
  const [years, setYears] = useState(10);
  const [existingCorpus, setExistingCorpus] = useState(0);
  const [resultMode, setResultMode] = useState<"lumpsum" | "sip">("sip");

  const sym = currencySymbol(currency);
  const goal = goalResult(target, cagr, years, existingCorpus);

  // Build a projection chart using the computed SIP or lump sum
  const projResult = resultMode === "sip"
    ? sipResult(existingCorpus, goal.requiredMonthlySIP, cagr, years)
    : sipResult(goal.requiredLumpSum, 0, cagr, years);

  const chartData = buildChartData(projResult.yearlyData);

  const isGoalMet = goal.shortfall <= 0;
  const monthlySavingsPct = goal.requiredMonthlySIP > 0
    ? null // can't compute without income
    : null;

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Inputs */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          <div
            className="rounded-2xl p-5 flex flex-col gap-5"
            style={{ background: "var(--bg-card)", border: "1px solid var(--border)", boxShadow: "var(--shadow)" }}
          >
            <div>
              <p className="text-sm font-semibold" style={{ color: "var(--text-1)" }}>Set Your Goal</p>
              <p className="text-xs mt-0.5" style={{ color: "var(--text-3)" }}>How much do you want to accumulate?</p>
            </div>
            <NumberField
              label="Target Corpus"
              value={target}
              onChange={setTarget}
              min={100000}
              max={1_000_000_000}
              step={100000}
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
              label="Time Horizon"
              value={years}
              onChange={setYears}
              min={1}
              max={50}
              step={1}
              suffix="yrs"
              showCompact={false}
            />
            <NumberField
              label="Existing Corpus (if any)"
              value={existingCorpus}
              onChange={setExistingCorpus}
              min={0}
              max={100_000_000}
              step={10000}
              prefix={sym}
              currency={currency}
              hint="Amount you've already saved"
            />
          </div>

          {/* Result mode toggle */}
          <div
            className="flex rounded-xl p-1 gap-1"
            style={{ background: "var(--bg-input)", border: "1px solid var(--border)" }}
          >
            {(["sip", "lumpsum"] as const).map((m) => (
              <button
                key={m}
                onClick={() => setResultMode(m)}
                className="flex-1 py-2 rounded-lg text-sm font-semibold transition-all"
                style={
                  resultMode === m
                    ? { background: "var(--accent)", color: "#fff", boxShadow: "0 2px 8px rgba(99,102,241,0.3)" }
                    : { color: "var(--text-3)" }
                }
              >
                {m === "sip" ? "Monthly SIP" : "Lump Sum"}
              </button>
            ))}
          </div>

          {/* Results */}
          <div className="flex flex-col gap-3">
            {/* Primary result */}
            <div
              className="rounded-2xl p-5 text-center"
              style={{
                background: isGoalMet ? "var(--green-bg)" : "var(--accent-light)",
                border: `1px solid ${isGoalMet ? "var(--green)" : "var(--accent)"}`,
              }}
            >
              {isGoalMet ? (
                <>
                  <p className="text-xs font-semibold mb-1" style={{ color: "var(--green)" }}>
                    GOAL ALREADY MET!
                  </p>
                  <p className="text-sm" style={{ color: "var(--text-2)" }}>
                    Your existing corpus of {formatCompact(existingCorpus, currency)} will grow to{" "}
                    <strong>{formatCompact(goal.corpusFV, currency)}</strong> in {years} years — exceeding your target!
                  </p>
                </>
              ) : resultMode === "sip" ? (
                <>
                  <p className="text-xs font-semibold mb-1" style={{ color: "var(--accent)" }}>
                    REQUIRED MONTHLY SIP
                  </p>
                  <p className="text-3xl font-black" style={{ color: "var(--accent)" }}>
                    {formatCompact(goal.requiredMonthlySIP, currency)}
                  </p>
                  <p className="text-xs mt-1" style={{ color: "var(--text-3)" }}>
                    per month for {years} years at {cagr}% CAGR
                  </p>
                </>
              ) : (
                <>
                  <p className="text-xs font-semibold mb-1" style={{ color: "var(--accent)" }}>
                    REQUIRED LUMP SUM TODAY
                  </p>
                  <p className="text-3xl font-black" style={{ color: "var(--accent)" }}>
                    {formatCompact(goal.requiredLumpSum, currency)}
                  </p>
                  <p className="text-xs mt-1" style={{ color: "var(--text-3)" }}>
                    invested today at {cagr}% CAGR for {years} years
                  </p>
                </>
              )}
            </div>

            {/* Breakdown cards */}
            <div className="grid grid-cols-2 gap-3">
              <div
                className="rounded-2xl p-4"
                style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}
              >
                <div className="flex items-center gap-2 mb-1">
                  <Target size={14} style={{ color: "var(--purple)" }} />
                  <span className="text-xs" style={{ color: "var(--text-3)" }}>Target</span>
                </div>
                <p className="text-base font-bold" style={{ color: "var(--purple)" }}>
                  {formatCompact(target, currency)}
                </p>
              </div>
              <div
                className="rounded-2xl p-4"
                style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}
              >
                <div className="flex items-center gap-2 mb-1">
                  <TrendingUp size={14} style={{ color: "var(--green)" }} />
                  <span className="text-xs" style={{ color: "var(--text-3)" }}>Corpus FV</span>
                </div>
                <p className="text-base font-bold" style={{ color: "var(--green)" }}>
                  {formatCompact(goal.corpusFV, currency)}
                </p>
              </div>
              <div
                className="rounded-2xl p-4"
                style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}
              >
                <div className="flex items-center gap-2 mb-1">
                  <Wallet size={14} style={{ color: "var(--orange)" }} />
                  <span className="text-xs" style={{ color: "var(--text-3)" }}>Shortfall</span>
                </div>
                <p className="text-base font-bold" style={{ color: goal.shortfall > 0 ? "var(--orange)" : "var(--green)" }}>
                  {goal.shortfall > 0 ? formatCompact(goal.shortfall, currency) : "None!"}
                </p>
              </div>
              <div
                className="rounded-2xl p-4"
                style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}
              >
                <div className="flex items-center gap-2 mb-1">
                  <Calendar size={14} style={{ color: "var(--blue)" }} />
                  <span className="text-xs" style={{ color: "var(--text-3)" }}>Horizon</span>
                </div>
                <p className="text-base font-bold" style={{ color: "var(--blue)" }}>
                  {years} years
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Charts */}
        <div className="lg:col-span-3 flex flex-col gap-4">
          <div
            className="rounded-2xl p-5"
            style={{ background: "var(--bg-card)", border: "1px solid var(--border)", boxShadow: "var(--shadow)" }}
          >
            <p className="text-sm font-semibold mb-1" style={{ color: "var(--text-2)" }}>
              Projection to Goal
            </p>
            <p className="text-xs mb-4" style={{ color: "var(--text-3)" }}>
              {resultMode === "sip"
                ? `Investing ${formatCompact(goal.requiredMonthlySIP, currency)}/month`
                : `Investing ${formatCompact(goal.requiredLumpSum, currency)} today`}
            </p>
            <GrowthChart data={chartData} currency={currency} />
          </div>

          {/* Target line visualization */}
          <div
            className="rounded-2xl p-5"
            style={{ background: "var(--bg-card)", border: "1px solid var(--border)", boxShadow: "var(--shadow)" }}
          >
            <p className="text-sm font-semibold mb-4" style={{ color: "var(--text-2)" }}>
              How to reach {formatCompact(target, currency)}
            </p>
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between p-3 rounded-xl" style={{ background: "var(--bg-card-2)" }}>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: "var(--accent-light)" }}>
                    <TrendingUp size={16} style={{ color: "var(--accent)" }} />
                  </div>
                  <div>
                    <p className="text-xs" style={{ color: "var(--text-3)" }}>Monthly SIP option</p>
                    <p className="text-sm font-semibold" style={{ color: "var(--text-1)" }}>
                      {formatCompact(goal.requiredMonthlySIP, currency)}/month
                    </p>
                  </div>
                </div>
                <span className="text-xs px-2 py-1 rounded-full font-semibold" style={{ background: "var(--accent-light)", color: "var(--accent)" }}>
                  Over {years} yrs
                </span>
              </div>

              <div className="flex items-center justify-between p-3 rounded-xl" style={{ background: "var(--bg-card-2)" }}>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: "var(--purple-bg)" }}>
                    <Wallet size={16} style={{ color: "var(--purple)" }} />
                  </div>
                  <div>
                    <p className="text-xs" style={{ color: "var(--text-3)" }}>Lump sum option</p>
                    <p className="text-sm font-semibold" style={{ color: "var(--text-1)" }}>
                      {formatCompact(goal.requiredLumpSum, currency)} today
                    </p>
                  </div>
                </div>
                <span className="text-xs px-2 py-1 rounded-full font-semibold" style={{ background: "var(--purple-bg)", color: "var(--purple)" }}>
                  One-time
                </span>
              </div>
            </div>
          </div>

          <YearlyTable data={projResult.yearlyData} currency={currency} />
        </div>
      </div>
    </div>
  );
}

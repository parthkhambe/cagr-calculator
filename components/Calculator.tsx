"use client";

import { useState, useEffect, useCallback, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Moon, Sun, Share2, Check, TrendingUp, PiggyBank, BarChart2, Target } from "lucide-react";
import CurrencyToggle from "@/components/CurrencyToggle";
import SimpleCAGR from "@/components/modes/SimpleCAGR";
import SIPCalculator from "@/components/modes/SIPCalculator";
import MultiPhase from "@/components/modes/MultiPhase";
import GoalBased from "@/components/modes/GoalBased";
import type { Currency } from "@/lib/formatters";

type Mode = "simple" | "sip" | "multiphase" | "goal";

const MODES: { key: Mode; label: string; icon: React.ReactNode; description: string }[] = [
  { key: "simple", label: "Simple CAGR", icon: <TrendingUp size={16} />, description: "Compute future value or find CAGR %" },
  { key: "sip", label: "SIP Growth", icon: <PiggyBank size={16} />, description: "Monthly investments + lump sum" },
  { key: "multiphase", label: "Multi-Phase", icon: <BarChart2 size={16} />, description: "Different SIPs across time phases" },
  { key: "goal", label: "Goal Planner", icon: <Target size={16} />, description: "How much to invest to reach a target" },
];

function CalculatorInner() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [mode, setMode] = useState<Mode>((searchParams.get("mode") as Mode) || "simple");
  const [currency, setCurrency] = useState<Currency>((searchParams.get("currency") as Currency) || "INR");
  const [dark, setDark] = useState(true);
  const [copied, setCopied] = useState(false);

  // Apply dark class on mount + when toggled
  useEffect(() => {
    const el = document.documentElement;
    if (dark) el.classList.add("dark");
    else el.classList.remove("dark");
  }, [dark]);

  // Set dark class on initial load
  useEffect(() => {
    document.documentElement.classList.add("dark");
  }, []);

  // Sync mode + currency to URL
  useEffect(() => {
    const params = new URLSearchParams();
    params.set("mode", mode);
    params.set("currency", currency);
    router.replace(`?${params.toString()}`, { scroll: false });
  }, [mode, currency, router]);

  const handleShare = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback: do nothing
    }
  }, []);

  const ModeComponent = {
    simple: SimpleCAGR,
    sip: SIPCalculator,
    multiphase: MultiPhase,
    goal: GoalBased,
  }[mode];

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header
        className="sticky top-0 z-50 flex items-center justify-between px-4 md:px-8 py-4"
        style={{
          background: dark ? "rgba(12,13,20,0.85)" : "rgba(246,247,251,0.85)",
          backdropFilter: "blur(12px)",
          borderBottom: "1px solid var(--border)",
        }}
      >
        <div className="flex items-center gap-3">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center"
            style={{ background: "var(--accent)", boxShadow: "0 4px 12px rgba(99,102,241,0.4)" }}
          >
            <TrendingUp size={18} color="white" />
          </div>
          <div>
            <h1 className="text-sm font-black tracking-tight" style={{ color: "var(--text-1)" }}>
              CAGR Calculator
            </h1>
            <p className="text-xs hidden sm:block" style={{ color: "var(--text-3)" }}>
              Professional investment calculator
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <CurrencyToggle value={currency} onChange={setCurrency} />

          <button
            onClick={handleShare}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all"
            style={{ background: "var(--bg-input)", border: "1px solid var(--border)", color: copied ? "var(--green)" : "var(--text-2)" }}
          >
            {copied ? <Check size={14} /> : <Share2 size={14} />}
            <span className="hidden sm:inline">{copied ? "Copied!" : "Share"}</span>
          </button>

          <button
            onClick={() => setDark(!dark)}
            className="w-9 h-9 rounded-xl flex items-center justify-center transition-all"
            style={{ background: "var(--bg-input)", border: "1px solid var(--border)", color: "var(--text-2)" }}
          >
            {dark ? <Sun size={16} /> : <Moon size={16} />}
          </button>
        </div>
      </header>

      {/* Hero */}
      <div
        className="px-4 md:px-8 pt-10 pb-6 text-center"
        style={{
          background: dark
            ? "linear-gradient(135deg, #0c0d14 0%, #13141f 50%, #0c0d14 100%)"
            : "linear-gradient(135deg, #f6f7fb 0%, #eef0f6 50%, #f6f7fb 100%)",
        }}
      >
        <p
          className="text-4xl md:text-5xl font-black tracking-tight mb-3"
          style={{
            background: "linear-gradient(135deg, var(--accent) 0%, #ec4899 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
          }}
        >
          Investment Calculator
        </p>
        <p className="text-sm md:text-base max-w-xl mx-auto" style={{ color: "var(--text-3)" }}>
          Plan your financial future with precision — CAGR, SIP, multi-phase investments, and goal-based planning.
        </p>
      </div>

      {/* Mode tabs */}
      <div className="px-4 md:px-8 pb-6">
        <div
          className="overflow-x-auto pb-1"
        >
          <div className="flex gap-2 min-w-max mx-auto w-fit">
            {MODES.map((m) => (
              <button
                key={m.key}
                onClick={() => setMode(m.key)}
                className="flex items-center gap-2 px-4 py-3 rounded-2xl text-sm font-semibold transition-all whitespace-nowrap"
                style={
                  mode === m.key
                    ? {
                        background: "var(--accent)",
                        color: "#fff",
                        boxShadow: "0 4px 16px rgba(99,102,241,0.35)",
                      }
                    : {
                        background: "var(--bg-card)",
                        border: "1px solid var(--border)",
                        color: "var(--text-2)",
                      }
                }
              >
                {m.icon}
                {m.label}
              </button>
            ))}
          </div>
        </div>

        {/* Mode description */}
        <p className="text-center text-xs mt-3" style={{ color: "var(--text-3)" }}>
          {MODES.find((m) => m.key === mode)?.description}
        </p>
      </div>

      {/* Main content */}
      <main className="flex-1 px-4 md:px-8 pb-12">
        <AnimatePresence mode="wait">
          <motion.div
            key={mode}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
          >
            <ModeComponent currency={currency} />
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="px-8 py-4 text-center text-xs" style={{ color: "var(--text-3)", borderTop: "1px solid var(--border)" }}>
        For educational purposes only. Not financial advice.
      </footer>
    </div>
  );
}

export default function Calculator() {
  return (
    <Suspense fallback={<div style={{ minHeight: "100vh", background: "var(--bg)" }} />}>
      <CalculatorInner />
    </Suspense>
  );
}

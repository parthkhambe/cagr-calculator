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

const MODES: { key: Mode; label: string; icon: React.ReactNode }[] = [
  { key: "simple", label: "Simple CAGR", icon: <TrendingUp size={14} /> },
  { key: "sip", label: "SIP Growth", icon: <PiggyBank size={14} /> },
  { key: "multiphase", label: "Multi-Phase", icon: <BarChart2 size={14} /> },
  { key: "goal", label: "Goal Planner", icon: <Target size={14} /> },
];

function CalculatorInner() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [mode, setMode] = useState<Mode>((searchParams.get("mode") as Mode) || "simple");
  const [currency, setCurrency] = useState<Currency>((searchParams.get("currency") as Currency) || "INR");
  const [dark, setDark] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const el = document.documentElement;
    if (dark) el.classList.add("dark");
    else el.classList.remove("dark");
  }, [dark]);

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
      // fallback
    }
  }, []);

  const ModeComponent = { simple: SimpleCAGR, sip: SIPCalculator, multiphase: MultiPhase, goal: GoalBased }[mode];

  return (
    <div className="min-h-screen flex flex-col">

      {/* ── Header ──────────────────────────────────────── */}
      <header
        className="sticky top-0 z-50 flex items-center justify-between px-5 md:px-8 h-14"
        style={{
          background: dark ? "rgba(10,26,18,0.92)" : "rgba(237,248,243,0.92)",
          backdropFilter: "blur(16px)",
          borderBottom: "1px solid var(--border)",
        }}
      >
        {/* Logo */}
        <div className="flex items-center gap-2.5">
          <div
            className="w-7 h-7 rounded-lg flex items-center justify-center"
            style={{ background: "var(--accent)" }}
          >
            <TrendingUp size={14} color="white" />
          </div>
          <span className="text-sm font-bold tracking-tight" style={{ color: "var(--text-1)" }}>
            CAGR Calculator
          </span>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-2">
          <CurrencyToggle value={currency} onChange={setCurrency} />

          <button
            onClick={handleShare}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all"
            style={{
              background: "var(--bg-input)",
              border: "1px solid var(--border)",
              color: copied ? "var(--mint)" : "var(--text-2)",
            }}
          >
            {copied ? <Check size={13} /> : <Share2 size={13} />}
            <span className="hidden sm:inline">{copied ? "Copied!" : "Share"}</span>
          </button>

          <button
            onClick={() => setDark(!dark)}
            className="w-8 h-8 rounded-xl flex items-center justify-center"
            style={{ background: "var(--bg-input)", border: "1px solid var(--border)", color: "var(--text-2)" }}
          >
            {dark ? <Sun size={14} /> : <Moon size={14} />}
          </button>
        </div>
      </header>

      {/* ── Body ─────────────────────────────────────────── */}
      <div className="flex-1 w-full max-w-7xl mx-auto px-4 md:px-8 pb-12">

        {/* Page heading */}
        <div className="pt-8 pb-5">
          <h1 className="text-2xl md:text-[28px] font-black tracking-tight leading-snug" style={{ color: "var(--text-1)" }}>
            Calculate your investment
          </h1>
          <p className="text-sm mt-1" style={{ color: "var(--text-3)" }}>
            CAGR, SIP, multi-phase, and goal-based planning.
          </p>
        </div>

        {/* ── Mode tabs ─────────────────────────────────── */}
        <div className="mb-7">
          <div
            className="inline-flex p-1 gap-1 rounded-2xl"
            style={{ background: "var(--bg-card)", border: "1px solid var(--border)", boxShadow: "var(--shadow)" }}
          >
            {MODES.map((m) => (
              <button
                key={m.key}
                onClick={() => setMode(m.key)}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap"
                style={
                  mode === m.key
                    ? { background: "var(--accent)", color: "#fff" }
                    : { color: "var(--text-3)" }
                }
              >
                {m.icon}
                {m.label}
              </button>
            ))}
          </div>
        </div>

        {/* ── Active mode ───────────────────────────────── */}
        <AnimatePresence mode="wait">
          <motion.div
            key={mode}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.16 }}
          >
            <ModeComponent currency={currency} />
          </motion.div>
        </AnimatePresence>
      </div>

      {/* ── Footer ───────────────────────────────────────── */}
      <footer
        className="px-8 py-3 text-center text-xs"
        style={{ color: "var(--text-3)", borderTop: "1px solid var(--border)" }}
      >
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

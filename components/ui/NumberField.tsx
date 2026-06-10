"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { formatCompact } from "@/lib/formatters";
import type { Currency } from "@/lib/formatters";

interface NumberFieldProps {
  label: string;
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
  step?: number;
  prefix?: string;
  suffix?: string;
  currency?: Currency;
  showCompact?: boolean;
  hint?: string;
  className?: string;
}

export default function NumberField({
  label,
  value,
  onChange,
  min = 0,
  max = 10_000_000,
  step = 1000,
  prefix,
  suffix,
  currency = "INR",
  showCompact = true,
  hint,
  className = "",
}: NumberFieldProps) {
  const [inputValue, setInputValue] = useState(String(value));
  const [focused, setFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!focused) setInputValue(String(value));
  }, [value, focused]);

  const pct = Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100));

  const handleSlider = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const v = Number(e.target.value);
      onChange(v);
      setInputValue(String(v));
    },
    [onChange]
  );

  const handleInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setInputValue(e.target.value);
      const parsed = parseFloat(e.target.value.replace(/,/g, ""));
      if (!isNaN(parsed)) {
        onChange(Math.min(max, Math.max(min, parsed)));
      }
    },
    [onChange, min, max]
  );

  const handleBlur = useCallback(() => {
    setFocused(false);
    const parsed = parseFloat(inputValue.replace(/,/g, ""));
    if (isNaN(parsed)) {
      setInputValue(String(value));
    } else {
      const clamped = Math.min(max, Math.max(min, parsed));
      onChange(clamped);
      setInputValue(String(clamped));
    }
  }, [inputValue, value, min, max, onChange]);

  return (
    <div className={`flex flex-col gap-2 ${className}`}>
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium" style={{ color: "var(--text-2)" }}>
          {label}
        </label>
        {showCompact && !focused && (
          <span className="text-xs font-semibold px-2 py-0.5 rounded-full"
            style={{ background: "var(--accent-light)", color: "var(--accent)" }}>
            {prefix}{formatCompact(value, currency)}{suffix && ` ${suffix}`}
          </span>
        )}
      </div>

      <div className="flex items-center gap-2">
        {prefix && (
          <span className="text-sm font-semibold shrink-0" style={{ color: "var(--text-2)" }}>
            {prefix}
          </span>
        )}
        <div
          className="relative flex-1 flex items-center rounded-lg px-3 py-2 text-sm font-medium transition-all"
          style={{
            background: "var(--bg-input)",
            border: `1.5px solid ${focused ? "var(--accent)" : "var(--border)"}`,
            boxShadow: focused ? "0 0 0 3px var(--accent-light)" : "none",
          }}
        >
          <input
            ref={inputRef}
            type="number"
            value={inputValue}
            onChange={handleInput}
            onFocus={() => setFocused(true)}
            onBlur={handleBlur}
            min={min}
            max={max}
            step={step}
            className="w-full bg-transparent outline-none font-mono"
            style={{ color: "var(--text-1)" }}
          />
          {suffix && (
            <span className="shrink-0 ml-1 text-xs" style={{ color: "var(--text-3)" }}>
              {suffix}
            </span>
          )}
        </div>
      </div>

      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={handleSlider}
        style={{ "--pct": `${pct}%` } as React.CSSProperties}
        className="w-full"
      />

      {hint && (
        <p className="text-xs" style={{ color: "var(--text-3)" }}>{hint}</p>
      )}
    </div>
  );
}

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

  /* Badge label: "₹50L" for currency, "12 %" or "10 yrs" for others */
  const badgeText = (() => {
    if (showCompact && prefix) {
      // formatCompact already includes the currency symbol — don't prepend prefix
      return formatCompact(value, currency);
    }
    if (suffix) return `${value} ${suffix}`;
    return String(value);
  })();

  return (
    <div className={`flex flex-col gap-2.5 ${className}`}>
      {/* Label row */}
      <div className="flex items-center justify-between gap-2">
        <label
          className="text-xs font-medium lowercase tracking-wide"
          style={{ color: "var(--text-3)" }}
        >
          {label}
        </label>

        {/* Editable badge */}
        <div
          className="flex items-center gap-1 px-3 py-1 rounded-xl cursor-text transition-all"
          style={{
            border: `1.5px solid ${focused ? "var(--accent)" : "var(--border)"}`,
            background: focused ? "var(--bg-input)" : "transparent",
            minWidth: 88,
          }}
          onClick={() => inputRef.current?.focus()}
        >
          {/* Hidden typed input — aligns right */}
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
            className="bg-transparent outline-none text-right font-mono text-sm font-semibold w-full"
            style={{
              color: "var(--text-1)",
              display: focused ? "block" : "none",
            }}
          />
          {/* Formatted display when not focused */}
          {!focused && (
            <span
              className="text-sm font-semibold font-mono w-full text-right"
              style={{ color: "var(--text-1)" }}
            >
              {badgeText}
            </span>
          )}
        </div>
      </div>

      {/* Slider */}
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
        <p className="text-xs" style={{ color: "var(--text-3)" }}>
          {hint}
        </p>
      )}
    </div>
  );
}

"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { formatCompact, type Currency } from "@/lib/formatters";
import type { YearlyRow } from "@/lib/calculations";

interface Props {
  data: YearlyRow[];
  currency: Currency;
}

export default function YearlyTable({ data, currency }: Props) {
  const [open, setOpen] = useState(false);
  const [showAll, setShowAll] = useState(false);

  const rows = showAll ? data : data.slice(0, 10);

  return (
    <div
      className="rounded-2xl overflow-hidden"
      style={{ border: "1px solid var(--border)", background: "var(--bg-card)" }}
    >
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-4 py-3 text-sm font-semibold transition-colors"
        style={{ color: "var(--text-2)", background: "var(--bg-card-2)" }}
      >
        <span>Year-by-Year Breakdown</span>
        <span className="flex items-center gap-1" style={{ color: "var(--accent)" }}>
          {open ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          {open ? "Collapse" : "Expand"}
        </span>
      </button>

      {open && (
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr style={{ background: "var(--bg-card-2)" }}>
                {["Year", "Opening", "Contributed", "Interest", "Closing", "Total Gains"].map((h) => (
                  <th
                    key={h}
                    className="px-3 py-2.5 text-left font-semibold"
                    style={{ color: "var(--text-3)", borderBottom: "1px solid var(--border)" }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, i) => (
                <tr
                  key={row.year}
                  style={{
                    background: i % 2 === 0 ? "var(--bg-card)" : "var(--bg-card-2)",
                    borderBottom: "1px solid var(--border)",
                  }}
                >
                  <td className="px-3 py-2 font-mono font-semibold" style={{ color: "var(--accent)" }}>
                    {row.year}
                  </td>
                  <td className="px-3 py-2 font-mono" style={{ color: "var(--text-2)" }}>
                    {formatCompact(row.openingBalance, currency)}
                  </td>
                  <td className="px-3 py-2 font-mono" style={{ color: "var(--blue)" }}>
                    {formatCompact(row.contributions, currency)}
                  </td>
                  <td className="px-3 py-2 font-mono" style={{ color: "var(--green)" }}>
                    +{formatCompact(Math.max(0, row.interest), currency)}
                  </td>
                  <td className="px-3 py-2 font-mono font-semibold" style={{ color: "var(--text-1)" }}>
                    {formatCompact(row.closingBalance, currency)}
                  </td>
                  <td className="px-3 py-2 font-mono" style={{ color: row.totalGains >= 0 ? "var(--green)" : "var(--orange)" }}>
                    {row.totalGains >= 0 ? "+" : ""}{formatCompact(row.totalGains, currency)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {data.length > 10 && (
            <div className="px-4 py-2.5 text-center">
              <button
                onClick={() => setShowAll(!showAll)}
                className="text-xs font-semibold"
                style={{ color: "var(--accent)" }}
              >
                {showAll ? "Show less" : `Show all ${data.length} years`}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

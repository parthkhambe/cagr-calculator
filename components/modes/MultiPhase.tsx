"use client";

import { useState } from "react";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
  arrayMove,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Plus, Trash2 } from "lucide-react";
import { nanoid } from "./nanoid";
import NumberField from "@/components/ui/NumberField";
import SummaryCards from "@/components/SummaryCards";
import GrowthChart from "@/components/charts/GrowthChart";
import BreakdownDonut from "@/components/charts/BreakdownDonut";
import YearlyTable from "@/components/charts/YearlyTable";
import { multiPhaseResult, buildChartData, type Phase } from "@/lib/calculations";
import type { Currency } from "@/lib/formatters";

const currencySymbol = (c: Currency) => c === "INR" ? "₹" : c === "USD" ? "$" : "€";

function PhaseCard({
  phase,
  index,
  currency,
  globalCAGR,
  onChange,
  onDelete,
  canDelete,
}: {
  phase: Phase;
  index: number;
  currency: Currency;
  globalCAGR: number;
  onChange: (p: Phase) => void;
  onDelete: () => void;
  canDelete: boolean;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: phase.id });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.6 : 1,
    zIndex: isDragging ? 10 : undefined,
  };

  const [showOverrideCAGR, setShowOverrideCAGR] = useState(phase.cagr > 0);
  const sym = currencySymbol(currency);

  const phaseColors = ["var(--accent)", "var(--green)", "var(--orange)", "var(--purple)", "var(--blue)"];
  const color = phaseColors[index % phaseColors.length];

  return (
    <div
      ref={setNodeRef}
      style={{
        ...style,
        background: "var(--bg-card)",
        border: `1px solid var(--border)`,
        borderLeft: `3px solid ${color}`,
        borderRadius: 16,
        boxShadow: "var(--shadow)",
      }}
      className="p-4 flex flex-col gap-4"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button
            {...attributes}
            {...listeners}
            className="p-1 rounded cursor-grab active:cursor-grabbing"
            style={{ color: "var(--text-3)" }}
          >
            <GripVertical size={16} />
          </button>
          <div
            className="w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold text-white"
            style={{ background: color }}
          >
            {index + 1}
          </div>
          <span className="text-sm font-semibold" style={{ color: "var(--text-1)" }}>
            Phase {index + 1}
          </span>
        </div>
        {canDelete && (
          <button
            onClick={onDelete}
            className="p-1.5 rounded-lg transition-colors"
            style={{ color: "var(--text-3)" }}
          >
            <Trash2 size={15} />
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <NumberField
          label="Duration"
          value={phase.years}
          onChange={(v) => onChange({ ...phase, years: Math.max(1, Math.min(30, v)) })}
          min={1}
          max={30}
          step={1}
          suffix="yrs"
          showCompact={false}
        />
        <NumberField
          label="Monthly SIP"
          value={phase.monthlySIP}
          onChange={(v) => onChange({ ...phase, monthlySIP: v })}
          min={0}
          max={1_000_000}
          step={1000}
          prefix={sym}
          currency={currency}
        />
      </div>

      <div>
        <button
          onClick={() => {
            setShowOverrideCAGR(!showOverrideCAGR);
            if (showOverrideCAGR) onChange({ ...phase, cagr: 0 });
          }}
          className="text-xs font-medium flex items-center gap-1 mb-2"
          style={{ color: showOverrideCAGR ? "var(--accent)" : "var(--text-3)" }}
        >
          <span>{showOverrideCAGR ? "▼" : "▶"}</span>
          {showOverrideCAGR ? "Phase CAGR override" : `Using global CAGR (${globalCAGR}%)`}
        </button>
        {showOverrideCAGR && (
          <NumberField
            label="CAGR for this phase"
            value={phase.cagr || globalCAGR}
            onChange={(v) => onChange({ ...phase, cagr: v })}
            min={1}
            max={100}
            step={0.5}
            suffix="%"
            showCompact={false}
          />
        )}
      </div>
    </div>
  );
}

interface Props { currency: Currency; }

export default function MultiPhase({ currency }: Props) {
  const [initialCorpus, setInitialCorpus] = useState(100000);
  const [globalCAGR, setGlobalCAGR] = useState(12);
  const [phases, setPhases] = useState<Phase[]>([
    { id: nanoid(), label: "Phase 1", years: 3, monthlySIP: 10000, cagr: 0 },
    { id: nanoid(), label: "Phase 2", years: 5, monthlySIP: 20000, cagr: 0 },
  ]);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = phases.findIndex((p) => p.id === active.id);
      const newIndex = phases.findIndex((p) => p.id === over.id);
      setPhases(arrayMove(phases, oldIndex, newIndex));
    }
  };

  const addPhase = () => {
    if (phases.length >= 10) return;
    setPhases([...phases, { id: nanoid(), label: `Phase ${phases.length + 1}`, years: 3, monthlySIP: 10000, cagr: 0 }]);
  };

  const updatePhase = (id: string, phase: Phase) => setPhases(phases.map((p) => (p.id === id ? phase : p)));
  const deletePhase = (id: string) => setPhases(phases.filter((p) => p.id !== id));

  const sym = currencySymbol(currency);
  const result = multiPhaseResult(initialCorpus, globalCAGR, phases);
  const chartData = buildChartData(result.yearlyData);
  const totalYears = phases.reduce((s, p) => s + p.years, 0);

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Left: config */}
        <div className="lg:col-span-2 flex flex-col gap-4">
          {/* Global settings */}
          <div
            className="rounded-2xl p-5 flex flex-col gap-4"
            style={{ background: "var(--bg-card)", border: "1px solid var(--border)", boxShadow: "var(--shadow)" }}
          >
            <div>
              <p className="text-sm font-semibold" style={{ color: "var(--text-1)" }}>Global Settings</p>
              <p className="text-xs mt-0.5" style={{ color: "var(--text-3)" }}>Apply to all phases unless overridden</p>
            </div>
            <NumberField
              label="Starting Corpus"
              value={initialCorpus}
              onChange={setInitialCorpus}
              min={0}
              max={100_000_000}
              step={10000}
              prefix={sym}
              currency={currency}
            />
            <NumberField
              label="Default CAGR"
              value={globalCAGR}
              onChange={(v) => setGlobalCAGR(Math.min(100, v))}
              min={1}
              max={100}
              step={0.5}
              suffix="%"
              showCompact={false}
            />
          </div>

          {/* Phases */}
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={phases.map((p) => p.id)} strategy={verticalListSortingStrategy}>
              <div className="flex flex-col gap-3">
                {phases.map((phase, i) => (
                  <PhaseCard
                    key={phase.id}
                    phase={phase}
                    index={i}
                    currency={currency}
                    globalCAGR={globalCAGR}
                    onChange={(p) => updatePhase(phase.id, p)}
                    onDelete={() => deletePhase(phase.id)}
                    canDelete={phases.length > 1}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>

          {phases.length < 10 && (
            <button
              onClick={addPhase}
              className="flex items-center justify-center gap-2 py-3 rounded-2xl text-sm font-semibold transition-all"
              style={{
                background: "var(--accent-light)",
                border: "1.5px dashed var(--accent)",
                color: "var(--accent)",
              }}
            >
              <Plus size={16} />
              Add Phase
            </button>
          )}

          <div
            className="rounded-xl px-4 py-3 text-xs flex justify-between"
            style={{ background: "var(--bg-card-2)", color: "var(--text-3)" }}
          >
            <span>{phases.length} phase{phases.length > 1 ? "s" : ""}</span>
            <span>Total duration: {totalYears} years</span>
          </div>

          <SummaryCards
            finalValue={result.finalValue}
            totalInvested={result.totalInvested}
            totalGains={result.totalGains}
            returnsPercent={result.returnsPercent}
            currency={currency}
          />
        </div>

        {/* Right: charts */}
        <div className="lg:col-span-3 flex flex-col gap-4">
          <div
            className="rounded-2xl p-5"
            style={{ background: "var(--bg-card)", border: "1px solid var(--border)", boxShadow: "var(--shadow)" }}
          >
            <p className="text-sm font-semibold mb-4" style={{ color: "var(--text-2)" }}>
              Multi-Phase Growth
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

export interface YearlyRow {
  year: number;
  openingBalance: number;
  contributions: number;
  interest: number;
  closingBalance: number;
  totalInvested: number;
  totalGains: number;
}

export interface CalcResult {
  finalValue: number;
  totalInvested: number;
  totalGains: number;
  returnsPercent: number;
  yearlyData: YearlyRow[];
}

// ─── Mode 1: Simple CAGR ────────────────────────────────────────────────────

export function calcFutureValue(pv: number, cagr: number, years: number): number {
  if (years <= 0) return pv;
  return pv * Math.pow(1 + cagr / 100, years);
}

export function calcCAGR(pv: number, fv: number, years: number): number {
  if (pv <= 0 || fv <= 0 || years <= 0) return 0;
  return (Math.pow(fv / pv, 1 / years) - 1) * 100;
}

export function simpleCAGRResult(pv: number, cagr: number, years: number): CalcResult {
  const finalValue = calcFutureValue(pv, cagr, years);
  const totalInvested = pv;
  const totalGains = finalValue - pv;
  const returnsPercent = pv > 0 ? (totalGains / pv) * 100 : 0;

  const yearlyData: YearlyRow[] = [];
  let prev = pv;
  for (let y = 1; y <= Math.min(years, 50); y++) {
    const closing = calcFutureValue(pv, cagr, y);
    yearlyData.push({
      year: y,
      openingBalance: prev,
      contributions: 0,
      interest: closing - prev,
      closingBalance: closing,
      totalInvested: pv,
      totalGains: closing - pv,
    });
    prev = closing;
  }

  return { finalValue, totalInvested, totalGains, returnsPercent, yearlyData };
}

// ─── Mode 2: SIP / Monthly contributions ───────────────────────────────────

function sipFV(sip: number, monthlyRate: number, months: number): number {
  if (monthlyRate === 0) return sip * months;
  return sip * ((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate) * (1 + monthlyRate);
}

export function sipResult(
  initialCorpus: number,
  monthlySIP: number,
  cagr: number,
  years: number
): CalcResult {
  const r = cagr / 100 / 12;
  const months = years * 12;

  const corpusFV = calcFutureValue(initialCorpus, cagr, years);
  const sip_fv = sipFV(monthlySIP, r, months);
  const finalValue = corpusFV + sip_fv;
  const totalInvested = initialCorpus + monthlySIP * months;
  const totalGains = finalValue - totalInvested;
  const returnsPercent = totalInvested > 0 ? (totalGains / totalInvested) * 100 : 0;

  const yearlyData: YearlyRow[] = [];
  let prevTotal = initialCorpus;
  let prevInvested = initialCorpus;

  for (let y = 1; y <= Math.min(years, 50); y++) {
    const m = y * 12;
    const corpusAtY = calcFutureValue(initialCorpus, cagr, y);
    const sipAtY = sipFV(monthlySIP, r, m);
    const closing = corpusAtY + sipAtY;
    const invested = initialCorpus + monthlySIP * m;
    yearlyData.push({
      year: y,
      openingBalance: prevTotal,
      contributions: monthlySIP * 12,
      interest: closing - prevTotal - monthlySIP * 12,
      closingBalance: closing,
      totalInvested: invested,
      totalGains: closing - invested,
    });
    prevTotal = closing;
    prevInvested = invested;
  }

  return { finalValue, totalInvested, totalGains, returnsPercent, yearlyData };
}

// ─── Mode 3: Multi-phase ────────────────────────────────────────────────────

export interface Phase {
  id: string;
  label: string;
  years: number;
  monthlySIP: number;
  cagr: number; // 0 = use global
}

export function multiPhaseResult(
  initialCorpus: number,
  globalCAGR: number,
  phases: Phase[]
): CalcResult {
  let corpus = initialCorpus;
  let totalInvested = initialCorpus;
  const yearlyData: YearlyRow[] = [];
  let yearOffset = 0;

  for (const phase of phases) {
    if (phase.years <= 0) continue;
    const rate = phase.cagr > 0 ? phase.cagr : globalCAGR;
    const r = rate / 100 / 12;
    const sip = phase.monthlySIP;
    const phaseStartCorpus = corpus;
    const phaseStartInvested = totalInvested;

    for (let y = 1; y <= Math.min(phase.years, 50); y++) {
      const m = y * 12;
      const corpusAtY = calcFutureValue(phaseStartCorpus, rate, y);
      const sipAtY = sipFV(sip, r, m);
      const closing = corpusAtY + sipAtY;
      const invested = phaseStartInvested + sip * m;

      const prevClosing = y === 1
        ? phaseStartCorpus
        : (() => {
            const pm = (y - 1) * 12;
            return calcFutureValue(phaseStartCorpus, rate, y - 1) + sipFV(sip, r, pm);
          })();

      yearlyData.push({
        year: yearOffset + y,
        openingBalance: prevClosing,
        contributions: sip * 12,
        interest: closing - prevClosing - sip * 12,
        closingBalance: closing,
        totalInvested: invested,
        totalGains: closing - invested,
      });
    }

    const phaseMths = phase.years * 12;
    const corpusEnd = calcFutureValue(phaseStartCorpus, rate, phase.years);
    const sipEnd = sipFV(sip, r, phaseMths);

    totalInvested += sip * phaseMths;
    corpus = corpusEnd + sipEnd;
    yearOffset += phase.years;
  }

  const finalValue = corpus;
  const totalGains = finalValue - totalInvested;
  const returnsPercent = totalInvested > 0 ? (totalGains / totalInvested) * 100 : 0;

  return { finalValue, totalInvested, totalGains, returnsPercent, yearlyData };
}

// ─── Mode 4: Goal-based ─────────────────────────────────────────────────────

export interface GoalResult {
  requiredLumpSum: number;
  requiredMonthlySIP: number;
  corpusFV: number; // future value of existing corpus
  shortfall: number; // target - corpusFV (what SIP needs to cover)
}

export function goalResult(
  target: number,
  cagr: number,
  years: number,
  existingCorpus: number
): GoalResult {
  const corpusFV = calcFutureValue(existingCorpus, cagr, years);
  const shortfall = Math.max(0, target - corpusFV);

  const requiredLumpSum = cagr > 0
    ? target / Math.pow(1 + cagr / 100, years)
    : target;

  const r = cagr / 100 / 12;
  const months = years * 12;
  let requiredMonthlySIP = 0;
  if (shortfall > 0) {
    if (r === 0) {
      requiredMonthlySIP = shortfall / months;
    } else {
      requiredMonthlySIP = shortfall / (((Math.pow(1 + r, months) - 1) / r) * (1 + r));
    }
  }

  return { requiredLumpSum, requiredMonthlySIP, corpusFV, shortfall };
}

// ─── Helpers ────────────────────────────────────────────────────────────────

export function buildChartData(yearlyData: YearlyRow[]) {
  return yearlyData.map((row) => ({
    year: row.year,
    invested: Math.round(row.totalInvested),
    gains: Math.max(0, Math.round(row.totalGains)),
    total: Math.round(row.closingBalance),
  }));
}

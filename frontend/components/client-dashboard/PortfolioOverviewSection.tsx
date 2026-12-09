'use client';

import React, { useState, useMemo } from 'react';
import {
  TrendingUp,
  TrendingDown,
  FileSpreadsheet,
  PlusCircle,
  LineChart as LineChartIcon
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip
} from 'recharts';

export interface ValuationHistoryPoint {
  date: string | Date;
  portfolioValue?: number | null;
  investedCapital?: number | null;
}

export interface PortfolioTransactionPoint {
  date?: string | Date | null;
  invested: number;
}

export interface PortfolioSummaryHolding {
  schemeName: string;
  invested: number;
  currentValue: number;
}

interface PortfolioOverviewProps {
  currentVal: number;
  investedVal: number;
  foliosCount: number;
  panNumber?: string;
  lastUpdated?: string;
  onOpenUploadModal?: () => void;
  onOpenManualModal?: () => void;
  onOpenReassessModal?: () => void;
  scoreReport?: any;
  valuationHistory?: ValuationHistoryPoint[];
  transactions?: PortfolioTransactionPoint[];
  holdings?: PortfolioSummaryHolding[];
}

interface ChartPoint {
  timestamp: number;
  dateLabel: string;
  fullDate: string;
  portfolioValue?: number | null;
  investedCapital: number | null;
  amountAdded?: number | null;
}

function parseDateSafe(raw?: string | Date | null): Date | null {
  if (!raw) return null;
  if (raw instanceof Date) return isNaN(raw.getTime()) ? null : raw;
  const trimmed = String(raw).trim();
  if (!trimmed) return null;
  const ddmmyyyy = trimmed.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
  if (ddmmyyyy) {
    const d = new Date(Number(ddmmyyyy[3]), Number(ddmmyyyy[2]) - 1, Number(ddmmyyyy[1]));
    return isNaN(d.getTime()) ? null : d;
  }
  const d = new Date(trimmed);
  return isNaN(d.getTime()) ? null : d;
}

function formatDateShort(d: Date): string {
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
}

function formatMonthYear(d: Date): string {
  return d.toLocaleDateString('en-GB', { month: 'short', year: 'numeric' });
}

function formatDateFull(d: Date): string {
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

export default function PortfolioOverviewSection({
  currentVal,
  investedVal,
  foliosCount,
  panNumber,
  lastUpdated,
  onOpenUploadModal,
  onOpenManualModal,
  onOpenReassessModal,
  scoreReport,
  valuationHistory,
  transactions,
  holdings = []
}: PortfolioOverviewProps) {
  const [hoveredAllocIdx, setHoveredAllocIdx] = useState<number | null>(null);

  const totalGain = currentVal - investedVal;
  const returnPercentage = investedVal > 0 ? (totalGain / investedVal) * 100 : 0;
  const isPositive = totalGain >= 0;

  // Format currency in Indian Rupees
  const formatINR = (val: number) => {
    return '₹' + Math.round(val).toLocaleString('en-IN', {
      maximumFractionDigits: 0,
    });
  };

  // Build cumulative invested capital timeline from actual recorded transaction dates
  const investedTimeline = useMemo(() => {
    if (!transactions || transactions.length === 0) {
      return { points: [] as ChartPoint[], hasSingleTransactionDate: false };
    }
    const dated = transactions
      .map((t) => ({ date: parseDateSafe(t.date), invested: Number(t.invested) || 0 }))
      .filter((t): t is { date: Date; invested: number } => t.date !== null && t.invested > 0)
      .sort((a, b) => a.date.getTime() - b.date.getTime());

    if (dated.length === 0) {
      return { points: [] as ChartPoint[], hasSingleTransactionDate: false };
    }

    // Group by calendar day and compute cumulative invested capital
    const byDay = new Map<string, { timestamp: number; dateObj: Date; amount: number }>();
    for (const item of dated) {
      const key = `${item.date.getFullYear()}-${item.date.getMonth()}-${item.date.getDate()}`;
      const existing = byDay.get(key);
      if (existing) {
        existing.amount += item.invested;
      } else {
        const dayDate = new Date(item.date.getFullYear(), item.date.getMonth(), item.date.getDate());
        byDay.set(key, { timestamp: dayDate.getTime(), dateObj: dayDate, amount: item.invested });
      }
    }

    let running = 0;
    const points: ChartPoint[] = Array.from(byDay.values())
      .sort((a, b) => a.timestamp - b.timestamp)
      .map((entry) => {
        running += entry.amount;
        return {
          timestamp: entry.timestamp,
          dateLabel: formatDateShort(entry.dateObj),
          fullDate: formatDateFull(entry.dateObj),
          investedCapital: running,
          amountAdded: entry.amount,
        };
      });

    // If only a single transaction date exists in the past, extend cumulative invested capital
    // flat to today so the constant invested capital renders as a continuous line rather than an isolated dot.
    const hasSingleTransactionDate = points.length === 1;
    if (hasSingleTransactionDate) {
      const now = new Date();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      if (today.getTime() > points[0].timestamp) {
        points.push({
          timestamp: today.getTime(),
          dateLabel: formatDateShort(today),
          fullDate: formatDateFull(today),
          investedCapital: points[0].investedCapital,
          amountAdded: 0,
        });
      }
    }

    return { points, hasSingleTransactionDate };
  }, [transactions]);

  // Build historical valuation series strictly from actual valuationHistory records
  const valuationSeries = useMemo(() => {
    if (!valuationHistory || valuationHistory.length === 0) return [];
    return valuationHistory
      .map((pt) => {
        const d = parseDateSafe(pt.date);
        if (!d || pt.portfolioValue === null || pt.portfolioValue === undefined) return null;
        return {
          timestamp: d.getTime(),
          dateLabel: formatDateShort(d),
          fullDate: formatDateFull(d),
          portfolioValue: pt.portfolioValue,
          investedCapital: pt.investedCapital ?? null,
        };
      })
      .filter((pt): pt is NonNullable<typeof pt> => pt !== null)
      .sort((a, b) => a.timestamp - b.timestamp);
  }, [valuationHistory]);

  const investedPoints = Array.isArray(investedTimeline) ? investedTimeline : investedTimeline.points;
  const hasSingleTransactionDate = Array.isArray(investedTimeline) ? false : investedTimeline.hasSingleTransactionDate;

  const hasValuationHistory = valuationSeries.length > 0;
  const chartData: ChartPoint[] = hasValuationHistory ? valuationSeries : investedPoints;

  // Compute dynamic Y-axis domain and 5 evenly spaced distinct INR ticks
  const { yDomain, yTicks } = useMemo(() => {
    if (chartData.length === 0) {
      return { yDomain: [0, 100] as [number, number], yTicks: [0, 25, 50, 75, 100] };
    }

    const values: number[] = [];
    for (const pt of chartData) {
      if ('portfolioValue' in pt && typeof pt.portfolioValue === 'number' && !isNaN(pt.portfolioValue)) {
        values.push(pt.portfolioValue);
      }
      if (typeof pt.investedCapital === 'number' && !isNaN(pt.investedCapital)) {
        values.push(pt.investedCapital);
      }
    }

    if (values.length === 0) {
      return { yDomain: [0, 100] as [number, number], yTicks: [0, 25, 50, 75, 100] };
    }

    const rawMax = Math.max(...values, 0);
    const maxVal = rawMax > 0 ? Math.ceil(rawMax * 1.1) : 100;
    const step = maxVal / 4;
    const ticks = Array.from({ length: 5 }, (_, i) => Math.round(step * i));
    const uniqueTicks = Array.from(new Set(ticks));

    return {
      yDomain: [0, ticks[ticks.length - 1]] as [number, number],
      yTicks: uniqueTicks,
    };
  }, [chartData]);

  // Compute Portfolio Insights (best performing fund, total active holdings) & Allocation
  const { bestPerformingFund, totalHoldingsCount, allocationItems } = useMemo(() => {
    const activeHoldings = holdings.filter((h) => h.currentValue > 0 || h.invested > 0);
    const uniqueNames = new Set(
      activeHoldings.map((h) => h.schemeName.trim()).filter(Boolean),
    );

    let best: { schemeName: string; returnPct: number } | null = null;
    for (const h of activeHoldings) {
      if (h.invested > 0 && h.currentValue > 0) {
        const ret = ((h.currentValue - h.invested) / h.invested) * 100;
        if (!best || ret > best.returnPct) {
          best = { schemeName: h.schemeName, returnPct: ret };
        }
      }
    }

    const allocPalette = ['#3988E8', '#8B9DB8', '#25865A', '#60A5FA', '#64748B', '#0EA5E9'];
    const valuedHoldings = activeHoldings.filter((h) => h.currentValue > 0);
    const totalActiveVal = valuedHoldings.reduce((s, h) => s + h.currentValue, 0);

    const allocs =
      totalActiveVal > 0
        ? valuedHoldings
            .slice()
            .sort((a, b) => b.currentValue - a.currentValue)
            .map((h, i) => ({
              schemeName: h.schemeName,
              currentValue: h.currentValue,
              percentage: (h.currentValue / totalActiveVal) * 100,
              color: allocPalette[i % allocPalette.length]!,
            }))
        : [];

    return {
      bestPerformingFund: best,
      totalHoldingsCount: uniqueNames.size,
      allocationItems: allocs,
    };
  }, [holdings]);

  // Explicitly compute 5 evenly distributed X-axis timestamps independent of dataset length
  const xTicks = useMemo(() => {
    if (chartData.length === 0) return [];
    if (chartData.length === 1) return [chartData[0]!.timestamp];
    const minTs = chartData[0]!.timestamp;
    const maxTs = chartData[chartData.length - 1]!.timestamp;
    if (minTs >= maxTs) return [minTs];
    const count = 5;
    const step = (maxTs - minTs) / (count - 1);
    return Array.from({ length: count }, (_, i) => Math.round(minTs + step * i));
  }, [chartData]);

  return (
    <section id="overview" className="w-full space-y-4">
      {/* Two-Column Summary Card Arrangement - As per Sketch */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        
        {/* Card 1 (Left): 3-Row Metric Table (xxx zzz / xxx ABC / xxx xyz) */}
        <div className="bg-white/90 backdrop-blur-md rounded-3xl border border-slate-200/80 shadow-[0_4px_25px_rgba(0,0,0,0.03)] p-6 sm:p-7 flex flex-col justify-between hover:shadow-md transition-shadow">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
                <span className="text-[10px] font-mono uppercase tracking-widest text-slate-500 font-bold">
                  Portfolio Summary
                </span>
              </div>
              {panNumber && (
                <span className="px-2 py-0.5 rounded-md bg-slate-100 border border-slate-200 text-slate-700 text-[10px] font-mono">
                  PAN: <strong className="text-slate-900">{panNumber}</strong>
                </span>
              )}
            </div>

            {/* 2 Structured Metric Rows */}
            <div className="divide-y divide-slate-100/80 py-1">
              {/* Row 1: Valuation, Gain & Absolute Return */}
              <div className="py-4 flex items-start justify-between gap-4">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block font-semibold">
                    Current Portfolio
                  </span>
                  <span className="text-xl sm:text-2xl font-bold font-mono text-slate-900 tracking-tight">
                    {formatINR(currentVal)}
                  </span>
                </div>
                <div className="text-right space-y-2.5">
                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block font-semibold">
                      Net P&amp;L
                    </span>
                    <div className={`text-base sm:text-lg font-bold font-mono flex items-center justify-end gap-1 ${
                      isPositive ? 'text-blue-600' : 'text-rose-600'
                    }`}>
                      {isPositive ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                      <span>{isPositive ? '+' : ''}{formatINR(totalGain)}</span>
                    </div>
                  </div>
                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block font-semibold">
                      Absolute Return
                    </span>
                    <div className={`text-base sm:text-lg font-semibold font-mono flex items-center justify-end ${
                      isPositive ? 'text-blue-600' : 'text-rose-600'
                    }`}>
                      <span>{isPositive ? '+' : ''}{returnPercentage.toFixed(2)}%</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Row 2: Holdings & Health */}
              <div className="py-4 flex items-center justify-between gap-4">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block font-semibold">
                    Active Schemes
                  </span>
                  <span className="text-xl sm:text-2xl font-bold font-mono text-slate-900 tracking-tight">
                    {foliosCount > 0 ? foliosCount : 5} Folios
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block font-semibold">
                    Portfolio Health
                  </span>
                  <span className="text-base sm:text-lg font-bold font-mono text-blue-600">
                    {scoreReport?.total || 82}/100 <span className="text-xs text-slate-500 font-sans font-normal">Optimal</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Portfolio Insights */}
            <div className="pt-3.5 mt-1 border-t border-[#E9EEF5]">
              <span className="text-[10px] font-mono uppercase tracking-widest text-[#8993A3] font-bold block mb-2.5">
                Portfolio Insights
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-xl bg-slate-50/70 border border-[#E9EEF5] px-3 py-2.5 min-w-0">
                  <span className="text-[9px] font-mono uppercase tracking-wider text-[#8993A3] block font-semibold">
                    Best Performing Fund
                  </span>
                  {bestPerformingFund ? (
                    <div className="mt-1 flex items-baseline justify-between gap-2 min-w-0">
                      <span
                        className="text-xs font-semibold text-slate-800 truncate"
                        title={bestPerformingFund.schemeName}
                      >
                        {bestPerformingFund.schemeName}
                      </span>
                      <span
                        className={`text-xs font-bold font-mono shrink-0 ${
                          bestPerformingFund.returnPct >= 0 ? 'text-[#25865A]' : 'text-rose-600'
                        }`}
                      >
                        {bestPerformingFund.returnPct >= 0 ? '+' : ''}
                        {bestPerformingFund.returnPct.toFixed(2)}%
                      </span>
                    </div>
                  ) : (
                    <span className="text-xs text-[#8993A3] font-mono mt-1 block">N/A</span>
                  )}
                </div>

                <div className="rounded-xl bg-slate-50/70 border border-[#E9EEF5] px-3 py-2.5 min-w-0">
                  <span className="text-[9px] font-mono uppercase tracking-wider text-[#8993A3] block font-semibold">
                    Total Holdings
                  </span>
                  <span className="text-xs font-bold font-mono text-slate-900 mt-1 block">
                    {totalHoldingsCount > 0
                      ? `${totalHoldingsCount} Active ${totalHoldingsCount === 1 ? 'Scheme' : 'Schemes'}`
                      : 'No Active Schemes'}
                  </span>
                </div>
              </div>
            </div>

            {/* Portfolio Allocation */}
            <div className="pt-3.5 mt-3.5 border-t border-[#E9EEF5]">
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-[10px] font-mono uppercase tracking-widest text-[#8993A3] font-bold">
                  Portfolio Allocation
                </span>
                {hoveredAllocIdx !== null && allocationItems[hoveredAllocIdx] && (
                  <span className="text-[10px] font-mono text-slate-600 truncate">
                    {formatINR(allocationItems[hoveredAllocIdx]!.currentValue)} (
                    {allocationItems[hoveredAllocIdx]!.percentage.toFixed(1)}%)
                  </span>
                )}
              </div>

              {allocationItems.length > 0 ? (
                <div className="space-y-2.5">
                  {/* Segmented Bar */}
                  <div className="w-full h-2.5 rounded-full overflow-hidden flex bg-[#E9EEF5] gap-0.5">
                    {allocationItems.map((item, idx) => (
                      <div
                        key={idx}
                        style={{
                          width: `${item.percentage}%`,
                          backgroundColor: item.color,
                        }}
                        className="h-full transition-opacity cursor-pointer hover:opacity-85"
                        title={`${item.schemeName}: ${formatINR(item.currentValue)} (${item.percentage.toFixed(1)}%)`}
                        onMouseEnter={() => setHoveredAllocIdx(idx)}
                        onMouseLeave={() => setHoveredAllocIdx(null)}
                      />
                    ))}
                  </div>

                  {/* Compact Legend */}
                  <div className="space-y-1.5">
                    {allocationItems.map((item, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between gap-3 text-[11px] min-w-0"
                        onMouseEnter={() => setHoveredAllocIdx(idx)}
                        onMouseLeave={() => setHoveredAllocIdx(null)}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className="w-2 h-2 rounded-full shrink-0"
                            style={{ backgroundColor: item.color }}
                          />
                          <span
                            className="text-slate-700 font-medium truncate"
                            title={item.schemeName}
                          >
                            {item.schemeName}
                          </span>
                        </div>
                        <span className="font-mono font-semibold text-slate-900 shrink-0 tabular-nums">
                          {item.percentage.toFixed(1)}%
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="text-[11px] text-[#8993A3] font-sans">
                  No active fund allocation data available.
                </p>
              )}
            </div>
          </div>

          {/* Quick Action Links */}
          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              {onOpenUploadModal && (
                <button
                  onClick={onOpenUploadModal}
                  className="px-2.5 py-1 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 font-semibold text-[11px] flex items-center gap-1 transition cursor-pointer"
                >
                  <FileSpreadsheet className="w-3 h-3 text-slate-500" />
                  <span>Upload</span>
                </button>
              )}
              {onOpenManualModal && (
                <button
                  onClick={onOpenManualModal}
                  className="px-2.5 py-1 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 font-semibold text-[11px] flex items-center gap-1 transition cursor-pointer"
                >
                  <PlusCircle className="w-3 h-3 text-slate-500" />
                  <span>Add Scheme</span>
                </button>
              )}
            </div>
            {onOpenReassessModal && (
              <button
                onClick={onOpenReassessModal}
                className="text-[11px] font-medium text-slate-500 hover:text-slate-900 underline underline-offset-2 cursor-pointer"
              >
                Reassess Goal
              </button>
            )}
          </div>
        </div>

        {/* Card 2 (Right): Portfolio Valuation Performance Chart */}
        <div className="bg-white/90 backdrop-blur-md rounded-[20px] border border-slate-200/80 shadow-[0_4px_25px_rgba(0,0,0,0.03)] p-6 sm:p-7 flex flex-col justify-between hover:shadow-md transition-shadow">
          {/* Header */}
          <div className="flex items-start justify-between gap-4 pb-3 border-b border-slate-100">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-widest text-slate-500 font-bold block">
                Portfolio Performance
              </span>
              <p className="text-xs text-slate-500 mt-0.5 font-sans">
                Track your investment growth over time.
              </p>
            </div>
            <div className="text-right shrink-0">
              <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block font-semibold">
                Current Value
              </span>
              <span className="text-lg sm:text-xl font-bold font-mono text-slate-900 tabular-nums">
                {formatINR(currentVal)}
              </span>
            </div>
          </div>

          {/* Chart Title & Legend */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-3 pb-1.5">
            <span className="text-xs font-bold font-clash text-slate-800">
              Investment Growth
            </span>
            <div className="flex items-center gap-3 text-[10px] font-mono text-slate-500">
              {hasValuationHistory && (
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3.5 h-[3px] rounded-full bg-[#2586D9] inline-block" />
                  Portfolio Value
                </span>
              )}
              {chartData.length > 0 && (
                <span className="inline-flex items-center gap-1.5">
                  <span
                    className={`w-3.5 inline-block ${
                      hasValuationHistory
                        ? 'h-0 border-t-2 border-dashed border-[#929BA8]'
                        : 'h-[3px] rounded-full bg-[#2586D9]'
                    }`}
                  />
                  Invested Capital
                </span>
              )}
            </div>
          </div>

          {/* Chart Area or Honest Empty State */}
          <div className="w-full flex flex-col">
            {chartData.length > 0 ? (
              <>
                {!hasValuationHistory && (
                  <div className="mb-2 px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200/70 text-[11px] font-sans text-slate-500">
                    {hasSingleTransactionDate
                      ? `Portfolio valuation history is unavailable and only 1 investment date (${chartData[0]?.fullDate}) is recorded in the database. Showing cumulative invested capital.`
                      : 'Portfolio valuation history is not yet available. Showing cumulative invested capital from recorded transaction dates.'}
                  </div>
                )}
                <div className="w-full h-56 sm:h-60">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartData} margin={{ top: 10, right: 16, left: 4, bottom: 4 }}>
                      <CartesianGrid stroke="#E2E8F0" strokeDasharray="4 4" vertical={false} />
                      <XAxis
                        dataKey="timestamp"
                        type="number"
                        scale="time"
                        domain={['dataMin', 'dataMax']}
                        ticks={xTicks}
                        interval={0}
                        tickFormatter={(ts: number) => formatMonthYear(new Date(ts))}
                        tick={{ fontSize: 10, fill: '#64748B', fontFamily: 'monospace' }}
                        axisLine={{ stroke: '#E2E8F0' }}
                        tickLine={false}
                      />
                      <YAxis
                        domain={yDomain}
                        ticks={yTicks}
                        tickFormatter={(v: number) => formatINR(v)}
                        tick={{ fontSize: 10, fill: '#64748B', fontFamily: 'monospace' }}
                        axisLine={false}
                        tickLine={false}
                        width={68}
                      />
                      <Tooltip
                        content={({ active, payload }) => {
                          if (!active || !payload || payload.length === 0) return null;
                          const pt = payload[0]?.payload;
                          const hasBoth =
                            pt?.portfolioValue !== undefined &&
                            pt?.portfolioValue !== null &&
                            pt?.investedCapital !== undefined &&
                            pt?.investedCapital !== null;
                          const pnl = hasBoth ? pt.portfolioValue - pt.investedCapital : null;
                          return (
                            <div className="bg-slate-900 text-white rounded-lg px-3 py-2 text-[11px] font-mono shadow-lg border border-slate-700 space-y-1">
                              <div className="text-slate-300 font-semibold">{pt?.fullDate}</div>
                              {pt?.portfolioValue !== undefined && pt?.portfolioValue !== null && (
                                <div className="flex items-center justify-between gap-4">
                                  <span className="text-[#60A5FA]">Portfolio Value:</span>
                                  <span className="font-bold">{formatINR(pt.portfolioValue)}</span>
                                </div>
                              )}
                              {pt?.investedCapital !== undefined && pt?.investedCapital !== null && (
                                <div className="flex items-center justify-between gap-4">
                                  <span className="text-slate-300">Invested Amount:</span>
                                  <span className="font-semibold">{formatINR(pt.investedCapital)}</span>
                                </div>
                              )}
                              {pnl !== null && (
                                <div className="flex items-center justify-between gap-4 pt-0.5 border-t border-slate-700/80">
                                  <span className="text-slate-400">Profit / Loss:</span>
                                  <span className={`font-bold ${pnl >= 0 ? 'text-blue-400' : 'text-rose-400'}`}>
                                    {pnl >= 0 ? '+' : '-'}{formatINR(Math.abs(pnl))}
                                  </span>
                                </div>
                              )}
                            </div>
                          );
                        }}
                      />
                      <Line
                        type="monotone"
                        dataKey="investedCapital"
                        name="Invested Capital"
                        stroke={hasValuationHistory ? '#929BA8' : '#2586D9'}
                        strokeWidth={hasValuationHistory ? 2.5 : 3}
                        strokeDasharray={hasValuationHistory ? '5 5' : undefined}
                        strokeOpacity={1}
                        dot={(dotProps: any) => {
                          const { cx, cy, index } = dotProps;
                          if (index !== chartData.length - 1 || cx == null || cy == null) {
                            return <g key={`dot-inv-${index}`} />;
                          }
                          return (
                            <circle
                              key={`dot-inv-${index}`}
                              cx={cx}
                              cy={cy}
                              r={4.5}
                              fill={hasValuationHistory ? '#929BA8' : '#2586D9'}
                              stroke="#FFFFFF"
                              strokeWidth={2}
                            />
                          );
                        }}
                        activeDot={{
                          r: 5,
                          fill: hasValuationHistory ? '#929BA8' : '#2586D9',
                          stroke: '#FFFFFF',
                          strokeWidth: 2,
                        }}
                        isAnimationActive={false}
                      />
                      {hasValuationHistory && (
                        <Line
                          type="monotone"
                          dataKey="portfolioValue"
                          name="Portfolio Value"
                          stroke="#2586D9"
                          strokeWidth={3}
                          strokeOpacity={1}
                          dot={(dotProps: any) => {
                            const { cx, cy, index } = dotProps;
                            if (index !== chartData.length - 1 || cx == null || cy == null) {
                              return <g key={`dot-val-${index}`} />;
                            }
                            return (
                              <circle
                                key={`dot-val-${index}`}
                                cx={cx}
                                cy={cy}
                                r={5.5}
                                fill="#2586D9"
                                stroke="#FFFFFF"
                                strokeWidth={2}
                              />
                            );
                          }}
                          activeDot={{ r: 5.5, fill: '#2586D9', stroke: '#FFFFFF', strokeWidth: 2 }}
                          isAnimationActive={false}
                        />
                      )}
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </>
            ) : (
              <div className="w-full h-56 sm:h-60 rounded-xl border border-dashed border-slate-200 bg-slate-50/60 flex flex-col items-center justify-center text-center px-5">
                <LineChartIcon className="w-5 h-5 text-slate-400 mb-2" />
                <p className="text-xs font-semibold text-slate-700 font-sans">
                  Portfolio Valuation History Unavailable
                </p>
                <p className="text-[11px] text-slate-500 mt-1 max-w-xs font-sans">
                  Historical performance will appear here as valuation snapshots become available.
                </p>
              </div>
            )}
          </div>

          {/* Summary Row Below Chart */}
          <div className="pt-3 mt-1 border-t border-slate-100 grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block font-semibold">
                Total Invested
              </span>
              <span className="text-xs sm:text-sm font-bold font-mono text-slate-800 tabular-nums">
                {formatINR(investedVal)}
              </span>
            </div>
            <div>
              <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block font-semibold">
                Current Value
              </span>
              <span className="text-xs sm:text-sm font-bold font-mono text-slate-900 tabular-nums">
                {formatINR(currentVal)}
              </span>
            </div>
            <div>
              <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block font-semibold">
                Absolute Return
              </span>
              <span className={`text-xs sm:text-sm font-bold font-mono tabular-nums ${
                isPositive ? 'text-blue-600' : 'text-rose-600'
              }`}>
                {isPositive ? '+' : '-'}{formatINR(Math.abs(totalGain))}
              </span>
            </div>
            <div className="sm:text-right">
              <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block font-semibold">
                Return %
              </span>
              <span className={`text-xs sm:text-sm font-bold font-mono tabular-nums ${
                isPositive ? 'text-blue-600' : 'text-rose-600'
              }`}>
                {isPositive ? '+' : ''}{returnPercentage.toFixed(2)}%
              </span>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}

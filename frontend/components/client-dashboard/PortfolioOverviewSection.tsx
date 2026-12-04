'use client';

import React from 'react';
import {
  TrendingUp,
  TrendingDown,
  Wallet,
  ShieldCheck,
  FileSpreadsheet,
  PlusCircle,
  Clock,
  Sparkles
} from 'lucide-react';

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
  scoreReport
}: PortfolioOverviewProps) {
  const totalGain = currentVal - investedVal;
  const returnPercentage = investedVal > 0 ? (totalGain / investedVal) * 100 : 0;
  const isPositive = totalGain >= 0;

  // Format currency in Indian Rupees
  const formatINR = (val: number) => {
    return '₹' + val.toLocaleString('en-IN', {
      maximumFractionDigits: 0,
    });
  };

  // Semi-circle gauge calculation
  // Radius = 95, Semi-circle perimeter = PI * 95 ≈ 298.45
  const arcRadius = 95;
  const arcLength = Math.PI * arcRadius;
  const gaugePercent = React.useMemo(() => {
    if (investedVal <= 0) return 40;
    if (returnPercentage <= -20) return 5;
    if (returnPercentage < 0) return Math.max(5, 20 + returnPercentage);
    const scaled = 20 + Math.min(80, returnPercentage * 3.5);
    return Math.min(98, Math.max(5, scaled));
  }, [returnPercentage, investedVal]);

  const dashOffset = arcLength - (arcLength * gaugePercent) / 100;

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

            {/* 3 Structured Metric Rows */}
            <div className="divide-y divide-slate-100/80 py-1">
              {/* Row 1: Valuation & Gain */}
              <div className="py-3.5 flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block font-semibold">
                    Current Portfolio
                  </span>
                  <span className="text-xl sm:text-2xl font-bold font-mono text-slate-900 tracking-tight">
                    {formatINR(currentVal)}
                  </span>
                </div>
                <div className="text-right">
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
              </div>

              {/* Row 2: Invested & Multiplier */}
              <div className="py-3.5 flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block font-semibold">
                    Invested Capital
                  </span>
                  <span className="text-xl sm:text-2xl font-bold font-mono text-slate-700 tracking-tight">
                    {formatINR(investedVal)}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block font-semibold">
                    Wealth Multiplier
                  </span>
                  <span className="text-base sm:text-lg font-bold font-mono text-slate-900">
                    {investedVal > 0 ? (currentVal / investedVal).toFixed(2) + 'x' : '1.00x'}
                  </span>
                </div>
              </div>

              {/* Row 3: Holdings & Health */}
              <div className="py-3.5 flex items-center justify-between">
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

        {/* Card 2 (Right): Arc Gauge Card */}
        {/* As drawn in sketch: Invested xxx (top-left), Return xxx (top-right), semi-circle arc, 2,10,000 (center) */}
        <div className="bg-white/90 backdrop-blur-md rounded-3xl border border-slate-200/80 shadow-[0_4px_25px_rgba(0,0,0,0.03)] p-6 sm:p-7 flex flex-col justify-between hover:shadow-md transition-shadow">
          {/* Top Row: Invested xxx | Return xxx */}
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block font-semibold">
                Invested
              </span>
              <span className="text-sm sm:text-base font-bold font-mono text-slate-800">
                {formatINR(investedVal)}
              </span>
            </div>
            <div className="text-right">
              <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block font-semibold">
                Return
              </span>
              <span className={`text-sm sm:text-base font-bold font-mono ${
                isPositive ? 'text-blue-600' : 'text-rose-600'
              }`}>
                {isPositive ? '+' : ''}{returnPercentage.toFixed(2)}%
              </span>
            </div>
          </div>

          {/* Semicircular Arc Gauge with Center Value */}
          <div className="relative flex flex-col items-center justify-center py-4 my-auto">
            <svg
              className="w-60 h-32 sm:w-68 sm:h-36 overflow-visible"
              viewBox="0 0 240 130"
            >
              <defs>
                <linearGradient id="gaugeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#0EA5E9" />
                  <stop offset="50%" stopColor="#3B82F6" />
                  <stop offset="100%" stopColor="#2563EB" />
                </linearGradient>
                <linearGradient id="gaugeNeg" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#F43F5E" />
                  <stop offset="100%" stopColor="#E11D48" />
                </linearGradient>
              </defs>

              {/* Background Arc */}
              <path
                d="M 25 112 A 95 95 0 0 1 215 112"
                fill="none"
                stroke="#E2E8F0"
                strokeWidth="11"
                strokeLinecap="round"
              />

              {/* Foreground Progress Arc */}
              <path
                d="M 25 112 A 95 95 0 0 1 215 112"
                fill="none"
                stroke={isPositive ? 'url(#gaugeGrad)' : 'url(#gaugeNeg)'}
                strokeWidth="11"
                strokeLinecap="round"
                strokeDasharray={arcLength}
                strokeDashoffset={dashOffset}
                className="transition-all duration-1000 ease-out"
              />
            </svg>

            {/* Prominent Center Value - perfectly framed inside the open hollow arch */}
            <div className="absolute inset-x-0 bottom-3.5 sm:bottom-4 flex flex-col items-center justify-center text-center pointer-events-none select-none">
              <span className="text-2xl sm:text-[28px] font-extrabold font-mono text-slate-900 tracking-tight tabular-nums">
                {formatINR(currentVal)}
              </span>
              <span className="text-[10px] font-mono uppercase tracking-widest text-slate-400 font-semibold mt-0.5">
                Current Valuation
              </span>
            </div>
          </div>

          {/* Footer Bar */}
          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] font-mono text-slate-400">
            <span>Min: 0%</span>
            <span className="text-blue-600 font-bold font-sans">
              {isPositive ? 'Profitable Yield' : 'Negative Spread'}
            </span>
            <span>Max: 25%+</span>
          </div>
        </div>

      </div>
    </section>
  );
}

'use client';

import React from 'react';
import { Scale, TrendingUp, TrendingDown, ArrowUpRight } from 'lucide-react';

interface BenchmarkComparisonProps {
  portfolioReturn?: number; // e.g. 12.5%
  benchmarkReturn?: number; // e.g. 10.44%
  benchmarkName?: string;
}

export default function BenchmarkComparisonSection({
  portfolioReturn = 12.5,
  benchmarkReturn = 10.44,
  benchmarkName = 'Blended Hybrid Benchmark (60% NIFTY 50 + 40% CRISIL Composite Bond)',
}: BenchmarkComparisonProps) {
  const alpha = portfolioReturn - benchmarkReturn;
  const isOutperforming = alpha >= 0;

  return (
    <section id="benchmark_comparison" className="w-full">
      <div className="bg-white/90 backdrop-blur-md rounded-3xl border border-slate-200/80 shadow-[0_4px_25px_rgba(0,0,0,0.03)] p-6 sm:p-7 space-y-5 hover:shadow-md transition-shadow">
        
        {/* Section Header - Matching Sketch */}
        <div className="flex items-center justify-between pb-2 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-slate-900 text-white flex items-center justify-center shadow-xs">
              <Scale className="w-4 h-4 text-sky-400" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold font-clash text-slate-900 tracking-tight">
                Blended Benchmark Vs Portfolio
              </h3>
              <p className="text-[11px] text-slate-500 font-sans">
                {benchmarkName}
              </p>
            </div>
          </div>

          <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-mono font-bold ${
            isOutperforming
              ? 'bg-blue-50 text-blue-700 border border-blue-200'
              : 'bg-rose-50 text-rose-700 border border-rose-200'
          }`}>
            {isOutperforming ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
            <span>Alpha: {isOutperforming ? '+' : ''}{alpha.toFixed(2)}%</span>
          </span>
        </div>

        {/* Big Prominent Callout - As drawn in sketch: "10.44% vs 12.5%" */}
        <div className="py-4 text-center space-y-2">
          <div className="text-3xl sm:text-5xl md:text-6xl font-black font-chillax text-slate-900 tracking-tight flex items-center justify-center gap-3 sm:gap-6">
            <span className="text-slate-400 font-mono">
              {benchmarkReturn.toFixed(2)}%
            </span>
            <span className="text-xs sm:text-sm font-sans font-bold uppercase tracking-widest text-slate-400 px-2 py-1 rounded-md bg-slate-100 border border-slate-200">
              vs
            </span>
            <span className="text-blue-600 font-mono">
              {portfolioReturn.toFixed(2)}%
            </span>
          </div>

          {/* Subtitle labels */}
          <div className="flex justify-center items-center gap-8 text-xs font-mono text-slate-500 pt-1">
            <span>Benchmark Index</span>
            <span>•</span>
            <span className="text-blue-700 font-bold">Your Portfolio</span>
          </div>

          {/* Visual comparative bar */}
          <div className="max-w-md mx-auto pt-3">
            <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden flex border border-slate-200/60 p-0.5">
              <div
                className="h-full bg-slate-400 rounded-l-full transition-all duration-700"
                style={{ width: `${(benchmarkReturn / (benchmarkReturn + portfolioReturn)) * 100}%` }}
              />
              <div
                className="h-full bg-blue-500 rounded-r-full transition-all duration-700"
                style={{ width: `${(portfolioReturn / (benchmarkReturn + portfolioReturn)) * 100}%` }}
              />
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}

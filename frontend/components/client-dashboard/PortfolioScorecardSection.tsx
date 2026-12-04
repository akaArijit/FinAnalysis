'use client';

import React from 'react';
import {
  Activity,
  Target,
  PieChart,
  Layers,
  Clock,
  Zap,
  Sparkles,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';

interface PortfolioScorecardSectionProps {
  scoreReport: {
    total: number;
    goalAlignment: number;
    assetAlloc: number;
    diversification: number;
    discipline: number;
    efficiency: number;
    tag: 'ALIGNED' | 'MODERATE' | 'NEEDS_REVIEW' | 'NEEDS_STRUCTURING';
    insights?: {
      textInsights?: string[];
      comparison?: any;
    } | null;
  } | null;
  onReassess?: () => void;
}

const TAG_META: Record<
  string,
  { label: string; badgeClass: string }
> = {
  ALIGNED: {
    label: 'Aligned Portfolio',
    badgeClass: 'bg-blue-50 text-blue-700 border-blue-200',
  },
  MODERATE: {
    label: 'Moderate Alignment',
    badgeClass: 'bg-sky-50 text-sky-700 border-sky-200',
  },
  NEEDS_REVIEW: {
    label: 'Needs Review',
    badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
  },
  NEEDS_STRUCTURING: {
    label: 'Needs Structuring',
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
  },
};

export default function PortfolioScorecardSection({
  scoreReport,
  onReassess,
}: PortfolioScorecardSectionProps) {
  if (!scoreReport) return null;

  const dimensions = [
    {
      key: 'goalAlignment',
      label: 'Goal Alignment',
      score: scoreReport.goalAlignment ?? 0,
      icon: Target,
      desc: 'Fit with your investment horizon & objective',
    },
    {
      key: 'assetAlloc',
      label: 'Asset Allocation',
      score: scoreReport.assetAlloc ?? 0,
      icon: PieChart,
      desc: 'Equity vs debt & hybrid balance',
    },
    {
      key: 'diversification',
      label: 'Diversification',
      score: scoreReport.diversification ?? 0,
      icon: Layers,
      desc: 'Spread across fund categories & AMCs',
    },
    {
      key: 'discipline',
      label: 'Investment Discipline',
      score: scoreReport.discipline ?? 0,
      icon: Clock,
      desc: 'SIP consistency & holding tenure',
    },
    {
      key: 'efficiency',
      label: 'Return & Cost Efficiency',
      score: scoreReport.efficiency ?? 0,
      icon: Zap,
      desc: 'Performance relative to category & benchmark',
    },
  ];

  const tagInfo = TAG_META[scoreReport.tag] || {
    label: scoreReport.tag?.replace(/_/g, ' ') || 'Analyzed',
    badgeClass: 'bg-blue-50 text-blue-700 border-blue-200',
  };

  const insights: string[] = Array.isArray(scoreReport.insights?.textInsights)
    ? scoreReport.insights.textInsights
    : [];

  return (
    <section id="portfolio-analysis" className="w-full">
      <div className="bg-white/90 backdrop-blur-md rounded-3xl border border-slate-200/80 shadow-[0_4px_25px_rgba(0,0,0,0.03)] p-6 sm:p-7 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#0B132B] text-white flex items-center justify-center shadow-sm">
              <Activity className="w-5 h-5 text-blue-400" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold font-clash text-slate-900">
                Portfolio Analysis Scorecard
              </h3>
              <p className="text-[11px] text-slate-500 font-sans">
                5-dimension diagnostic computed by FinAnalysis Scoring Engine
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <span
              className={`px-3 py-1 rounded-full text-[11px] font-mono font-bold border ${tagInfo.badgeClass}`}
            >
              {tagInfo.label}
            </span>
            <div className="px-3.5 py-1.5 rounded-xl bg-[#0B132B] text-white font-mono text-xs font-bold flex items-center gap-1.5 shadow-xs">
              <span className="text-blue-300">Score</span>
              <span>{scoreReport.total}/100</span>
            </div>
            {onReassess && (
              <button
                type="button"
                onClick={onReassess}
                className="px-3 py-1.5 rounded-xl border border-blue-200 bg-blue-50 hover:bg-blue-100 text-blue-700 font-semibold text-xs transition cursor-pointer"
              >
                Tune Goal
              </button>
            )}
          </div>
        </div>

        {/* 5 Dimension Breakdown Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
          {dimensions.map((dim) => {
            const Icon = dim.icon;
            const pct = Math.min(100, Math.max(0, Math.round((dim.score / 20) * 100)));
            return (
              <div
                key={dim.key}
                className="p-4 rounded-2xl bg-slate-50/80 border border-slate-200/70 flex flex-col justify-between space-y-3 hover:border-blue-200 transition"
              >
                <div className="flex items-center justify-between">
                  <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100">
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="font-mono text-xs font-bold text-slate-900">
                    {dim.score}
                    <span className="text-slate-400 font-normal">/20</span>
                  </span>
                </div>

                <div>
                  <div className="text-xs font-bold text-slate-800 font-clash">
                    {dim.label}
                  </div>
                  <p className="text-[10px] text-slate-500 font-sans mt-0.5 leading-snug">
                    {dim.desc}
                  </p>
                </div>

                <div className="w-full h-1.5 bg-slate-200/80 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-blue-500 to-blue-600 rounded-full transition-all duration-700"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Diagnostic Insights */}
        {insights.length > 0 && (
          <div className="pt-2 space-y-2.5">
            <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-wider text-slate-500 font-bold">
              <Sparkles className="w-3.5 h-3.5 text-blue-500" />
              <span>Key Diagnostic Insights</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {insights.map((insight, idx) => {
                const isWarning =
                  insight.toLowerCase().includes('risk') ||
                  insight.toLowerCase().includes('missing') ||
                  insight.toLowerCase().includes('low') ||
                  insight.toLowerCase().includes('over') ||
                  insight.toLowerCase().includes('concentration');
                return (
                  <div
                    key={idx}
                    className="p-3 rounded-xl bg-blue-50/50 border border-blue-100 text-xs text-slate-700 font-sans flex items-start gap-2.5"
                  >
                    {isWarning ? (
                      <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    ) : (
                      <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                    )}
                    <span className="leading-relaxed">{insight}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

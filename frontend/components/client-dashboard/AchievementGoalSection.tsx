'use client';

import React from 'react';
import { Target, Edit3 } from 'lucide-react';

const INITIAL_TARGET = 500000;
const TARGET_INCREMENT = 500000;

interface AchievementGoalSectionProps {
  currentVal: number;
  goalTitle?: string;
  targetAmount?: number;
  onEditGoal?: () => void;
}

export default function AchievementGoalSection({
  currentVal,
  goalTitle = 'WEALTH CREATION',
  onEditGoal,
}: AchievementGoalSectionProps) {
  const achievedAmount = Math.max(0, Number(currentVal) || 0);
  const currentTarget = Math.max(
    INITIAL_TARGET,
    (Math.floor(achievedAmount / TARGET_INCREMENT) + 1) * TARGET_INCREMENT,
  );
  const nextMilestone = currentTarget + TARGET_INCREMENT;

  const rawProgress = currentTarget > 0 ? (achievedAmount / currentTarget) * 100 : 0;
  const progressPercent = Math.min(100, Math.max(0, rawProgress));

  const formatExactINR = (val: number) => {
    return '₹' + Math.round(val).toLocaleString('en-IN');
  };

  const formatCompactINR = (val: number) => {
    if (val <= 0) return '₹0';
    if (val >= 10000000) {
      return `₹${(val / 10000000).toFixed(2)}Cr`;
    }
    if (val >= 100000) {
      return `₹${(val / 100000).toFixed(2)}L`;
    }
    if (val >= 1000) {
      return `₹${(val / 1000).toFixed(1)}K`;
    }
    return `₹${Math.round(val).toLocaleString('en-IN')}`;
  };

  const scaleMilestones = [0, 0.25, 0.5, 0.75, 1].map((ratio) => {
    const value = currentTarget * ratio;
    return {
      value,
      label: formatCompactINR(value),
    };
  });

  return (
    <section id="achievement_goal" className="w-full">
      <div className="bg-white/90 backdrop-blur-md rounded-3xl border border-slate-200/80 shadow-[0_4px_25px_rgba(0,0,0,0.03)] p-6 sm:p-7 space-y-5 hover:shadow-md transition-shadow">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0">
              <Target className="w-4 h-4 text-[#3988E8]" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold font-clash text-[#172033] tracking-tight">
                Achievement Goal
              </h3>
              <p className="text-[11px] text-[#8993A3] font-sans flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                <span className="uppercase tracking-wider font-mono text-[10px] font-semibold">
                  {goalTitle}
                </span>
                <span>•</span>
                <span>
                  Achieved:{' '}
                  <strong className="font-mono text-[#172033]">
                    {formatExactINR(achievedAmount)}
                  </strong>
                </span>
                <span className="inline-flex items-center px-1.5 py-0.5 rounded-full bg-blue-50 text-[#3988E8] font-mono text-[10px] font-semibold">
                  {rawProgress.toFixed(2)}%
                </span>
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-4">
            <div className="text-left sm:text-right">
              <span className="text-[10px] font-mono uppercase tracking-wider text-[#8993A3] block font-semibold">
                Current Target
              </span>
              <span className="text-xs sm:text-sm font-bold font-mono text-[#172033] tabular-nums">
                {formatExactINR(currentTarget)}
              </span>
            </div>

            <div className="hidden sm:block text-right">
              <span className="text-[10px] font-mono uppercase tracking-wider text-[#8993A3] block font-semibold">
                Next Milestone
              </span>
              <span className="text-xs sm:text-sm font-semibold font-mono text-slate-500 tabular-nums">
                {formatExactINR(nextMilestone)}
              </span>
            </div>

            {onEditGoal && (
              <button
                onClick={onEditGoal}
                className="px-2.5 py-1 rounded-lg border border-slate-200 hover:border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold flex items-center gap-1 transition cursor-pointer shrink-0"
              >
                <Edit3 className="w-3 h-3 text-slate-500" />
                <span>Edit Goal</span>
              </button>
            )}
          </div>
        </div>

        {/* Clean Solid Blue Pill Progress Bar */}
        <div className="space-y-2.5 pt-1">
          <div
            className="relative w-full h-[14px] rounded-full overflow-hidden"
            style={{ backgroundColor: '#E9EEF5' }}
            role="progressbar"
            aria-valuenow={Math.round(progressPercent * 100) / 100}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className="h-full rounded-full transition-all duration-700 ease-out"
              style={{
                width: `${progressPercent}%`,
                minWidth: progressPercent > 0 ? '8px' : '0px',
                backgroundColor: '#3988E8',
              }}
            />
          </div>

          {/* 5 Evenly Distributed Dynamic INR Milestones */}
          <div className="flex justify-between items-start px-0.5 select-none">
            {scaleMilestones.map((ms, idx) => {
              const isEndpoint = idx === 0 || idx === scaleMilestones.length - 1;
              const isReached = achievedAmount >= ms.value;
              return (
                <div
                  key={idx}
                  className={`flex flex-col ${
                    idx === 0
                      ? 'items-start'
                      : idx === scaleMilestones.length - 1
                      ? 'items-end'
                      : 'items-center'
                  }`}
                >
                  <div
                    className={`w-px h-1.5 mb-1 ${
                      isReached ? 'bg-[#3988E8]' : 'bg-slate-300'
                    }`}
                  />
                  <span
                    className={`text-[10px] sm:text-xs font-mono tabular-nums ${
                      isEndpoint
                        ? 'text-[#172033] font-semibold'
                        : isReached
                        ? 'text-[#3988E8] font-semibold'
                        : 'text-[#94A3B8] font-medium'
                    }`}
                  >
                    {ms.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

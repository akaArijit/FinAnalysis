'use client';

import React from 'react';
import { Target, Edit3, Sparkles } from 'lucide-react';

interface AchievementGoalSectionProps {
  currentVal: number;
  goalTitle?: string;
  targetAmount?: number;
  onEditGoal?: () => void;
}

export default function AchievementGoalSection({
  currentVal,
  goalTitle = 'Wealth Creation & Long-Term Compounding',
  targetAmount = 5000000,
  onEditGoal,
}: AchievementGoalSectionProps) {
  // Scale definition as sketched: 10K, 1L, 10L, 1Cr, 10Cr
  const scaleMilestones = [
    { label: '10K', value: 10000 },
    { label: '1L', value: 100000 },
    { label: '10L', value: 1000000 },
    { label: '1Cr', value: 10000000 },
    { label: '10Cr', value: 100000000 },
  ];

  // Piecewise linear progress mapped across the 4 segments (0 to 100%)
  const computeScalePercent = (val: number): number => {
    if (val <= 10000) {
      return Math.max(2, (val / 10000) * 8);
    }
    if (val <= 100000) {
      // 10K to 1L maps to 8% -> 25%
      return 8 + ((val - 10000) / 90000) * 17;
    }
    if (val <= 1000000) {
      // 1L to 10L maps to 25% -> 50%
      return 25 + ((val - 100000) / 900000) * 25;
    }
    if (val <= 10000000) {
      // 10L to 1Cr maps to 50% -> 75%
      return 50 + ((val - 1000000) / 9000000) * 25;
    }
    if (val <= 100000000) {
      // 1Cr to 10Cr maps to 75% -> 100%
      return 75 + ((val - 10000000) / 90000000) * 25;
    }
    return 100;
  };

  const progressPercent = computeScalePercent(currentVal);

  const formatINR = (val: number) => {
    if (val >= 10000000) {
      return `₹${(val / 10000000).toFixed(2)} Cr`;
    }
    if (val >= 100000) {
      return `₹${(val / 100000).toFixed(2)} Lakhs`;
    }
    return `₹${val.toLocaleString('en-IN')}`;
  };

  return (
    <section id="achievement_goal" className="w-full">
      <div className="bg-white/90 backdrop-blur-md rounded-3xl border border-slate-200/80 shadow-[0_4px_25px_rgba(0,0,0,0.03)] p-6 sm:p-7 space-y-5 hover:shadow-md transition-shadow">
        
        {/* Header - Matching Sketch: "Achievement Goal" */}
        <div className="flex items-center justify-between pb-2 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-slate-900 text-white flex items-center justify-center shadow-xs">
              <Target className="w-4 h-4 text-blue-400" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold font-clash text-slate-900 tracking-tight">
                Achievement Goal
              </h3>
              <p className="text-[11px] text-slate-500 font-sans">
                {goalTitle} • Achieved: <strong className="font-mono text-slate-800">{formatINR(currentVal)}</strong>
              </p>
            </div>
          </div>

          {onEditGoal && (
            <button
              onClick={onEditGoal}
              className="px-2.5 py-1 rounded-lg border border-slate-200 hover:border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold flex items-center gap-1 transition cursor-pointer"
            >
              <Edit3 className="w-3 h-3 text-slate-500" />
              <span>Edit Goal</span>
            </button>
          )}
        </div>

        {/* Hatched / Striped Progress Bar - As drawn in the reference sketch */}
        <div className="space-y-2 pt-2">
          <div className="relative w-full h-8 sm:h-9 bg-slate-100 rounded-xl overflow-hidden border border-slate-200/80 p-1 shadow-inner">
            {/* The hatched fill (lines) */}
            <div
              className="h-full rounded-lg transition-all duration-1000 ease-out border-r-2 border-slate-900/40 relative shadow-sm"
              style={{
                width: `${progressPercent}%`,
                background: `repeating-linear-gradient(
                  -45deg,
                  #0B132B,
                  #0B132B 8px,
                  #1E293B 8px,
                  #1E293B 16px
                )`,
              }}
            >
              {/* Subtle pulsing highlight on current head */}
              <div className="absolute right-0 top-0 bottom-0 w-2 bg-blue-400 shadow-[0_0_10px_#3B82F6]" />
            </div>
          </div>

          {/* Scale Labels Underneath: 10K   1L   10L   1Cr   10Cr */}
          <div className="relative flex justify-between items-center text-xs font-mono font-bold text-slate-600 px-1 pt-1 select-none">
            {scaleMilestones.map((ms, idx) => {
              const isPast = currentVal >= ms.value;
              return (
                <div key={idx} className="flex flex-col items-center">
                  <div className={`w-0.5 h-1.5 mb-1 ${isPast ? 'bg-slate-900' : 'bg-slate-300'}`} />
                  <span className={`text-[11px] sm:text-xs transition-colors ${
                    isPast ? 'text-slate-900 font-extrabold' : 'text-slate-400 font-medium'
                  }`}>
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

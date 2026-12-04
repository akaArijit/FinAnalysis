'use client';

import React from 'react';
import { Sparkles, Quote } from 'lucide-react';

interface DailyWisdomCardProps {
  quote?: {
    text: string;
    author: string;
  };
}

export default function DailyWisdomCard({ quote }: DailyWisdomCardProps) {
  const defaultQuote = {
    text: 'Do not save what is left after spending, but spend what is left after saving.',
    author: 'Warren Buffett',
  };

  const currentQuote = quote || defaultQuote;

  return (
    <section id="daily_wisdom" className="w-full">
      <div className="bg-white/90 backdrop-blur-md rounded-3xl border border-slate-200/80 shadow-[0_4px_25px_rgba(0,0,0,0.03)] p-6 sm:p-7 space-y-4 hover:shadow-md transition-shadow">
        
        {/* Header - Matching Sketch: "Daily Wisdom" */}
        <div className="flex items-center justify-between pb-2 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-slate-900 text-white flex items-center justify-center shadow-xs">
              <Sparkles className="w-4 h-4 text-blue-400" />
            </div>
            <h3 className="text-base sm:text-lg font-bold font-clash text-slate-900 tracking-tight">
              Daily Wisdom
            </h3>
          </div>
          <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest font-semibold">
            Insight
          </span>
        </div>

        {/* Quote Content */}
        <div className="py-2 sm:py-4 px-2 max-w-2xl mx-auto text-center space-y-3">
          <Quote className="w-6 h-6 text-slate-300 mx-auto" />
          <blockquote className="text-base sm:text-lg font-medium font-chillax italic text-slate-800 leading-relaxed">
            &ldquo;{currentQuote.text}&rdquo;
          </blockquote>
          <div className="text-xs font-mono font-bold text-slate-500 uppercase tracking-widest">
            — {currentQuote.author}
          </div>
        </div>

      </div>
    </section>
  );
}

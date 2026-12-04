'use client';

import React, { useState } from 'react';
import { Send, Loader2, CheckCircle2, MessageSquare, AlertCircle } from 'lucide-react';

interface SupportQuery {
  id: string;
  subject: string;
  message: string;
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | string;
  createdAt: string;
}

interface RaiseQuerySectionProps {
  queries: SupportQuery[];
  onSubmitQuery: (subject: string, message: string) => Promise<boolean>;
  loading?: boolean;
}

export default function RaiseQuerySection({
  queries,
  onSubmitQuery,
  loading = false,
}: RaiseQuerySectionProps) {
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showHistory, setShowHistory] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) {
      setError('Please provide both a subject and your inquiry details.');
      return;
    }

    try {
      setSubmitting(true);
      setError(null);
      setSuccess(false);

      const ok = await onSubmitQuery(subject.trim(), message.trim());
      if (ok) {
        setSuccess(true);
        setSubject('');
        setMessage('');
        setTimeout(() => setSuccess(false), 5000);
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to submit query. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="raise_query" className="w-full">
      <div className="bg-white/90 backdrop-blur-md rounded-3xl border border-slate-200/80 shadow-[0_4px_25px_rgba(0,0,0,0.03)] p-6 sm:p-7 space-y-4 hover:shadow-md transition-shadow">
        
        {/* Header - Matching Sketch: "Raise Query" */}
        <div className="flex items-center justify-between pb-2 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-slate-900 text-white flex items-center justify-center shadow-xs">
              <MessageSquare className="w-4 h-4 text-blue-400" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold font-clash text-slate-900 tracking-tight">
                Raise Query
              </h3>
              <p className="text-[11px] text-slate-500 font-sans">
                Direct communication desk with our certified distributor team
              </p>
            </div>
          </div>

          {queries.length > 0 && (
            <button
              type="button"
              onClick={() => setShowHistory(!showHistory)}
              className="text-xs font-semibold text-slate-600 hover:text-slate-900 underline underline-offset-2 cursor-pointer"
            >
              {showHistory ? 'Hide Past Queries' : `Past Queries (${queries.length})`}
            </button>
          )}
        </div>

        {/* Query Input Area - As drawn in Sketch: Top input, bottom input */}
        <form onSubmit={handleSubmit} className="space-y-3 pt-1">
          {error && (
            <div className="p-2.5 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="p-2.5 bg-blue-50 border border-blue-200 text-blue-800 rounded-xl text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-blue-600" />
              <span>Your query has been logged. Our advisory desk will get back to you shortly.</span>
            </div>
          )}

          {/* Input 1: Subject / Inquiry line (as sketched) */}
          <div className="w-full">
            <input
              type="text"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Query subject (e.g. Portfolio rebalancing, tax harvesting, or SIP mandate)..."
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:outline-none focus:border-slate-400 text-slate-900 text-xs sm:text-sm font-sans transition"
            />
          </div>

          {/* Input 2: Message details & Send Button (as sketched) */}
          <div className="space-y-2">
            <textarea
              required
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Describe your inquiry or question in detail..."
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:outline-none focus:border-slate-400 text-slate-900 text-xs sm:text-sm font-sans resize-none transition"
            />

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={submitting || !subject.trim() || !message.trim()}
                className="px-5 py-2.5 bg-[#0B132B] hover:bg-[#152249] text-white font-bold text-xs rounded-xl flex items-center gap-2 transition cursor-pointer shadow-sm disabled:opacity-50"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-400" />
                    <span>Submitting...</span>
                  </>
                ) : (
                  <>
                    <span>Send Query</span>
                    <Send className="w-3.5 h-3.5 text-blue-400" />
                  </>
                )}
              </button>
            </div>
          </div>
        </form>

        {/* History drawer if toggled */}
        {showHistory && queries.length > 0 && (
          <div className="pt-3 border-t border-slate-100 space-y-2">
            <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 font-bold block">
              Previous Communications
            </span>
            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {queries.map((q) => (
                <div key={q.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 text-xs space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-800">{q.subject}</span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-200 text-slate-700">
                      {q.status}
                    </span>
                  </div>
                  <p className="text-slate-600 line-clamp-2">{q.message}</p>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </section>
  );
}

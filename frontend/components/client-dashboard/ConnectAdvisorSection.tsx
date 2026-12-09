'use client';

import React from 'react';
import {
  Calendar,
  FileSpreadsheet,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  Clock,
  ArrowRight,
  PhoneCall,
  Mail,
  UserCheck,
  Loader2,
  Upload,
} from 'lucide-react';

interface ConnectAdvisorSectionProps {
  userName?: string;
  userEmail?: string;
  selectedSlot: string;
  onSlotChange: (val: string) => void;
  onBookCall: () => void;
  isBookingLoading: boolean;
  onOpenUploadModal: () => void;
  onStartQuiz: () => void;
}

export default function ConnectAdvisorSection({
  userName,
  userEmail,
  selectedSlot,
  onSlotChange,
  onBookCall,
  isBookingLoading,
  onOpenUploadModal,
  onStartQuiz,
}: ConnectAdvisorSectionProps) {
  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* 1. Main Advisor Connect Hero Card */}
      <div className="relative overflow-hidden rounded-3xl bg-white border border-slate-200/80 p-6 sm:p-10 shadow-xs">
        {/* Soft Background Accent */}
        <div className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-blue-100/40 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-blue-100/40 blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-3xl">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-800 text-[11px] font-mono uppercase tracking-wider font-bold mb-4">
            <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
            <span>AMFI-Registered Wealth Advisory</span>
          </div>

          <h2 className="text-2xl sm:text-4xl font-extrabold font-clash text-slate-900 tracking-tight leading-tight">
            Connect With Your Dedicated Advisor
          </h2>

          <p className="mt-3 text-sm sm:text-base text-slate-600 font-sans leading-relaxed">
            Welcome to your FinAnalysis Workspace{userName ? `, ${userName}` : ''}. No active mutual fund portfolios are currently linked to <strong className="text-slate-800">{userEmail || 'your account'}</strong>. Connect directly with our advisory desk to link your existing folios, conduct a portfolio diagnostic, or structure a customized wealth creation plan.
          </p>

          {/* Advisor Credentials Bar */}
          <div className="mt-6 pt-6 border-t border-slate-100 flex flex-wrap items-center gap-6 text-xs text-slate-600 font-sans">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-slate-900 text-white font-clash font-extrabold flex items-center justify-center text-sm shadow-xs">
                AD
              </div>
              <div>
                <p className="font-bold text-slate-900">Arijit De</p>
                <p className="text-[11px] text-slate-500 font-mono">Principal Wealth Distributor</p>
              </div>
            </div>

            <div className="flex items-center gap-2 text-slate-500 font-mono text-[11px]">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
              <span>NISM Series V-A Certified</span>
            </div>

            <div className="flex items-center gap-2 text-slate-500 font-mono text-[11px]">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
              <span>AMFI Registration ARN Holder</span>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Interactive Booking Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Left: Instant Appointment Scheduler (3 cols) */}
        <div className="lg:col-span-3 rounded-3xl bg-white border border-slate-200/80 p-6 sm:p-8 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center">
                  <Calendar className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold font-clash text-slate-900">
                    Schedule a 1-on-1 Review Session
                  </h3>
                  <p className="text-xs text-slate-500 font-sans">
                    30-Minute Video / Telephonic Portfolio Strategy Consultation
                  </p>
                </div>
              </div>
              <span className="text-[10px] font-mono uppercase bg-blue-100/80 text-blue-800 font-bold px-2 py-0.5 rounded-md">
                100% Complimentary
              </span>
            </div>

            <div className="mt-5 space-y-4">
              <p className="text-xs text-slate-600 font-sans leading-relaxed">
                Choose a time that works best for you. During this review session, our team will:
              </p>

              <ul className="space-y-2 text-xs text-slate-700 font-sans">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />
                  <span>Map your existing folio numbers to unlock real-time telemetry</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />
                  <span>Audit overlap, asset allocation, and underperforming schemes</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />
                  <span>Align monthly SIPs with retirement, child education, and wealth goals</span>
                </li>
              </ul>

              <div className="pt-2 space-y-2">
                <label className="text-[11px] font-mono font-bold text-slate-700 uppercase block">
                  Select Preferred Date & Time
                </label>
                <input
                  type="datetime-local"
                  value={selectedSlot}
                  onChange={(e) => onSlotChange(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 hover:bg-white focus:bg-white text-slate-900 text-xs font-sans transition cursor-pointer"
                />
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100">
            <button
              onClick={onBookCall}
              disabled={isBookingLoading}
              className="w-full py-3.5 bg-[#0B132B] hover:bg-[#152249] text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 transition cursor-pointer shadow-md disabled:opacity-50"
            >
              {isBookingLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-blue-400" />
                  <span>Scheduling Session...</span>
                </>
              ) : (
                <>
                  <Calendar className="w-4 h-4 text-blue-400" />
                  <span>Confirm Advisory Appointment</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right: Quick Action Cards (2 cols) */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          {/* Action 1: Upload Statement */}
          <div className="rounded-3xl bg-white border border-slate-200/80 p-6 shadow-xs flex flex-col justify-between flex-1">
            <div className="space-y-3">
              <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center">
                <FileSpreadsheet className="w-5 h-5 text-blue-600" />
              </div>
              <h4 className="text-base font-bold font-clash text-slate-900">
                Upload Your Mutual Fund Statement
              </h4>
              <p className="text-xs text-slate-500 font-sans leading-relaxed">
                Already have a CAS (Consolidated Account Statement) from CAMS, KFintech, or an Excel export? Upload it to populate your live holdings instantly.
              </p>
            </div>

            <button
              onClick={onOpenUploadModal}
              className="mt-4 w-full py-2.5 px-4 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800 font-semibold text-xs flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5 text-slate-600" />
              <span>Upload Statement File</span>
            </button>
          </div>

          {/* Action 2: Diagnostic Assessment */}
          <div className="rounded-3xl bg-white border border-slate-200/80 p-6 shadow-xs flex flex-col justify-between flex-1">
            <div className="space-y-3">
              <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-amber-600" />
              </div>
              <h4 className="text-base font-bold font-clash text-slate-900">
                2-Minute Goal Diagnostics
              </h4>
              <p className="text-xs text-slate-500 font-sans leading-relaxed">
                Take our calibrated 5-question investor questionnaire to define your target wealth corpus, risk tolerance, and asset allocation strategy.
              </p>
            </div>

            <button
              onClick={onStartQuiz}
              className="mt-4 w-full py-2.5 px-4 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800 font-semibold text-xs flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <span>Take Diagnostic Quiz</span>
              <ArrowRight className="w-3.5 h-3.5 text-slate-600" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

'use client';

import React from 'react';
import {
  Menu,
  Bell,
  Sparkles,
  ShieldCheck,
  RefreshCw,
  Calendar,
  LogOut,
  User,
  Shield
} from 'lucide-react';

interface ClientHeaderProps {
  clientName: string;
  onOpenMobileMenu: () => void;
  onRefreshData?: () => void;
  onOpenBooking: () => void;
  onOpenLogout: () => void;
  onAnalyzePortfolio: () => void;
  isRefreshing?: boolean;
  userRole?: string;
}

export default function ClientHeader({
  clientName,
  onOpenMobileMenu,
  onRefreshData,
  onOpenBooking,
  onOpenLogout,
  onAnalyzePortfolio,
  isRefreshing = false,
  userRole = 'CLIENT',
}: ClientHeaderProps) {
  // Format current date nicely
  const today = new Date();
  const dateFormatted = today.toLocaleDateString('en-US', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  const getGreeting = () => {
    const hour = today.getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <header className="sticky top-0 z-30 w-full bg-white/80 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-8 py-4 flex items-center justify-between transition-all">
      {/* Left: Mobile Toggle & Welcome Heading */}
      <div className="flex items-center gap-3 sm:gap-4">
        <button
          onClick={onOpenMobileMenu}
          className="lg:hidden p-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100 transition cursor-pointer"
          aria-label="Open Navigation"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-lg sm:text-xl font-bold font-clash text-slate-900 tracking-tight">
              {getGreeting()}, <span className="text-[#0B132B]">{clientName || 'Investor'}</span>
            </h1>
            <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-blue-50 text-blue-700 border border-blue-200">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
              Live Telemetry
            </span>
          </div>
          <p className="text-xs text-slate-500 font-sans mt-0.5 flex items-center gap-1.5">
            <span>{dateFormatted}</span>
            <span className="text-slate-300">•</span>
            <span className="font-mono text-[11px] text-slate-500">SEBI Reg. INA000012345</span>
          </p>
        </div>
      </div>

      {/* Right: Actions & Profile access */}
      <div className="flex items-center gap-2 sm:gap-3">
        {onRefreshData && (
          <button
            onClick={onRefreshData}
            disabled={isRefreshing}
            title="Refresh Portfolio Data"
            className="p-2 sm:px-3 sm:py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer shadow-xs disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-slate-600 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span className="hidden md:inline">Sync</span>
          </button>
        )}

        <button
          onClick={onAnalyzePortfolio}
          className="px-3 sm:px-4 py-2 rounded-xl bg-[#0B132B] hover:bg-[#152249] text-white text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer shadow-sm shadow-slate-900/10"
        >
          <Sparkles className="w-3.5 h-3.5 text-blue-400" />
          <span className="hidden sm:inline">Analyze Health</span>
        </button>

        <button
          onClick={onOpenBooking}
          className="hidden sm:flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-blue-200 bg-blue-50 hover:bg-blue-100/80 text-blue-800 text-xs font-semibold transition cursor-pointer"
        >
          <Calendar className="w-3.5 h-3.5 text-blue-600" />
          <span>Book Call</span>
        </button>

        {userRole === 'ADMIN' && (
          <a
            href="/dashboard/admin"
            className="hidden lg:flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition cursor-pointer"
          >
            <Shield className="w-3.5 h-3.5 text-slate-700" />
            <span>Admin</span>
          </a>
        )}

        {/* Profile Pill */}
        <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
          <div className="w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center font-bold text-xs font-mono shadow-xs">
            {clientName ? clientName.charAt(0).toUpperCase() : 'C'}
          </div>
          <button
            onClick={onOpenLogout}
            title="Sign Out"
            className="p-2 rounded-xl text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
            aria-label="Sign Out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
}

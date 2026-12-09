'use client';

import React from 'react';
import {
  LayoutDashboard,
  PieChart,
  Wallet,
  TrendingUp,
  Layers,
  Activity,
  FolderKanban,
  HelpCircle,
  User,
  LogOut,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Calendar,
  X
} from 'lucide-react';

export type NavSectionId =
  | 'overview'
  | 'portfolio'
  | 'investments'
  | 'funds'
  | 'analytics'
  | 'asset_class'
  | 'categories'
  | 'raise_query'
  | 'profile';

interface ClientSidebarProps {
  activeSection: string;
  onSelectSection: (sectionId: string) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onOpenLogout: () => void;
  onOpenBooking: () => void;
  clientName?: string;
  activePlan?: string | null;
}

export default function ClientSidebar({
  activeSection,
  onSelectSection,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  onOpenLogout,
  onOpenBooking,
  clientName = 'Client',
  activePlan = 'Wealth Plus'
}: ClientSidebarProps) {
  const navItems = [
    { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'portfolio', label: 'My Portfolio', icon: PieChart },
    { id: 'investments', label: 'My Investments', icon: Wallet },
    { id: 'funds', label: 'Funds & Schemes', icon: Layers },
    { id: 'analytics', label: 'Performance Analytics', icon: TrendingUp },
    { id: 'asset_class', label: 'Asset Allocation', icon: Activity },
    { id: 'categories', label: 'Categories', icon: FolderKanban },
    { id: 'raise_query', label: 'Raise a Query', icon: HelpCircle },
    { id: 'profile', label: 'Profile & Settings', icon: User },
  ];

  const handleNavClick = (id: string) => {
    onSelectSection(id);
    onCloseMobile();
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 z-40 bg-slate-950/70 backdrop-blur-xs lg:hidden transition-opacity duration-300"
          aria-hidden="true"
        />
      )}

      {/* Sidebar Panel */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 flex flex-col bg-[#090E1E] border-r border-[#1B2544] text-slate-300 transition-all duration-300 ease-in-out ${
          collapsed ? 'w-20' : 'w-64 sm:w-72'
        } ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Brand Header */}
        <div className="h-20 flex items-center justify-between px-5 border-b border-[#17213E] shrink-0">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#0EA5E9] to-[#3B82F6] flex items-center justify-center shrink-0 shadow-lg shadow-blue-950/40">
              <span className="font-clash font-extrabold text-white text-lg tracking-wider">F</span>
            </div>
            {!collapsed && (
              <div className="flex flex-col animate-in fade-in duration-200">
                <span className="font-clash font-bold text-white text-lg tracking-wider leading-none">
                  FINALYSIS
                </span>
                <span className="text-[10px] font-mono text-blue-400 tracking-widest uppercase font-semibold mt-1">
                  Wealth OS
                </span>
              </div>
            )}
          </div>

          {/* Desktop collapse toggle */}
          <button
            onClick={onToggleCollapse}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="hidden lg:flex w-8 h-8 rounded-lg bg-[#141E38] hover:bg-[#1B2749] text-slate-400 hover:text-white items-center justify-center transition-colors cursor-pointer border border-[#21305A]"
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>

          {/* Mobile close button */}
          <button
            onClick={onCloseMobile}
            aria-label="Close sidebar"
            className="lg:hidden p-2 rounded-lg text-slate-400 hover:text-white hover:bg-[#141E38] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <div className="flex-1 overflow-y-auto px-3 py-5 space-y-1 custom-scrollbar">
          {!collapsed && (
            <div className="px-3 pb-2 text-[10px] font-mono uppercase tracking-widest text-slate-500 font-semibold">
              Client Workspace
            </div>
          )}

          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;

            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                title={collapsed ? item.label : undefined}
                className={`w-full flex items-center gap-3.5 px-3.5 py-3 rounded-xl text-xs font-medium transition-all duration-200 group cursor-pointer relative ${
                  isActive
                    ? 'bg-gradient-to-r from-blue-500/15 to-transparent text-white border-l-2 border-blue-400 shadow-sm'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-[#131C38]'
                } ${collapsed ? 'justify-center px-0' : ''}`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 transition-transform duration-200 group-hover:scale-110 ${
                    isActive ? 'text-blue-400' : 'text-slate-400 group-hover:text-slate-200'
                  }`}
                />
                {!collapsed && (
                  <span className="truncate tracking-wide">{item.label}</span>
                )}
                {isActive && !collapsed && (
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-400 ml-auto animate-pulse" />
                )}
              </button>
            );
          })}
        </div>

        {/* Quick Review Booking CTA in Sidebar */}
        {!collapsed && (
          <div className="p-3 mx-3 mb-3 rounded-2xl bg-gradient-to-br from-[#121E3E] to-[#0D162E] border border-[#23335F] text-left">
            <div className="flex items-center gap-2 mb-1.5">
              <Calendar className="w-4 h-4 text-blue-400 shrink-0" />
              <span className="text-[11px] font-bold text-white font-clash">Advisor Review</span>
            </div>
            <p className="text-[10px] text-slate-400 leading-relaxed font-sans mb-3">
              Complimentary 1-on-1 strategy call with your registered financial planner.
            </p>
            <button
              onClick={onOpenBooking}
              className="w-full py-2 px-3 rounded-xl bg-blue-500/20 hover:bg-blue-500/30 text-blue-300 border border-blue-500/30 text-[11px] font-semibold transition cursor-pointer flex items-center justify-center gap-1.5"
            >
              Book Session
            </button>
          </div>
        )}

        {/* User Profile / Logout Footer in Sidebar */}
        <div className="p-3 border-t border-[#17213E] bg-[#070A15]">
          <div
            className={`flex items-center gap-3 p-2 rounded-xl bg-[#0D152C] border border-[#19264D] ${
              collapsed ? 'justify-center p-2' : ''
            }`}
          >
            <div className="w-9 h-9 rounded-lg bg-blue-500/20 text-blue-400 border border-blue-500/30 flex items-center justify-center shrink-0 font-bold text-xs font-mono">
              {clientName.charAt(0).toUpperCase()}
            </div>
            {!collapsed && (
              <div className="flex-1 min-w-0 text-left">
                <div className="text-xs font-bold text-white truncate font-clash">
                  {clientName}
                </div>
                <div className="text-[10px] text-blue-400 font-mono truncate">
                  {activePlan}
                </div>
              </div>
            )}
            <button
              onClick={onOpenLogout}
              title="Sign Out"
              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition cursor-pointer shrink-0"
              aria-label="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}

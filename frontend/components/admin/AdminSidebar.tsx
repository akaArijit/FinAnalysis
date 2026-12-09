'use client';

import { useState } from 'react';
import { cn } from '@/lib/utils';
import { Users, UserPlus, FileText, BarChart3, MessageSquare, Settings, LogOut, ChevronLeft, ChevronRight, X } from 'lucide-react';

interface AdminSidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
  onSignOut?: () => void;
}

const tabs = [
  { id: 'users', label: 'Users', icon: Users },
  { id: 'clients', label: 'Existing Clients', icon: UserPlus },
  { id: 'consultations', label: 'Consultations', icon: FileText },
  { id: 'folios', label: 'Folios', icon: BarChart3 },
  { id: 'live-sessions', label: 'Live Sessions', icon: MessageSquare },
  { id: 'aum', label: 'AUM', icon: BarChart3 },
  { id: 'queries', label: 'Queries', icon: MessageSquare },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function AdminSidebar({
  activeTab,
  onTabChange,
  mobileOpen = false,
  onCloseMobile,
  onSignOut,
}: AdminSidebarProps) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <>
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-xs lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={cn(
          'fixed lg:sticky top-0 left-0 z-50 h-screen shrink-0 bg-white border-r border-neutral-200 transition-all duration-300 flex flex-col',
          collapsed ? 'lg:w-20' : 'lg:w-64',
          'w-64',
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
      >
        {/* Logo */}
        <div className={cn('flex items-center justify-between h-16 px-4 border-b border-neutral-200', collapsed && 'lg:justify-center')}>
          {(!collapsed || mobileOpen) && (
            <span className={cn('font-clash text-xl font-bold text-neutral-900 flex items-center gap-2', collapsed && 'lg:hidden')}>
              <span className="w-8 h-8 bg-neutral-900 rounded-xl flex items-center justify-center text-white font-bold text-sm">FA</span>
              Admin
            </span>
          )}
          <div className="flex items-center gap-1">
            <button
              onClick={() => setCollapsed(!collapsed)}
              className="hidden lg:inline-flex p-2 rounded-lg text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100 transition cursor-pointer"
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {collapsed ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
            </button>
            <button
              onClick={onCloseMobile}
              className="lg:hidden p-2 rounded-lg text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100 transition cursor-pointer"
              aria-label="Close menu"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                className={cn(
                  'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 text-sm font-medium cursor-pointer',
                  isActive
                    ? 'bg-neutral-900 text-white shadow-sm'
                    : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900',
                  collapsed && 'lg:justify-center lg:px-2'
                )}
                title={collapsed ? tab.label : undefined}
              >
                <Icon className={cn('w-5 h-5 flex-shrink-0', isActive && 'text-white')} />
                <span className={cn(collapsed && 'lg:hidden')}>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Footer */}
        <div className={cn('p-4 border-t border-neutral-200', collapsed && 'lg:flex lg:justify-center')}>
          <button
            onClick={onSignOut}
            className={cn(
              'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-neutral-600 hover:bg-red-50 hover:text-red-600 transition cursor-pointer text-sm font-medium',
              collapsed && 'lg:w-auto lg:p-2 lg:justify-center'
            )}
            title={collapsed ? 'Sign Out' : undefined}
          >
            <LogOut className="w-5 h-5 flex-shrink-0" />
            <span className={cn(collapsed && 'lg:hidden')}>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
}

export default AdminSidebar;
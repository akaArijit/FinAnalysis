'use client';

import { Menu, User, LogOut, ChevronDown, Settings, ShieldCheck } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import type { AdminProfileInfo } from './AdminLayout';

interface AdminHeaderProps {
  adminUser?: AdminProfileInfo | null;
  onOpenMobileMenu?: () => void;
  onNavigateTab?: (tab: string) => void;
  onSignOut?: () => void;
}

export function AdminHeader({
  adminUser,
  onOpenMobileMenu,
  onNavigateTab,
  onSignOut,
}: AdminHeaderProps) {
  const [showProfile, setShowProfile] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowProfile(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const displayName = adminUser?.name || 'Admin User';
  const displayEmail = adminUser?.email || 'admin@finanalysis.com';
  const initials = displayName
    .split(' ')
    .map((part) => part[0])
    .join('')
    .toUpperCase()
    .slice(0, 2) || 'AD';

  return (
    <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-neutral-200">
      <div className="flex items-center justify-between h-16 px-4 sm:px-6 lg:px-8">
        {/* Left side - Mobile menu toggle & workspace badge */}
        <div className="flex items-center gap-3">
          <button
            onClick={onOpenMobileMenu}
            className="lg:hidden p-2 rounded-lg text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100 transition cursor-pointer"
            aria-label="Open navigation menu"
          >
            <Menu className="w-6 h-6" />
          </button>
          <div className="hidden sm:flex items-center gap-2 text-xs font-medium text-neutral-500 bg-neutral-100 px-3 py-1.5 rounded-full">
            <ShieldCheck className="w-3.5 h-3.5 text-neutral-700" />
            <span>FinAnalysis Admin Console</span>
          </div>
        </div>

        {/* Right side - Profile dropdown */}
        <div className="flex items-center gap-3" ref={dropdownRef}>
          <div className="relative">
            <button
              onClick={() => setShowProfile(!showProfile)}
              className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-neutral-100 transition cursor-pointer"
            >
              <div className="w-8 h-8 bg-neutral-900 rounded-full flex items-center justify-center text-white font-semibold text-xs">
                {initials}
              </div>
              <span className="hidden sm:block text-sm font-medium text-neutral-900">{displayName}</span>
              <ChevronDown className="w-4 h-4 text-neutral-500 hidden sm:block" />
            </button>

            {showProfile && (
              <div className="absolute right-0 mt-2 w-56 bg-white border border-neutral-200 rounded-xl shadow-lg py-2 z-50">
                <div className="px-4 py-2 border-b border-neutral-200">
                  <p className="text-sm font-semibold text-neutral-900 truncate">{displayName}</p>
                  <p className="text-xs text-neutral-500 truncate">{displayEmail}</p>
                </div>
                <button
                  onClick={() => {
                    setShowProfile(false);
                    onNavigateTab?.('settings');
                  }}
                  className="w-full flex items-center gap-2 px-4 py-2 text-sm text-neutral-700 hover:bg-neutral-100 transition cursor-pointer"
                >
                  <User className="w-4 h-4" />
                  Profile
                </button>
                <button
                  onClick={() => {
                    setShowProfile(false);
                    onNavigateTab?.('settings');
                  }}
                  className="w-full flex items-center gap-2 px-4 py-2 text-sm text-neutral-700 hover:bg-neutral-100 transition cursor-pointer"
                >
                  <Settings className="w-4 h-4" />
                  Settings
                </button>
                <hr className="my-2 border-neutral-200" />
                <button
                  onClick={() => {
                    setShowProfile(false);
                    onSignOut?.();
                  }}
                  className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  Sign Out
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

export default AdminHeader;
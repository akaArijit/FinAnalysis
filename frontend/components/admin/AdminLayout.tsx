'use client';

import { ReactNode, useState, useEffect } from 'react';
import { AdminSidebar } from './AdminSidebar';
import { AdminHeader } from './AdminHeader';
import { ConfirmModal } from './ConfirmModal';
import { csrfFetch } from '@/lib/csrf';

interface AdminLayoutProps {
  children: ReactNode;
  activeTab: string;
  onTabChange: (tab: string) => void;
}

export interface AdminProfileInfo {
  id?: string;
  name?: string | null;
  email?: string;
  role?: string;
}

export function AdminLayout({ children, activeTab, onTabChange }: AdminLayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showSignOutModal, setShowSignOutModal] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [adminUser, setAdminUser] = useState<AdminProfileInfo | null>(null);

  useEffect(() => {
    let mounted = true;
    fetch('/api/auth/me', { credentials: 'include' })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (mounted && json?.success && json.data) {
          setAdminUser(json.data);
        }
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, []);

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await csrfFetch('/api/auth/logout', { method: 'POST' }).catch(() => {});
    } catch {
      // ignore network error during logout
    }
    if (typeof window !== 'undefined') {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      document.cookie = 'token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
      window.dispatchEvent(new Event('auth-change'));
      window.location.replace('/onboarding?flow=existing');
    }
  };

  const handleTabChange = (tab: string) => {
    onTabChange(tab);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-neutral-50 flex">
      <AdminSidebar
        activeTab={activeTab}
        onTabChange={handleTabChange}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onSignOut={() => setShowSignOutModal(true)}
      />
      <div className="flex-1 min-w-0 flex flex-col min-h-screen">
        <AdminHeader
          adminUser={adminUser}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onNavigateTab={handleTabChange}
          onSignOut={() => setShowSignOutModal(true)}
        />
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>

      <ConfirmModal
        isOpen={showSignOutModal}
        title="Sign Out"
        message="Are you sure you want to sign out of the Admin Panel?"
        confirmText="Sign Out"
        danger
        onConfirm={handleSignOut}
        onClose={() => setShowSignOutModal(false)}
        loading={signingOut}
      />
    </div>
  );
}

export default AdminLayout;
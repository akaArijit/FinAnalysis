'use client';

import { useState } from 'react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { UsersTab } from '@/components/admin/UsersTab';
import { ExistingClientsTab } from '@/components/admin/ExistingClientsTab';
import { ConsultationsTab } from '@/components/admin/ConsultationsTab';
import { FoliosTab } from '@/components/admin/FoliosTab';
import { LiveSessionsTab } from '@/components/admin/LiveSessionsTab';
import { AUMTab } from '@/components/admin/AUMTab';
import { QueriesTab } from '@/components/admin/QueriesTab';
import { SettingsTab } from '@/components/admin/SettingsTab';

export default function AdminDashboardPage() {
  const [activeTab, setActiveTab] = useState('users');

  const renderTabContent = () => {
    switch (activeTab) {
      case 'users':
        return <UsersTab />;
      case 'clients':
        return <ExistingClientsTab />;
      case 'consultations':
        return <ConsultationsTab />;
      case 'folios':
        return <FoliosTab />;
      case 'live-sessions':
        return <LiveSessionsTab />;
      case 'aum':
        return <AUMTab />;
      case 'queries':
        return <QueriesTab />;
      case 'settings':
        return <SettingsTab />;
      default:
        return <UsersTab />;
    }
  };

  return (
    <AdminLayout activeTab={activeTab} onTabChange={setActiveTab}>
      {renderTabContent()}
    </AdminLayout>
  );
}
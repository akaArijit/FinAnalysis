'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function ClientDemoRedirectPage() {
  const router = useRouter();

  useEffect(() => {
    // Set authenticated demo cookies & localStorage
    const demoUser = {
      id: 'demo-client-1',
      name: 'Arijit De',
      email: 'client@finalysis.com',
      role: 'CLIENT',
      pan: 'ABCDE1234F',
      client: {
        activePlan: 'Wealth Portfolio Plus',
        advisorNotes: 'Targeting 15% CAGR across active diversified mutual funds',
        activatedAt: '2026-01-15'
      }
    };
    const demoToken = 'sample-client-token';
    const expiry = `max-age=${30 * 24 * 60 * 60}`;

    localStorage.setItem('token', demoToken);
    localStorage.setItem('user', JSON.stringify(demoUser));
    document.cookie = `token=${demoToken}; path=/; ${expiry}; SameSite=Lax; Secure`;
    document.cookie = `user=${encodeURIComponent(JSON.stringify(demoUser))}; path=/; ${expiry}; SameSite=Lax; Secure`;

    router.replace('/dashboard/client?demo=true');
  }, [router]);

  return (
    <div className="w-full min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center p-8 font-sans">
      <div className="w-12 h-12 rounded-2xl bg-[#0B132B] text-white flex items-center justify-center font-bold text-xl mb-4 shadow-lg animate-pulse">
        F
      </div>
      <h3 className="text-base font-bold text-slate-900">Loading FINALYSIS Demo Workspace...</h3>
      <p className="text-xs text-slate-500 font-mono mt-1">Bypassing authentication credentials</p>
    </div>
  );
}

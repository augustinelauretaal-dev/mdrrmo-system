'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { UserSidebar } from '@/components/navigation/UserSidebar';
import { TopNav } from '@/components/navigation/TopNav';
import { SOSButton } from '@/components/dashboard/UserDashboard/SOSButton';
import { useAuthStore } from '@/features/auth/store/authStore';
import { useAppStore } from '@/store/appStore';
import { useSettingsStore } from '@/store/settingsStore';
import { useUserNotifications } from '@/features/tracking/hooks/useUserNotifications';

export default function UserLayout({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, _hasHydrated } = useAuthStore();
  const { sidebarOpen, setSidebarOpen } = useAppStore();
  const { darkMode } = useSettingsStore();
  const router = useRouter();
  const pathname = usePathname();
  const isMapPage = pathname === '/user/map';

  useUserNotifications();

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 1024) setSidebarOpen(false);
      else setSidebarOpen(true);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [setSidebarOpen]);

  useEffect(() => {
    if (!_hasHydrated) return;
    if (!isAuthenticated) router.push('/login');
  }, [_hasHydrated, isAuthenticated, router]);

  if (!_hasHydrated) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-slate-500 text-sm">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) return null;

  return (
    <div className={`min-h-screen bg-slate-50 ${darkMode ? 'dark-scope' : ''}`}>
      <UserSidebar />
      <div className={`flex flex-col min-h-screen transition-all duration-300 ${sidebarOpen ? 'lg:ml-64' : 'ml-0'}`}>
        <TopNav title="Citizen Portal" />
        <main className={isMapPage ? 'flex-1 overflow-hidden' : 'flex-1 p-3 sm:p-4 lg:p-6 pb-20 lg:pb-6'}>
          {children}
        </main>
      </div>
      <SOSButton />
    </div>
  );
}

'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { AdminSidebar } from '@/components/navigation/AdminSidebar';
import { TopNav } from '@/components/navigation/TopNav';
import { useAuthStore } from '@/features/auth/store/authStore';
import { useWebSocket } from '@/features/tracking/hooks/useWebSocket';
import { useAdminNotifications, unlockAudio } from '@/features/tracking/hooks/useAdminNotifications';
import { useAppStore } from '@/store/appStore';
import { useSettingsStore } from '@/store/settingsStore';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, isAuthenticated, _hasHydrated } = useAuthStore();
  const { sidebarOpen, setSidebarOpen } = useAppStore();
  const { darkMode } = useSettingsStore();
  const router = useRouter();

  useWebSocket();
  useAdminNotifications();

  // Unlock audio on first user interaction
  useEffect(() => {
    const handler = () => unlockAudio();
    window.addEventListener('click', handler, { once: true });
    window.addEventListener('keydown', handler, { once: true });
    return () => {
      window.removeEventListener('click', handler);
      window.removeEventListener('keydown', handler);
    };
  }, []);

  // Close sidebar on mobile by default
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
    else if (user?.role !== 'admin') router.push('/user');
  }, [_hasHydrated, isAuthenticated, user, router]);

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

  if (!isAuthenticated || user?.role !== 'admin') return null;

  return (
    <div className={`min-h-screen bg-slate-50 ${darkMode ? 'dark-scope' : ''}`}>
      <AdminSidebar />
      {/* On desktop: push content. On mobile: sidebar overlays, no margin */}
      <div className={`flex flex-col min-h-screen transition-all duration-300 ${sidebarOpen ? 'lg:ml-64' : 'ml-0'}`}>
        <TopNav title="MDRRMO Admin" />
        <main className="flex-1 p-3 sm:p-4 lg:p-6 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
}

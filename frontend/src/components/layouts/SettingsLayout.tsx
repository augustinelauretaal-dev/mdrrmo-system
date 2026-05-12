'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { User, Lock, Monitor, Bell, MapPin, Info } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useSettingsStore } from '@/store/settingsStore';

interface SettingsLayoutProps {
  children: React.ReactNode;
  role: 'admin' | 'user';
}

const adminNav = [
  { href: '/admin/settings', label: 'Profile', icon: User, exact: true },
  { href: '/admin/settings/password', label: 'Password', icon: Lock },
  { href: '/admin/settings/appearance', label: 'Appearance', icon: Monitor },
  { href: '/admin/settings/notifications', label: 'Notifications', icon: Bell },
  { href: '/admin/settings/system', label: 'System Info', icon: Info },
];

const userNav = [
  { href: '/user/settings', label: 'Profile', icon: User, exact: true },
  { href: '/user/settings/password', label: 'Password', icon: Lock },
  { href: '/user/settings/appearance', label: 'Appearance', icon: Monitor },
  { href: '/user/settings/notifications', label: 'Notifications', icon: Bell },
  { href: '/user/settings/privacy', label: 'Privacy & Location', icon: MapPin },
];

export function SettingsLayout({ children, role }: SettingsLayoutProps) {
  const pathname = usePathname();
  const { darkMode } = useSettingsStore();
  const nav = role === 'admin' ? adminNav : userNav;

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-black text-slate-900">Settings</h1>
        <p className="text-slate-500 text-sm mt-1">Manage your account and preferences</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 min-h-[600px]">
        {/* Secondary Sidebar */}
        <aside className="w-full sm:w-52 flex-shrink-0">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden sm:sticky sm:top-20">
            <div className="p-2 flex sm:flex-col flex-row gap-0.5 overflow-x-auto scrollbar-hide">
              {nav.map((item) => {
                const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      'flex items-center gap-2 sm:gap-3 px-3 py-2 sm:py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap',
                      active ? 'bg-blue-600' : 'text-slate-600'
                    )}
                    style={active ? { backgroundColor: '#2563EB', color: '#FFFFFF' } : {}}
                    onMouseEnter={(e) => { if (!active) (e.currentTarget as HTMLElement).style.backgroundColor = darkMode ? '#1C2333' : '#F0F4FF'; }}
                    onMouseLeave={(e) => { if (!active) (e.currentTarget as HTMLElement).style.backgroundColor = ''; }}
                  >
                    <item.icon size={16} className="flex-shrink-0" />
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </div>
        </aside>

        {/* Content */}
        <div className="flex-1 min-w-0">
          {children}
        </div>
      </div>
    </div>
  );
}

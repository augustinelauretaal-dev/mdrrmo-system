'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, AlertCircle, Bell, Settings, LogOut, X, Map } from 'lucide-react';
import { useAuthStore } from '@/features/auth/store/authStore';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useAppStore } from '@/store/appStore';
import { getInitials } from '@/lib/utils';

const navItems = [
  { href: '/user',               icon: LayoutDashboard, label: 'Dashboard',      exact: true },
  { href: '/user/requests',      icon: AlertCircle,     label: 'My Requests' },
  { href: '/user/map',           icon: Map,             label: 'Evacuation Map' },
  { href: '/user/notifications', icon: Bell,            label: 'Notifications' },
  { href: '/user/settings',      icon: Settings,        label: 'Settings' },
];

export function UserSidebar() {
  const pathname = usePathname();
  const { user } = useAuthStore();
  const { logout } = useAuth();
  const { sidebarOpen, setSidebarOpen } = useAppStore();

  const isActive = (href: string, exact?: boolean) =>
    exact ? pathname === href : pathname.startsWith(href);

  const close = () => setSidebarOpen(false);

  return (
    <>
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/60 z-40 lg:hidden" onClick={close} />
      )}

      <aside
        className={`fixed left-0 top-0 h-screen flex flex-col z-50 transition-transform duration-300 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}
        style={{ width: '256px', backgroundColor: '#0D1117', color: '#E6EDF3' }}
      >
        {/* Logo */}
        <div className="p-4 flex items-center justify-between min-h-[64px]"
          style={{ borderBottom: '1px solid #21262D' }}>
          <div className="flex items-center gap-3">
            <img src="/icons/Logo.png" alt="MDRRMO Logo" className="w-9 h-9 object-contain" />
            <div>
              <p className="font-bold text-sm leading-tight" style={{ color: '#E6EDF3' }}>MDRRMO</p>
              <p className="text-xs" style={{ color: '#6E7681' }}>Citizen Portal</p>
            </div>
          </div>
          <button onClick={close} className="p-1.5 rounded-lg transition-colors lg:hidden"
            style={{ color: '#6E7681' }}
            onMouseEnter={(e) => (e.currentTarget.style.color = '#E6EDF3')}
            onMouseLeave={(e) => (e.currentTarget.style.color = '#6E7681')}>
            <X size={18} />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto scrollbar-thin">
          {navItems.map((item) => {
            const active = isActive(item.href, item.exact);
            return (
              <Link key={item.href} href={item.href}
                className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all whitespace-nowrap"
                style={{ backgroundColor: active ? '#2563EB' : 'transparent', color: active ? '#FFFFFF' : '#8B949E' }}
                onMouseEnter={(e) => { if (!active) { (e.currentTarget as HTMLElement).style.backgroundColor = '#1C2333'; (e.currentTarget as HTMLElement).style.color = '#E6EDF3'; } }}
                onMouseLeave={(e) => { if (!active) { (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent'; (e.currentTarget as HTMLElement).style.color = '#8B949E'; } }}
              >
                <item.icon size={18} className="flex-shrink-0" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* User + Logout */}
        <div className="p-3" style={{ borderTop: '1px solid #21262D' }}>
          <div className="flex items-center gap-3 px-3 mb-2">
            <div className="w-8 h-8 bg-blue-600 rounded-full overflow-hidden flex items-center justify-center text-xs font-bold flex-shrink-0 text-white">
              {user?.profile_photo_url
                ? <img src={user.profile_photo_url} alt="Avatar" className="w-full h-full object-cover" />
                : getInitials(user?.full_name || 'U')
              }
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold truncate" style={{ color: '#E6EDF3' }}>{user?.full_name}</p>
              <p className="text-xs truncate" style={{ color: '#6E7681' }}>{user?.barangay}</p>
            </div>
          </div>
          <button onClick={logout}
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm w-full transition-all"
            style={{ color: '#8B949E' }}
            onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = '#1C2333'; (e.currentTarget as HTMLElement).style.color = '#E6EDF3'; }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent'; (e.currentTarget as HTMLElement).style.color = '#8B949E'; }}
          >
            <LogOut size={18} className="flex-shrink-0" />
            Logout
          </button>
        </div>
      </aside>
    </>
  );
}

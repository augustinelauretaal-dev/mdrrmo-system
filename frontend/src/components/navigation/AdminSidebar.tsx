'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard, Users, AlertCircle,
  Building, Users2, Radio, BarChart3, Settings, LogOut, Map, X,
  Globe, Newspaper, ChevronDown,
} from 'lucide-react';
import { useState } from 'react';
import { useAuthStore } from '@/features/auth/store/authStore';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useAppStore } from '@/store/appStore';
import { getInitials } from '@/lib/utils';

const navItems = [
  { href: '/admin',                 icon: LayoutDashboard, label: 'Dashboard',          exact: true },
  { href: '/admin/map',             icon: Map,             label: 'Live Map' },
  { href: '/admin/rescue-requests', icon: AlertCircle,     label: 'Rescue Requests' },
  { href: '/admin/announcements',   icon: Radio,           label: 'Announcements' },
  { href: '/admin/evacuation',      icon: Building,        label: 'Evacuation Centers' },
  { href: '/admin/teams',           icon: Users2,          label: 'Rescue Teams' },
  { href: '/admin/citizens',        icon: Users,           label: 'Citizens' },
  { href: '/admin/reports',         icon: BarChart3,       label: 'Reports' },
];

const websiteSubNav = [
  { href: '/admin/website/highlights', icon: Newspaper, label: 'News & Highlights' },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const { user } = useAuthStore();
  const { logout } = useAuth();
  const { sidebarOpen, setSidebarOpen } = useAppStore();
  const [websiteOpen, setWebsiteOpen] = useState(() => pathname.startsWith('/admin/website'));

  const isActive = (href: string, exact?: boolean) =>
    exact ? pathname === href : pathname.startsWith(href);

  const close = () => setSidebarOpen(false);

  const navLink = (href: string, icon: React.ElementType, label: string, exact?: boolean) => {
    const Icon = icon;
    const active = isActive(href, exact);
    return (
      <Link key={href} href={href}
        className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all whitespace-nowrap"
        style={{ backgroundColor: active ? '#2563EB' : 'transparent', color: active ? '#FFFFFF' : '#8B949E' }}
        onMouseEnter={(e) => { if (!active) { (e.currentTarget as HTMLElement).style.backgroundColor = '#1C2333'; (e.currentTarget as HTMLElement).style.color = '#E6EDF3'; } }}
        onMouseLeave={(e) => { if (!active) { (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent'; (e.currentTarget as HTMLElement).style.color = '#8B949E'; } }}
      >
        <Icon size={18} className="flex-shrink-0" />
        {label}
      </Link>
    );
  };

  return (
    <>
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/60 lg:hidden" style={{ zIndex: 1050 }} onClick={close} />
      )}

      <aside
        className={`fixed left-0 top-0 h-screen flex flex-col transition-transform duration-300 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}
        style={{ width: '256px', backgroundColor: '#0D1117', color: '#E6EDF3', zIndex: 1100 }}
      >
        {/* Logo */}
        <div className="p-4 flex items-center justify-between min-h-[64px]"
          style={{ borderBottom: '1px solid #21262D' }}>
          <div className="flex items-center gap-3">
            <img src="/icons/Logo.png" alt="MDRRMO Logo" className="w-9 h-9 object-contain" />
            <div>
              <p className="font-bold text-sm leading-tight" style={{ color: '#E6EDF3' }}>MDRRMO</p>
              <p className="text-xs" style={{ color: '#6E7681' }}>Santo Domingo</p>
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

          {/* Main nav items */}
          {navItems.map((item) => navLink(item.href, item.icon, item.label, item.exact))}

          {/* Divider */}
          <div className="my-2" style={{ borderTop: '1px solid #21262D' }} />

          {/* Manage Website — collapsible */}
          <button
            onClick={() => setWebsiteOpen((o) => !o)}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all"
            style={{
              backgroundColor: pathname.startsWith('/admin/website') ? '#1C2333' : 'transparent',
              color: pathname.startsWith('/admin/website') ? '#E6EDF3' : '#8B949E',
            }}
            onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = '#1C2333'; (e.currentTarget as HTMLElement).style.color = '#E6EDF3'; }}
            onMouseLeave={(e) => {
              if (!pathname.startsWith('/admin/website')) {
                (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent';
                (e.currentTarget as HTMLElement).style.color = '#8B949E';
              }
            }}
          >
            <Globe size={18} className="flex-shrink-0" />
            <span className="flex-1 text-left">Manage Website</span>
            <ChevronDown size={14} className="flex-shrink-0 transition-transform"
              style={{ transform: websiteOpen ? 'rotate(180deg)' : 'rotate(0deg)' }} />
          </button>

          {/* Sub-nav */}
          {websiteOpen && (
            <div className="ml-4 pl-3 space-y-0.5" style={{ borderLeft: '1px solid #21262D' }}>
              {websiteSubNav.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);
                return (
                  <Link key={item.href} href={item.href}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium transition-all"
                    style={{ backgroundColor: active ? '#2563EB' : 'transparent', color: active ? '#FFFFFF' : '#8B949E' }}
                    onMouseEnter={(e) => { if (!active) { (e.currentTarget as HTMLElement).style.backgroundColor = '#1C2333'; (e.currentTarget as HTMLElement).style.color = '#E6EDF3'; } }}
                    onMouseLeave={(e) => { if (!active) { (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent'; (e.currentTarget as HTMLElement).style.color = '#8B949E'; } }}
                  >
                    <Icon size={15} className="flex-shrink-0" />
                    {item.label}
                  </Link>
                );
              })}
            </div>
          )}

          {/* Settings */}
          {navLink('/admin/settings', Settings, 'Settings')}
        </nav>

        {/* User + Logout */}
        <div className="p-3" style={{ borderTop: '1px solid #21262D' }}>
          <div className="flex items-center gap-3 px-3 mb-2">
            <div className="w-8 h-8 bg-blue-600 rounded-full overflow-hidden flex items-center justify-center text-xs font-bold flex-shrink-0 text-white">
              {user?.profile_photo_url
                ? <img src={user.profile_photo_url} alt="Avatar" className="w-full h-full object-cover" />
                : getInitials(user?.full_name || 'Admin')
              }
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold truncate" style={{ color: '#E6EDF3' }}>{user?.full_name}</p>
              <p className="text-xs truncate" style={{ color: '#6E7681' }}>{user?.email}</p>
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

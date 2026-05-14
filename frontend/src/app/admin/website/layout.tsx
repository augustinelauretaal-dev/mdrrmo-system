'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Newspaper, Globe } from 'lucide-react';
import { useSettingsStore } from '@/store/settingsStore';

const subNav = [
  { href: '/admin/website/highlights', icon: Newspaper, label: 'News & Highlights' },
];

export default function WebsiteLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { darkMode } = useSettingsStore();

  const cardBg     = darkMode ? '#161B22' : '#FFFFFF';
  const cardBorder = darkMode ? '#30363D' : '#F1F5F9';
  const textMuted  = darkMode ? '#8B949E' : '#64748B';
  const surfaceBg  = darkMode ? '#0D1117' : '#F8FAFC';

  return (
    <div className="space-y-6">
      {/* Sub-nav bar */}
      <div className="rounded-2xl border overflow-hidden"
        style={{ backgroundColor: cardBg, borderColor: cardBorder }}>
        <div className="flex items-center gap-3 px-5 py-3 border-b"
          style={{ borderColor: cardBorder, backgroundColor: surfaceBg }}>
          <Globe size={16} style={{ color: '#2563EB' }} />
          <span className="text-sm font-bold" style={{ color: darkMode ? '#E6EDF3' : '#0F172A' }}>
            Manage Website
          </span>
        </div>
        <div className="flex items-center gap-1 px-4 py-2">
          {subNav.map((item) => {
            const active = pathname.startsWith(item.href);
            const Icon = item.icon;
            return (
              <Link key={item.href} href={item.href}
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all"
                style={{
                  backgroundColor: active ? '#2563EB' : 'transparent',
                  color: active ? '#FFFFFF' : textMuted,
                }}>
                <Icon size={15} />
                {item.label}
              </Link>
            );
          })}
        </div>
      </div>

      {children}
    </div>
  );
}

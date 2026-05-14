'use client';

import { Info, Server, Globe, MapPin, Shield } from 'lucide-react';
import { useSettingsStore } from '@/store/settingsStore';

const systemInfo = [
  { label: 'System Name',  value: 'MDRRMO Rescue & Tracking System',        icon: Shield },
  { label: 'Municipality', value: 'Santo Domingo, Nueva Ecija, Philippines', icon: MapPin },
  { label: 'Map Center',   value: '15.5964° N, 120.8774° E',                icon: Globe  },
  { label: 'Frontend',     value: 'Next.js 15 + TypeScript',                icon: Server },
  { label: 'Backend',      value: 'Laravel 12 + PHP 8.3',                   icon: Server },
  { label: 'Database',     value: 'MySQL 8.0',                              icon: Server },
  { label: 'WebSocket',    value: 'Laravel Reverb',                         icon: Server },
  { label: 'Version',      value: '1.0.0',                                  icon: Info   },
];

export default function AdminSystemSettings() {
  const { darkMode } = useSettingsStore();

  const cardBg      = darkMode ? '#161B22' : '#FFFFFF';
  const cardBorder  = darkMode ? '#30363D' : '#F1F5F9';
  const surfaceBg   = darkMode ? '#0D1117' : '#F8FAFC';
  const textPrimary = darkMode ? '#E6EDF3' : '#0F172A';
  const textMuted   = darkMode ? '#8B949E' : '#64748B';
  const rowBorder   = darkMode ? '#21262D' : '#F8FAFC';

  return (
    <div className="rounded-2xl border overflow-hidden" style={{ backgroundColor: cardBg, borderColor: cardBorder }}>
      <div className="px-6 py-4 border-b flex items-center gap-3" style={{ borderColor: cardBorder, backgroundColor: surfaceBg }}>
        <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ backgroundColor: darkMode ? '#1E3A5F' : '#DBEAFE' }}>
          <Info size={16} style={{ color: '#2563EB' }} />
        </div>
        <h2 className="font-bold" style={{ color: textPrimary }}>System Information</h2>
      </div>
      <div className="p-6">
        <div className="space-y-0">
          {systemInfo.map(({ label, value, icon: Icon }, i) => (
            <div key={label}
              className="flex items-center justify-between py-3"
              style={{ borderBottom: i < systemInfo.length - 1 ? `1px solid ${rowBorder}` : 'none' }}>
              <div className="flex items-center gap-2 text-sm" style={{ color: textMuted }}>
                <Icon size={14} style={{ color: darkMode ? '#6E7681' : '#94A3B8' }} />
                {label}
              </div>
              <span className="text-sm font-semibold" style={{ color: textPrimary }}>{value}</span>
            </div>
          ))}
        </div>

        <div className="mt-6 p-4 rounded-xl border"
          style={{ backgroundColor: darkMode ? '#1E3A5F20' : '#EFF6FF', borderColor: darkMode ? '#1D4ED840' : '#BFDBFE' }}>
          <p className="text-xs font-semibold" style={{ color: '#2563EB' }}>License</p>
          <p className="text-xs mt-1" style={{ color: darkMode ? '#60A5FA' : '#3B82F6' }}>
            Government of Santo Domingo, Nueva Ecija — All Rights Reserved
          </p>
        </div>
      </div>
    </div>
  );
}

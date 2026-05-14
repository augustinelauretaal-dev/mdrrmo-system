'use client';

import { Bell } from 'lucide-react';
import { useSettingsStore } from '@/store/settingsStore';
import { showSettingsToast } from '@/lib/settingsToast';

const notifItems = [
  { key: 'soundAlerts', label: 'Sound Alerts', desc: 'Play a sound when new rescue requests arrive' },
  { key: 'autoRefresh', label: 'Auto Refresh', desc: 'Automatically refresh dashboard data' },
] as const;

export default function AdminNotificationsSettings() {
  const store = useSettingsStore();
  const { darkMode } = store;

  const cardBg      = darkMode ? '#161B22' : '#FFFFFF';
  const cardBorder  = darkMode ? '#30363D' : '#F1F5F9';
  const surfaceBg   = darkMode ? '#0D1117' : '#F8FAFC';
  const textPrimary = darkMode ? '#E6EDF3' : '#0F172A';
  const textMuted   = darkMode ? '#8B949E' : '#64748B';
  const rowBorder   = darkMode ? '#21262D' : '#F1F5F9';

  return (
    <div className="rounded-2xl border overflow-hidden" style={{ backgroundColor: cardBg, borderColor: cardBorder }}>
      <div className="px-6 py-4 border-b flex items-center gap-3" style={{ borderColor: cardBorder, backgroundColor: surfaceBg }}>
        <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ backgroundColor: darkMode ? '#1E3A5F' : '#DBEAFE' }}>
          <Bell size={16} style={{ color: '#2563EB' }} />
        </div>
        <h2 className="font-bold" style={{ color: textPrimary }}>Notifications</h2>
      </div>
      <div className="p-6">
        <div className="space-y-0">
          {notifItems.map(({ key, label, desc }, i) => {
            const value = store[key] as boolean;
            const setter = key === 'soundAlerts' ? store.setSoundAlerts : store.setAutoRefresh;
            return (
              <div key={key} className="flex items-center justify-between py-4"
                style={{ borderBottom: i < notifItems.length - 1 ? `1px solid ${rowBorder}` : 'none' }}>
                <div>
                  <p className="text-sm font-semibold" style={{ color: textPrimary }}>{label}</p>
                  <p className="text-xs mt-0.5" style={{ color: textMuted }}>{desc}</p>
                </div>
                <button
                  onClick={() => { setter(!value); showSettingsToast(label, !value ? 'Enabled' : 'Disabled'); }}
                  className="relative w-11 h-6 rounded-full transition-colors flex-shrink-0"
                  style={{ backgroundColor: value ? '#2563EB' : (darkMode ? '#30363D' : '#E2E8F0') }}>
                  <span className="absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform"
                    style={{ transform: value ? 'translateX(20px)' : 'translateX(0)' }} />
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

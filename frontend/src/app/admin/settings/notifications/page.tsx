'use client';

import { Bell } from 'lucide-react';
import { useSettingsStore } from '@/store/settingsStore';
import { cn } from '@/lib/utils';
import { showSettingsToast } from '@/lib/settingsToast';

const notifItems = [
  { key: 'soundAlerts', label: 'Sound Alerts', desc: 'Play a sound when new rescue requests arrive' },
  { key: 'autoRefresh', label: 'Auto Refresh', desc: 'Automatically refresh dashboard data' },
] as const;

export default function AdminNotificationsSettings() {
  const store = useSettingsStore();

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
      <div className="px-6 py-4 border-b border-slate-100 bg-slate-50 flex items-center gap-3">
        <div className="w-8 h-8 bg-blue-100 rounded-xl flex items-center justify-center">
          <Bell size={16} className="text-blue-600" />
        </div>
        <h2 className="font-bold text-slate-900">Notifications</h2>
      </div>
      <div className="p-6">
        <div className="divide-y divide-slate-100">
          {notifItems.map(({ key, label, desc }) => {
            const value = store[key] as boolean;
            const setter = key === 'soundAlerts' ? store.setSoundAlerts : store.setAutoRefresh;
            return (
              <div key={key} className="flex items-center justify-between py-4">
                <div>
                  <p className="text-sm font-semibold text-slate-800">{label}</p>
                  <p className="text-xs text-slate-500">{desc}</p>
                </div>
                <button onClick={() => { setter(!value); showSettingsToast(label, !value ? 'Enabled' : 'Disabled'); }}
                  className={cn('relative w-11 h-6 rounded-full transition-colors', value ? 'bg-blue-600' : 'bg-slate-200')}>
                  <span className={cn('absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform', value && 'translate-x-5')} />
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

'use client';

import { Bell, Volume2, VolumeX } from 'lucide-react';
import { useSettingsStore } from '@/store/settingsStore';
import { cn } from '@/lib/utils';
import { showSettingsToast } from '@/lib/settingsToast';

export default function UserNotificationsSettings() {
  const { soundAlerts, setSoundAlerts, autoRefresh, setAutoRefresh } = useSettingsStore();

  const items = [
    {
      label: 'Alert Sounds',
      desc: 'Play sound on new notifications and updates',
      value: soundAlerts,
      onChange: (v: boolean) => { setSoundAlerts(v); showSettingsToast('Alert Sounds', v ? 'Enabled — you will hear sounds on alerts' : 'Disabled — silent mode on'); },
      icon: soundAlerts ? Volume2 : VolumeX,
    },
    {
      label: 'Auto Refresh',
      desc: 'Automatically refresh your request status',
      value: autoRefresh,
      onChange: (v: boolean) => { setAutoRefresh(v); showSettingsToast('Auto Refresh', v ? 'Enabled — status updates automatically' : 'Disabled — manual refresh only'); },
      icon: Bell,
    },
  ];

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
          {items.map(({ label, desc, value, onChange, icon: Icon }) => (
            <div key={label} className="flex items-center justify-between py-4">
              <div className="flex items-center gap-3">
                <div className={cn('w-9 h-9 rounded-xl flex items-center justify-center', value ? 'bg-blue-100' : 'bg-slate-100')}>
                  <Icon size={16} className={value ? 'text-blue-600' : 'text-slate-400'} />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-800">{label}</p>
                  <p className="text-xs text-slate-500">{desc}</p>
                </div>
              </div>
              <button onClick={() => onChange(!value)}
                className={cn('relative w-11 h-6 rounded-full transition-colors', value ? 'bg-blue-600' : 'bg-slate-200')}>
                <span className={cn('absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform', value && 'translate-x-5')} />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

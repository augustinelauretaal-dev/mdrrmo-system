'use client';

import { Monitor, Sun, Moon, Clock, Laptop } from 'lucide-react';
import { useSettingsStore } from '@/store/settingsStore';
import { cn } from '@/lib/utils';
import { showSettingsToast } from '@/lib/settingsToast';

export default function UserAppearanceSettings() {
  const { theme, compactMode, militaryTime, setTheme, setCompactMode, setMilitaryTime } = useSettingsStore();

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
      <div className="px-6 py-4 border-b border-slate-100 bg-slate-50 flex items-center gap-3">
        <div className="w-8 h-8 bg-purple-100 rounded-xl flex items-center justify-center">
          <Monitor size={16} className="text-purple-600" />
        </div>
        <h2 className="font-bold text-slate-900">Appearance</h2>
      </div>

      <div className="p-6 space-y-6">
        {/* Theme */}
        <div>
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Theme</p>
          <div className="flex gap-3">
            {([
              { label: 'System', icon: Laptop, value: 'system' as const, desc: 'Follows OS' },
              { label: 'Light',  icon: Sun,    value: 'light'  as const, desc: 'Always light' },
              { label: 'Dark',   icon: Moon,   value: 'dark'   as const, desc: 'Always dark' },
            ]).map((t) => (
              <button key={t.value}
                onClick={() => { setTheme(t.value); showSettingsToast(`Theme: ${t.label}`, t.desc); }}
                className={cn(
                  'flex flex-col items-start px-4 py-3 rounded-xl border-2 text-sm font-semibold transition-all',
                  theme === t.value
                    ? 'border-blue-600 bg-blue-50 text-blue-700'
                    : 'border-slate-200 text-slate-600 hover:border-slate-300'
                )}>
                <span className="flex items-center gap-2"><t.icon size={15} /> {t.label}</span>
                <span className={cn('text-xs font-normal mt-0.5', theme === t.value ? 'text-blue-500' : 'text-slate-400')}>{t.desc}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Compact Mode */}
        <div className="border-t border-slate-100 pt-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-slate-800">Compact Mode</p>
              <p className="text-xs text-slate-500">Reduce spacing for a denser layout</p>
            </div>
            <button
              onClick={() => { setCompactMode(!compactMode); showSettingsToast('Compact Mode', !compactMode ? 'Enabled — layout is now denser' : 'Disabled — layout restored'); }}
              className={cn('relative w-11 h-6 rounded-full transition-colors', compactMode ? 'bg-blue-600' : 'bg-slate-200')}>
              <span className={cn('absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform', compactMode && 'translate-x-5')} />
            </button>
          </div>
        </div>

        {/* Clock Format */}
        <div className="border-t border-slate-100 pt-5">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3 flex items-center gap-1.5">
            <Clock size={13} /> Clock Format
          </p>
          <div className="flex gap-3">
            {([{ label: '12-Hour', value: false, example: '9:41 PM' }, { label: '24-Hour', value: true, example: '21:41' }] as const).map((c) => (
              <button key={c.label}
                onClick={() => { setMilitaryTime(c.value); showSettingsToast(`Clock: ${c.label}`, c.example); }}
                className={cn(
                  'flex flex-col items-start px-5 py-3 rounded-xl border-2 text-sm font-semibold transition-all',
                  militaryTime === c.value
                    ? 'border-blue-600 bg-blue-50 text-blue-700'
                    : 'border-slate-200 text-slate-600 hover:border-slate-300'
                )}>
                <span>{c.label}</span>
                <span className={cn('text-xs font-normal mt-0.5', militaryTime === c.value ? 'text-blue-500' : 'text-slate-400')}>{c.example}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

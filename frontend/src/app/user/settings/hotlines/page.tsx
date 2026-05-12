'use client';

import { Phone } from 'lucide-react';
import { useHotlinesStore } from '@/store/hotlinesStore';

const TYPE_COLORS: Record<string, { bg: string; text: string }> = {
  primary:  { bg: '#DBEAFE', text: '#1D4ED8' },
  fire:     { bg: '#FEE2E2', text: '#DC2626' },
  police:   { bg: '#E0E7FF', text: '#4338CA' },
  medical:  { bg: '#D1FAE5', text: '#059669' },
  national: { bg: '#FEF3C7', text: '#D97706' },
  redcross: { bg: '#FFE4E6', text: '#E11D48' },
  other:    { bg: '#F1F5F9', text: '#475569' },
};

export default function UserHotlinesSettings() {
  const { hotlines } = useHotlinesStore();

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
      <div className="px-6 py-4 border-b border-slate-100 bg-slate-50 flex items-center gap-3">
        <div className="w-8 h-8 bg-red-100 rounded-xl flex items-center justify-center">
          <Phone size={16} className="text-red-600" />
        </div>
        <h2 className="font-bold text-slate-900">Emergency Hotlines</h2>
      </div>
      <div className="p-6">
        <p className="text-sm text-slate-500 mb-4">Tap a number to call directly.</p>
        <div className="space-y-3">
          {hotlines.map((h) => {
            const colors = TYPE_COLORS[h.type] || TYPE_COLORS.other;
            return (
              <a key={h.id} href={`tel:${h.number.replace(/\D/g, '')}`}
                className="flex items-center justify-between p-4 bg-slate-50 rounded-xl hover:bg-red-50 transition-colors group">
                <div className="flex items-center gap-3">
                  <span className="px-2.5 py-1 rounded-lg text-xs font-bold"
                    style={{ backgroundColor: colors.bg, color: colors.text }}>
                    {h.name.split(' ')[0]}
                  </span>
                  <span className="text-sm text-slate-600">{h.name}</span>
                </div>
                <div className="flex items-center gap-2 text-sm font-black text-red-600 group-hover:text-red-700">
                  <Phone size={14} />
                  {h.number}
                </div>
              </a>
            );
          })}
        </div>
      </div>
    </div>
  );
}

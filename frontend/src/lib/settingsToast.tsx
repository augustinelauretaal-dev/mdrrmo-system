'use client';

import toast from 'react-hot-toast';
import { Check, X } from 'lucide-react';
import React from 'react';

export function showSettingsToast(label: string, description?: string) {
  toast.custom(
    (t) => (
      <div
        className={`
          flex items-center gap-3 bg-white rounded-2xl border border-slate-100 px-4 py-3
          transition-all duration-300 min-w-[220px]
          ${t.visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'}
        `}
        style={{ boxShadow: '0 8px 32px rgba(0,0,0,0.10), 0 2px 8px rgba(0,0,0,0.06)' }}
      >
        <div className="w-8 h-8 rounded-xl bg-emerald-100 flex items-center justify-center flex-shrink-0">
          <Check size={15} className="text-emerald-600" strokeWidth={2.5} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-bold text-slate-800 leading-snug">{label}</p>
          {description && (
            <p className="text-xs text-slate-400 mt-0.5">{description}</p>
          )}
        </div>
        <button
          onClick={() => toast.dismiss(t.id)}
          className="w-6 h-6 flex items-center justify-center rounded-lg text-slate-300 hover:text-slate-500 hover:bg-slate-100 transition-colors flex-shrink-0"
        >
          <X size={12} />
        </button>
      </div>
    ),
    { duration: 2500, position: 'bottom-right' }
  );
}

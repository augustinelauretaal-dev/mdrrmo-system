'use client';

import { Info, Server, Globe, MapPin, Shield } from 'lucide-react';

const systemInfo = [
  { label: 'System Name', value: 'MDRRMO Rescue & Tracking System', icon: Shield },
  { label: 'Municipality', value: 'Santo Domingo, Nueva Ecija, Philippines', icon: MapPin },
  { label: 'Map Center', value: '15.5964° N, 120.8774° E', icon: Globe },
  { label: 'Frontend', value: 'Next.js 15 + TypeScript', icon: Server },
  { label: 'Backend', value: 'Laravel 12 + PHP 8.3', icon: Server },
  { label: 'Database', value: 'MySQL 8.0', icon: Server },
  { label: 'WebSocket', value: 'Laravel Reverb', icon: Server },
  { label: 'Version', value: '1.0.0', icon: Info },
];

export default function AdminSystemSettings() {
  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
      <div className="px-6 py-4 border-b border-slate-100 bg-slate-50 flex items-center gap-3">
        <div className="w-8 h-8 bg-blue-100 rounded-xl flex items-center justify-center">
          <Info size={16} className="text-blue-600" />
        </div>
        <h2 className="font-bold text-slate-900">System Information</h2>
      </div>
      <div className="p-6">
        <div className="space-y-3">
          {systemInfo.map(({ label, value, icon: Icon }) => (
            <div key={label} className="flex items-center justify-between py-3 border-b border-slate-50 last:border-0">
              <div className="flex items-center gap-2 text-sm text-slate-500">
                <Icon size={14} className="text-slate-400" />
                {label}
              </div>
              <span className="text-sm font-semibold text-slate-800">{value}</span>
            </div>
          ))}
        </div>

        <div className="mt-6 p-4 bg-blue-50 rounded-xl border border-blue-100">
          <p className="text-xs text-blue-700 font-semibold">License</p>
          <p className="text-xs text-blue-600 mt-1">Government of Santo Domingo, Nueva Ecija — All Rights Reserved</p>
        </div>
      </div>
    </div>
  );
}

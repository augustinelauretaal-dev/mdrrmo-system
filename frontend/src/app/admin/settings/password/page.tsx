'use client';

import { useState } from 'react';
import { Lock, Loader2, Save, Eye, EyeOff } from 'lucide-react';
import { useSettingsStore } from '@/store/settingsStore';
import { api } from '@/lib/axios-instance';
import toast from 'react-hot-toast';

export default function AdminPasswordSettings() {
  const { darkMode } = useSettingsStore();
  const [form, setForm] = useState({ current_password: '', password: '', password_confirmation: '' });
  const [show, setShow] = useState({ current: false, new: false, confirm: false });
  const [saving, setSaving] = useState(false);

  const cardBg      = darkMode ? '#161B22' : '#FFFFFF';
  const cardBorder  = darkMode ? '#30363D' : '#F1F5F9';
  const surfaceBg   = darkMode ? '#0D1117' : '#F8FAFC';
  const textPrimary = darkMode ? '#E6EDF3' : '#0F172A';
  const textMuted   = darkMode ? '#8B949E' : '#64748B';
  const inputStyle  = { backgroundColor: darkMode ? '#0D1117' : '#FFFFFF', borderColor: darkMode ? '#30363D' : '#E2E8F0', color: darkMode ? '#E6EDF3' : '#0F172A' };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.password !== form.password_confirmation) {
      toast.error('New passwords do not match');
      return;
    }
    setSaving(true);
    try {
      await api.put('/user/profile', form);
      toast.success('Password updated successfully!');
      setForm({ current_password: '', password: '', password_confirmation: '' });
    } catch {
      toast.error('Failed to update password. Check your current password.');
    } finally {
      setSaving(false);
    }
  };

  const fields = [
    { label: 'Current Password', key: 'current_password' as const, showKey: 'current' as const },
    { label: 'New Password',     key: 'password' as const,          showKey: 'new' as const },
    { label: 'Confirm New Password', key: 'password_confirmation' as const, showKey: 'confirm' as const },
  ];

  return (
    <div className="rounded-2xl border overflow-hidden" style={{ backgroundColor: cardBg, borderColor: cardBorder }}>
      <div className="px-6 py-4 border-b flex items-center gap-3" style={{ borderColor: cardBorder, backgroundColor: surfaceBg }}>
        <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ backgroundColor: darkMode ? '#1E3A5F' : '#DBEAFE' }}>
          <Lock size={16} style={{ color: '#2563EB' }} />
        </div>
        <h2 className="font-bold" style={{ color: textPrimary }}>Change Password</h2>
      </div>
      <div className="p-6">
        <form onSubmit={handleSubmit} className="space-y-4 max-w-md">
          {fields.map(({ label, key, showKey }) => (
            <div key={key}>
              <label className="block text-xs font-semibold mb-1.5" style={{ color: textMuted }}>{label}</label>
              <div className="relative">
                <input
                  type={show[showKey] ? 'text' : 'password'}
                  value={form[key]} required
                  onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
                  className="w-full px-4 py-2.5 pr-10 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  style={inputStyle}
                />
                <button type="button"
                  onClick={() => setShow((s) => ({ ...s, [showKey]: !s[showKey] }))}
                  className="absolute right-3 top-1/2 -translate-y-1/2 transition-colors"
                  style={{ color: textMuted }}>
                  {show[showKey] ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>
          ))}
          <button type="submit" disabled={saving}
            className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 disabled:opacity-50 transition-colors text-sm">
            {saving ? <><Loader2 size={15} className="animate-spin" /> Saving...</> : <><Save size={15} /> Update Password</>}
          </button>
        </form>
      </div>
    </div>
  );
}

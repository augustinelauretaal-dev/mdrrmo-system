'use client';

import { useState } from 'react';
import { Lock, Loader2, Save, Eye, EyeOff } from 'lucide-react';
import { api } from '@/lib/axios-instance';
import toast from 'react-hot-toast';

const inputCls = 'w-full px-4 py-2.5 pr-10 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500';
const labelCls = 'block text-xs font-semibold text-slate-600 mb-1.5';

export default function UserPasswordSettings() {
  const [form, setForm] = useState({ current_password: '', password: '', password_confirmation: '' });
  const [show, setShow] = useState({ current: false, new: false, confirm: false });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.password !== form.password_confirmation) { toast.error('New passwords do not match'); return; }
    if (form.password.length < 8) { toast.error('Password must be at least 8 characters'); return; }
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

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
      <div className="px-6 py-4 border-b border-slate-100 bg-slate-50 flex items-center gap-3">
        <div className="w-8 h-8 bg-orange-100 rounded-xl flex items-center justify-center">
          <Lock size={16} className="text-orange-600" />
        </div>
        <h2 className="font-bold text-slate-900">Change Password</h2>
      </div>
      <div className="p-6">
        <form onSubmit={handleSubmit} className="space-y-4 max-w-md">

          <div>
            <label className={labelCls}>Current Password</label>
            <div className="relative">
              <input type={show.current ? 'text' : 'password'} value={form.current_password} required className={inputCls}
                onChange={(e) => setForm((f) => ({ ...f, current_password: e.target.value }))} />
              <button type="button" onClick={() => setShow((s) => ({ ...s, current: !s.current }))}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                {show.current ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </div>

          <div>
            <label className={labelCls}>New Password</label>
            <div className="relative">
              <input type={show.new ? 'text' : 'password'} value={form.password} required className={inputCls}
                onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))} />
              <button type="button" onClick={() => setShow((s) => ({ ...s, new: !s.new }))}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                {show.new ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </div>

          <div>
            <label className={labelCls}>Confirm New Password</label>
            <div className="relative">
              <input type={show.confirm ? 'text' : 'password'} value={form.password_confirmation} required className={inputCls}
                onChange={(e) => setForm((f) => ({ ...f, password_confirmation: e.target.value }))} />
              <button type="button" onClick={() => setShow((s) => ({ ...s, confirm: !s.confirm }))}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                {show.confirm ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </div>

          <button type="submit" disabled={saving}
            className="flex items-center gap-2 px-5 py-2.5 bg-orange-600 text-white rounded-xl font-semibold hover:bg-orange-700 disabled:opacity-50 transition-colors text-sm">
            {saving ? <><Loader2 size={15} className="animate-spin" /> Saving...</> : <><Save size={15} /> Update Password</>}
          </button>
        </form>
      </div>
    </div>
  );
}

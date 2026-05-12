'use client';

import { useState } from 'react';
import { MapPin, Shield, Volume2, VolumeX } from 'lucide-react';
import { useAuthStore } from '@/features/auth/store/authStore';
import { useSettingsStore } from '@/store/settingsStore';
import { api } from '@/lib/axios-instance';
import { cn } from '@/lib/utils';
import toast from 'react-hot-toast';

export default function UserPrivacySettings() {
  const { user, setUser } = useAuthStore();
  const { soundAlerts, setSoundAlerts } = useSettingsStore();
  const [locationSharing, setLocationSharing] = useState(user?.location_sharing_enabled ?? false);
  const [saving, setSaving] = useState(false);

  const toggleLocation = async () => {
    setSaving(true);
    try {
      const { data } = await api.put('/user/profile', { location_sharing_enabled: !locationSharing });
      setLocationSharing(!locationSharing);
      setUser(data.data);
      toast.success(`Location sharing ${!locationSharing ? 'enabled' : 'disabled'}`);
    } catch {
      toast.error('Failed to update');
    } finally {
      setSaving(false);
    }
  };

  const Toggle = ({ value, onChange, disabled }: { value: boolean; onChange: () => void; disabled?: boolean }) => (
    <button onClick={onChange} disabled={disabled}
      className={cn('relative w-11 h-6 rounded-full transition-colors disabled:opacity-50', value ? 'bg-blue-600' : 'bg-slate-200')}>
      <span className={cn('absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform', value && 'translate-x-5')} />
    </button>
  );

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
      <div className="px-6 py-4 border-b border-slate-100 bg-slate-50 flex items-center gap-3">
        <div className="w-8 h-8 bg-green-100 rounded-xl flex items-center justify-center">
          <MapPin size={16} className="text-green-600" />
        </div>
        <h2 className="font-bold text-slate-900">Privacy & Location</h2>
      </div>
      <div className="p-6 space-y-1 divide-y divide-slate-100">
        <div className="flex items-center justify-between py-4">
          <div className="flex items-center gap-3">
            <div className={cn('w-9 h-9 rounded-xl flex items-center justify-center', locationSharing ? 'bg-green-100' : 'bg-slate-100')}>
              <MapPin size={16} className={locationSharing ? 'text-green-600' : 'text-slate-400'} />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-800">Location Sharing</p>
              <p className="text-xs text-slate-500">Share GPS with MDRRMO during emergencies</p>
            </div>
          </div>
          <Toggle value={locationSharing} onChange={toggleLocation} disabled={saving} />
        </div>

        <div className="flex items-center justify-between py-4">
          <div className="flex items-center gap-3">
            <div className={cn('w-9 h-9 rounded-xl flex items-center justify-center', soundAlerts ? 'bg-green-100' : 'bg-slate-100')}>
              {soundAlerts ? <Volume2 size={16} className="text-green-600" /> : <VolumeX size={16} className="text-slate-400" />}
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-800">Alert Sounds</p>
              <p className="text-xs text-slate-500">Play sound on new notifications</p>
            </div>
          </div>
          <Toggle value={soundAlerts} onChange={() => { setSoundAlerts(!soundAlerts); toast.success(`Sounds ${!soundAlerts ? 'on' : 'off'}`); }} />
        </div>

        <div className="pt-4">
          <div className="p-4 bg-blue-50 rounded-xl border border-blue-100">
            <div className="flex items-start gap-2">
              <Shield size={14} className="text-blue-600 mt-0.5 flex-shrink-0" />
              <p className="text-xs text-blue-700">
                Your data is protected under <strong>RA 10173</strong> — Data Privacy Act of the Philippines.
                Location data is only used during active emergencies and is never shared with third parties.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

'use client';

import { useState, useRef } from 'react';
import { User, Save, Loader2, Shield, Camera, Trash2, Upload } from 'lucide-react';
import { useAuthStore } from '@/features/auth/store/authStore';
import { useSettingsStore } from '@/store/settingsStore';
import { api } from '@/lib/axios-instance';
import { getInitials } from '@/lib/utils';
import toast from 'react-hot-toast';

export default function AdminProfileSettings() {
  const { user, setUser } = useAuthStore();
  const { darkMode } = useSettingsStore();
  const [form, setForm] = useState({
    full_name: user?.full_name || '',
    email: user?.email || '',
    phone_number: user?.phone_number || '',
    address: user?.address || '',
  });
  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const cardBg      = darkMode ? '#161B22' : '#FFFFFF';
  const cardBorder  = darkMode ? '#30363D' : '#F1F5F9';
  const surfaceBg   = darkMode ? '#0D1117' : '#F8FAFC';
  const textPrimary = darkMode ? '#E6EDF3' : '#0F172A';
  const textMuted   = darkMode ? '#8B949E' : '#64748B';
  const inputStyle  = { backgroundColor: darkMode ? '#0D1117' : '#FFFFFF', borderColor: darkMode ? '#30363D' : '#E2E8F0', color: darkMode ? '#E6EDF3' : '#0F172A' };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.put('/user/profile', form);
      setUser(data.data);
      toast.success('Profile updated successfully!');
    } catch {
      toast.error('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) { toast.error('Image must be under 10MB'); return; }
    setPreview(URL.createObjectURL(file));
    const formData = new FormData();
    formData.append('photo', file);
    setUploadingAvatar(true);
    try {
      const { data } = await api.post('/user/avatar', formData);
      setUser(data.data);
      setPreview(null);
      toast.success('Profile photo updated!');
    } catch {
      setPreview(null);
      toast.error('Failed to upload photo');
    } finally {
      setUploadingAvatar(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const handleRemoveAvatar = async () => {
    setUploadingAvatar(true);
    try {
      const { data } = await api.delete('/user/avatar');
      setUser(data.data);
      toast.success('Profile photo removed');
    } catch {
      toast.error('Failed to remove photo');
    } finally {
      setUploadingAvatar(false);
    }
  };

  const avatarSrc = preview || user?.profile_photo_url;

  return (
    <div className="rounded-2xl border overflow-hidden" style={{ backgroundColor: cardBg, borderColor: cardBorder }}>
      <div className="px-6 py-4 border-b flex items-center gap-3" style={{ borderColor: cardBorder, backgroundColor: surfaceBg }}>
        <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ backgroundColor: darkMode ? '#1E3A5F' : '#DBEAFE' }}>
          <User size={16} style={{ color: '#2563EB' }} />
        </div>
        <h2 className="font-bold" style={{ color: textPrimary }}>Profile Information</h2>
      </div>

      <div className="p-6">
        {/* Avatar section */}
        <div className="flex items-center gap-4 mb-6 p-4 rounded-2xl" style={{ backgroundColor: surfaceBg, border: `1px solid ${cardBorder}` }}>
          {/* Avatar */}
          <div className="relative flex-shrink-0">
            <div className="w-16 h-16 bg-blue-600 rounded-2xl overflow-hidden flex items-center justify-center text-white text-2xl font-black">
              {avatarSrc
                ? <img src={avatarSrc} alt="Avatar" className="w-full h-full object-cover" />
                : getInitials(user?.full_name || 'A')
              }
            </div>
            {uploadingAvatar && (
              <div className="absolute inset-0 rounded-2xl bg-black/50 flex items-center justify-center">
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              </div>
            )}
            <button
              onClick={() => fileRef.current?.click()}
              disabled={uploadingAvatar}
              className="absolute -bottom-1.5 -right-1.5 w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center shadow-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
              title="Change photo"
            >
              <Camera size={11} className="text-white" />
            </button>
            <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/jpg,image/webp" className="hidden" onChange={handleFileChange} />
          </div>

          <div className="flex-1 min-w-0">
            <p className="font-bold text-lg truncate" style={{ color: textPrimary }}>{user?.full_name}</p>
            <p className="text-sm truncate" style={{ color: textMuted }}>{user?.email}</p>
            <span className="inline-flex items-center gap-1 mt-1.5 px-2.5 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-semibold">
              <Shield size={11} /> Administrator
            </span>
          </div>

          {/* Avatar action buttons */}
          <div className="flex flex-col gap-2 flex-shrink-0">
            <button
              onClick={() => fileRef.current?.click()}
              disabled={uploadingAvatar}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 text-white rounded-lg text-xs font-semibold hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              <Upload size={11} /> Upload
            </button>
            {user?.profile_photo_url && (
              <button
                onClick={handleRemoveAvatar}
                disabled={uploadingAvatar}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-red-50 text-red-600 border border-red-200 rounded-lg text-xs font-semibold hover:bg-red-100 transition-colors disabled:opacity-50"
              >
                <Trash2 size={11} /> Remove
              </button>
            )}
          </div>
        </div>

        <p className="text-xs mb-4" style={{ color: textMuted }}>JPG, PNG or WebP · Max 10MB</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { label: 'Full Name', key: 'full_name', type: 'text' },
              { label: 'Email Address', key: 'email', type: 'email' },
              { label: 'Phone Number', key: 'phone_number', type: 'tel' },
              { label: 'Office Address', key: 'address', type: 'text' },
            ].map(({ label, key, type }) => (
              <div key={key}>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: textMuted }}>{label}</label>
                <input type={type} value={form[key as keyof typeof form]}
                  onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                  className="w-full px-4 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  style={inputStyle} />
              </div>
            ))}
          </div>
          <button type="submit" disabled={saving}
            className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 disabled:opacity-50 transition-colors text-sm">
            {saving ? <><Loader2 size={15} className="animate-spin" /> Saving...</> : <><Save size={15} /> Save Changes</>}
          </button>
        </form>
      </div>
    </div>
  );
}

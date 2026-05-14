'use client';

import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { User, Save, MapPin, Mail, Camera, Trash2, Upload } from 'lucide-react';
import { useAuthStore } from '@/features/auth/store/authStore';
import { api } from '@/lib/axios-instance';
import { BARANGAYS } from '@/lib/constants';
import { getInitials } from '@/lib/utils';
import toast from 'react-hot-toast';

export default function UserProfilePage() {
  const { user, setUser } = useAuthStore();
  const [form, setForm] = useState({
    full_name: user?.full_name || '',
    phone_number: user?.phone_number || '',
    address: user?.address || '',
    barangay: user?.barangay || '',
  });
  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleSave = async (e: React.FormEvent) => {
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

    // Show preview immediately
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
    <div className="space-y-6 max-w-2xl">
      <h1 className="text-2xl font-black text-slate-900">My Profile</h1>

      {/* Avatar card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-blue-600 to-blue-800 rounded-2xl p-6 text-white"
      >
        <div className="flex items-center gap-5">
          {/* Avatar */}
          <div className="relative flex-shrink-0">
            <div className="w-20 h-20 rounded-2xl overflow-hidden bg-white/20 flex items-center justify-center text-2xl font-black border-2 border-white/30">
              {avatarSrc ? (
                <img src={avatarSrc} alt="Avatar" className="w-full h-full object-cover" />
              ) : (
                getInitials(user?.full_name || 'U')
              )}
            </div>
            {uploadingAvatar && (
              <div className="absolute inset-0 rounded-2xl bg-black/50 flex items-center justify-center">
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              </div>
            )}
            {/* Camera button */}
            <button
              onClick={() => fileRef.current?.click()}
              disabled={uploadingAvatar}
              className="absolute -bottom-2 -right-2 w-7 h-7 bg-white rounded-full flex items-center justify-center shadow-lg hover:bg-blue-50 transition-colors disabled:opacity-50"
              title="Change photo"
            >
              <Camera size={13} className="text-blue-600" />
            </button>
            <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/jpg,image/webp" className="hidden" onChange={handleFileChange} />
          </div>

          <div className="flex-1 min-w-0">
            <p className="text-xl font-black truncate">{user?.full_name}</p>
            <div className="flex items-center gap-2 text-blue-200 text-sm mt-1">
              <MapPin size={14} />
              {user?.barangay}, Santo Domingo
            </div>
            <div className="flex items-center gap-2 text-blue-200 text-sm">
              <Mail size={14} />
              {user?.email}
            </div>
          </div>

          {/* Avatar actions */}
          <div className="flex flex-col gap-2 flex-shrink-0">
            <button
              onClick={() => fileRef.current?.click()}
              disabled={uploadingAvatar}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-white/20 hover:bg-white/30 rounded-lg text-xs font-semibold transition-colors disabled:opacity-50"
            >
              <Upload size={12} /> Upload
            </button>
            {user?.profile_photo_url && (
              <button
                onClick={handleRemoveAvatar}
                disabled={uploadingAvatar}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-red-500/30 hover:bg-red-500/50 rounded-lg text-xs font-semibold transition-colors disabled:opacity-50"
              >
                <Trash2 size={12} /> Remove
              </button>
            )}
          </div>
        </div>
        <p className="text-blue-200 text-xs mt-3">JPG, PNG or WebP · Max 10MB</p>
      </motion.div>

      {/* Edit form */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6"
      >
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
            <User size={20} className="text-blue-600" />
          </div>
          <h2 className="font-bold text-slate-900">Edit Profile</h2>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Full Name</label>
            <input
              type="text"
              value={form.full_name}
              onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Phone Number</label>
            <input
              type="tel"
              value={form.phone_number}
              onChange={(e) => setForm({ ...form, phone_number: e.target.value })}
              className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Barangay</label>
            <select
              value={form.barangay}
              onChange={(e) => setForm({ ...form, barangay: e.target.value })}
              className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select Barangay</option>
              {BARANGAYS.map((b) => (
                <option key={b} value={b}>{b}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Street Address</label>
            <input
              type="text"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 disabled:opacity-50 transition-colors"
          >
            <Save size={16} />
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      </motion.div>
    </div>
  );
}

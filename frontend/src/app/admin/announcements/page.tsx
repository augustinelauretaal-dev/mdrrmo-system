'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Radio, Plus, Send, Trash2 } from 'lucide-react';
import { announcementService, CreateAnnouncementPayload } from '@/features/announcements/services/announcementService';
import { Announcement } from '@/types/common.types';
import { formatRelative } from '@/lib/formatters';
import toast from 'react-hot-toast';

const priorityColors: Record<string, string> = {
  low: 'bg-slate-100 text-slate-600',
  medium: 'bg-blue-100 text-blue-700',
  high: 'bg-orange-100 text-orange-700',
  critical: 'bg-red-100 text-red-700',
};

export default function AnnouncementsPage() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState<CreateAnnouncementPayload>({
    title: '', message: '', priority: 'medium', type: 'general',
  });

  const fetchAnnouncements = async () => {
    setLoading(true);
    try {
      const data = await announcementService.getAll();
      setAnnouncements(data.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAnnouncements(); }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const created = await announcementService.create(form);
      setAnnouncements((prev) => [created, ...prev]);
      setShowForm(false);
      setForm({ title: '', message: '', priority: 'medium', type: 'general' });
      toast.success('Announcement created!');
    } catch {
      toast.error('Failed to create announcement');
    } finally {
      setSubmitting(false);
    }
  };

  const handleBroadcast = async (id: number) => {
    try {
      await announcementService.broadcast(id);
      toast.success('Broadcasted to all citizens!');
    } catch {
      toast.error('Failed to broadcast');
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await announcementService.delete(id);
      setAnnouncements((prev) => prev.filter((a) => a.id !== id));
      toast.success('Announcement deleted');
    } catch {
      toast.error('Failed to delete');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-slate-900">Announcements</h1>
          <p className="text-slate-500 text-sm mt-1">{announcements.length} announcements</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors">
          <Plus size={16} /> New Announcement
        </button>
      </div>

      {showForm && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
          <h2 className="font-bold text-slate-900 mb-4">Create Announcement</h2>
          <form onSubmit={handleCreate} className="space-y-4">
            <input type="text" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Announcement title" required className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            <textarea value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="Announcement message..." required rows={4} className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" />
            <div className="grid grid-cols-2 gap-4">
              <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value as CreateAnnouncementPayload['priority'] })} className="px-4 py-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option value="low">Low Priority</option>
                <option value="medium">Medium Priority</option>
                <option value="high">High Priority</option>
                <option value="critical">Critical</option>
              </select>
              <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as CreateAnnouncementPayload['type'] })} className="px-4 py-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option value="general">General</option>
                <option value="weather_alert">Weather Alert</option>
                <option value="evacuation">Evacuation</option>
                <option value="emergency">Emergency</option>
                <option value="all_clear">All Clear</option>
              </select>
            </div>
            <div className="flex gap-3">
              <button type="submit" disabled={submitting} className="flex-1 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 disabled:opacity-50 transition-colors">
                {submitting ? 'Creating...' : 'Create & Publish'}
              </button>
              <button type="button" onClick={() => setShowForm(false)} className="px-6 py-3 bg-slate-100 text-slate-700 rounded-xl font-semibold hover:bg-slate-200 transition-colors">Cancel</button>
            </div>
          </form>
        </motion.div>
      )}

      <div className="space-y-4">
        {loading ? (
          Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-28 bg-slate-100 rounded-2xl animate-pulse" />)
        ) : announcements.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-100 p-10 text-center text-slate-400">No announcements yet</div>
        ) : (
          announcements.map((ann) => (
            <motion.div key={ann.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Radio size={18} className="text-blue-600" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <p className="font-bold text-slate-900">{ann.title}</p>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${priorityColors[ann.priority]}`}>{ann.priority}</span>
                      <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-600 capitalize">{ann.type.replace(/_/g, ' ')}</span>
                    </div>
                    <p className="text-sm text-slate-600">{ann.message}</p>
                    <p className="text-xs text-slate-400 mt-2">{formatRelative(ann.created_at)}</p>
                  </div>
                </div>
                <div className="flex gap-2 flex-shrink-0">
                  <button onClick={() => handleBroadcast(ann.id)} className="flex items-center gap-1.5 px-3 py-2 bg-orange-100 text-orange-700 rounded-xl text-xs font-semibold hover:bg-orange-200 transition-colors">
                    <Send size={13} /> Broadcast
                  </button>
                  <button onClick={() => handleDelete(ann.id)} className="p-2 bg-red-50 text-red-500 rounded-xl hover:bg-red-100 transition-colors">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}

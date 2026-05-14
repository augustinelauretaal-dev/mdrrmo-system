'use client';

import { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Radio, Plus, Send, Trash2, X, Megaphone, AlertTriangle, CloudRain, Home, CheckCircle, FileText } from 'lucide-react';
import { announcementService, CreateAnnouncementPayload } from '@/features/announcements/services/announcementService';
import { Announcement } from '@/types/common.types';
import { formatRelative } from '@/lib/formatters';
import { useSettingsStore } from '@/store/settingsStore';
import toast from 'react-hot-toast';

const PRIORITY_STYLES = {
  low:      { light: { bg: '#F8FAFC', text: '#475569', border: '#E2E8F0' }, dark: { bg: '#1A2235', text: '#94A3B8', border: '#1E2D45' }, label: 'Low' },
  medium:   { light: { bg: '#EFF6FF', text: '#1D4ED8', border: '#BFDBFE' }, dark: { bg: '#0F2040', text: '#60A5FA', border: '#1E2D45' }, label: 'Medium' },
  high:     { light: { bg: '#FFF7ED', text: '#C2410C', border: '#FED7AA' }, dark: { bg: '#1C0E00', text: '#FB923C', border: '#2A1500' }, label: 'High' },
  critical: { light: { bg: '#FEF2F2', text: '#B91C1C', border: '#FECACA' }, dark: { bg: '#200A0A', text: '#F87171', border: '#2A0A0A' }, label: 'Critical' },
};

const TYPE_CONFIG: Record<string, { icon: React.ElementType; light: { bg: string; text: string; border: string }; dark: { bg: string; text: string; border: string }; label: string }> = {
  general:       { icon: FileText,      light: { bg: '#F8FAFC', text: '#475569', border: '#E2E8F0' }, dark: { bg: '#1A2235', text: '#94A3B8', border: '#1E2D45' }, label: 'General' },
  weather_alert: { icon: CloudRain,     light: { bg: '#EFF6FF', text: '#1D4ED8', border: '#BFDBFE' }, dark: { bg: '#0F2040', text: '#60A5FA', border: '#1E2D45' }, label: 'Weather Alert' },
  evacuation:    { icon: Home,          light: { bg: '#FFF7ED', text: '#C2410C', border: '#FED7AA' }, dark: { bg: '#1C0E00', text: '#FB923C', border: '#2A1500' }, label: 'Evacuation' },
  emergency:     { icon: AlertTriangle, light: { bg: '#FEF2F2', text: '#B91C1C', border: '#FECACA' }, dark: { bg: '#200A0A', text: '#F87171', border: '#2A0A0A' }, label: 'Emergency' },
  all_clear:     { icon: CheckCircle,   light: { bg: '#ECFDF5', text: '#065F46', border: '#A7F3D0' }, dark: { bg: '#071A10', text: '#34D399', border: '#0D2E1A' }, label: 'All Clear' },
};

const EMPTY_FORM: CreateAnnouncementPayload = { title: '', message: '', priority: 'medium', type: 'general' };

export default function AnnouncementsPage() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading]     = useState(true);
  const [showForm, setShowForm]   = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm]           = useState<CreateAnnouncementPayload>(EMPTY_FORM);
  const formRef                   = useRef<HTMLDivElement>(null);
  const { darkMode } = useSettingsStore();

  const cardBg      = darkMode ? '#111827' : '#FFFFFF';
  const cardBorder  = darkMode ? '#1E2D45' : '#F1F5F9';
  const surfaceBg   = darkMode ? '#0A0F1E' : '#F8FAFC';
  const textPrimary = darkMode ? '#F1F5F9' : '#0F172A';
  const textMuted   = darkMode ? '#64748B' : '#64748B';
  const inputStyle  = { backgroundColor: darkMode ? '#0D1424' : '#FFFFFF', borderColor: darkMode ? '#1E2D45' : '#E2E8F0', color: darkMode ? '#E2E8F0' : '#0F172A' };
  const inputCls    = 'w-full px-4 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all';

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

  const closeForm = () => { setShowForm(false); setForm(EMPTY_FORM); };

  // Esc to close, Enter to submit
  useEffect(() => {
    if (!showForm) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { closeForm(); return; }
      if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && !submitting) {
        document.getElementById('announcement-submit')?.click();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [showForm, submitting]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const created = await announcementService.create(form);
      setAnnouncements((prev) => [created, ...prev]);
      closeForm();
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
    if (!confirm('Delete this announcement?')) return;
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

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black" style={{ color: textPrimary }}>Announcements</h1>
          <p className="text-sm mt-1" style={{ color: textMuted }}>{announcements.length} announcements</p>
        </div>
        <button onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors shadow-md shadow-blue-600/20">
          <Plus size={16} /> New Announcement
        </button>
      </div>

      {/* List */}
      <div className="space-y-3">
        {loading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-28 rounded-2xl animate-pulse"
              style={{ backgroundColor: darkMode ? '#1A2235' : '#F1F5F9' }} />
          ))
        ) : announcements.length === 0 ? (
          <div className="rounded-2xl border p-16 text-center flex flex-col items-center gap-3"
            style={{ backgroundColor: cardBg, borderColor: cardBorder }}>
            <Megaphone size={40} style={{ color: darkMode ? '#1E2D45' : '#E2E8F0' }} />
            <p className="font-medium" style={{ color: textMuted }}>No announcements yet</p>
            <button onClick={() => setShowForm(true)}
              className="px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors">
              Create First Announcement
            </button>
          </div>
        ) : (
          announcements.map((ann) => {
            const pStyle = (PRIORITY_STYLES[ann.priority] ?? PRIORITY_STYLES.medium)[darkMode ? 'dark' : 'light'];
            const tConfig = TYPE_CONFIG[ann.type] ?? TYPE_CONFIG.general;
            const tStyle = tConfig[darkMode ? 'dark' : 'light'];
            const TypeIcon = tConfig.icon;
            return (
              <motion.div key={ann.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                className="rounded-2xl border p-5 transition-shadow hover:shadow-md"
                style={{ backgroundColor: cardBg, borderColor: cardBorder,
                  boxShadow: darkMode ? '0 1px 4px rgba(0,0,0,0.4)' : '0 1px 3px rgba(0,0,0,0.06)' }}>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 border"
                      style={{ backgroundColor: tStyle.bg, borderColor: tStyle.border }}>
                      <TypeIcon size={18} style={{ color: tStyle.text }} />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1.5">
                        <p className="font-bold" style={{ color: textPrimary }}>{ann.title}</p>
                        <span className="inline-flex px-2 py-0.5 rounded-full text-xs font-semibold border"
                          style={{ backgroundColor: pStyle.bg, color: pStyle.text, borderColor: pStyle.border }}>
                          {(PRIORITY_STYLES[ann.priority] ?? PRIORITY_STYLES.medium).label}
                        </span>
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold border"
                          style={{ backgroundColor: tStyle.bg, color: tStyle.text, borderColor: tStyle.border }}>
                          <TypeIcon size={10} />
                          {tConfig.label}
                        </span>
                      </div>
                      <p className="text-sm leading-relaxed" style={{ color: textMuted }}>{ann.message}</p>
                      <p className="text-xs mt-2" style={{ color: darkMode ? '#475569' : '#94A3B8' }}>
                        {formatRelative(ann.created_at)}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2 flex-shrink-0">
                    <button onClick={() => handleBroadcast(ann.id)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors hover:opacity-90"
                      style={{ backgroundColor: darkMode ? '#1C0E00' : '#FFF7ED', color: darkMode ? '#FB923C' : '#C2410C', borderColor: darkMode ? '#2A1500' : '#FED7AA' }}>
                      <Send size={12} /> Broadcast
                    </button>
                    <button onClick={() => handleDelete(ann.id)}
                      className="p-1.5 rounded-xl border transition-colors hover:opacity-90"
                      style={{ backgroundColor: darkMode ? '#200A0A' : '#FEF2F2', color: darkMode ? '#F87171' : '#DC2626', borderColor: darkMode ? '#2A0A0A' : '#FECACA' }}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })
        )}
      </div>

      {/* Modal */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ backgroundColor: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }}
            onClick={closeForm}
          >
            <motion.div
              ref={formRef}
              initial={{ opacity: 0, scale: 0.95, y: 16 }}
              animate={{ opacity: 1, scale: 1,    y: 0  }}
              exit={{    opacity: 0, scale: 0.95, y: 16 }}
              transition={{ type: 'spring', stiffness: 350, damping: 30 }}
              className="w-full max-w-lg rounded-2xl border shadow-2xl overflow-hidden"
              style={{ backgroundColor: cardBg, borderColor: cardBorder }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal header */}
              <div className="flex items-center justify-between px-6 py-4 border-b"
                style={{ borderColor: cardBorder, backgroundColor: surfaceBg }}>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center shadow-md">
                    <Megaphone size={17} className="text-white" />
                  </div>
                  <div>
                    <h2 className="text-base font-black" style={{ color: textPrimary }}>New Announcement</h2>
                    <p className="text-xs" style={{ color: textMuted }}>Broadcast to all citizens</p>
                  </div>
                </div>
                <button onClick={closeForm}
                  className="w-8 h-8 flex items-center justify-center rounded-xl transition-colors"
                  style={{ backgroundColor: darkMode ? '#1A2235' : '#F1F5F9', color: textMuted }}>
                  <X size={16} />
                </button>
              </div>

              {/* Form */}
              <form onSubmit={handleCreate} className="p-6 space-y-4">

                {/* Title */}
                <div>
                  <label className="block text-xs font-semibold mb-1.5" style={{ color: textMuted }}>
                    Title <span className="text-red-500">*</span>
                  </label>
                  <input type="text" value={form.title} required autoFocus
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="e.g. Flood Advisory — Barangay Poblacion"
                    className={inputCls} style={inputStyle} />
                </div>

                {/* Message */}
                <div>
                  <label className="block text-xs font-semibold mb-1.5" style={{ color: textMuted }}>
                    Message <span className="text-red-500">*</span>
                  </label>
                  <textarea value={form.message} required rows={4}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder="Write the full announcement message here..."
                    className={inputCls} style={{ ...inputStyle, resize: 'none' }} />
                </div>

                {/* Priority */}
                <div>
                  <label className="block text-xs font-semibold mb-2" style={{ color: textMuted }}>Priority</label>
                  <div className="grid grid-cols-4 gap-2">
                    {(Object.entries(PRIORITY_STYLES) as [string, typeof PRIORITY_STYLES.low][]).map(([key, val]) => {
                      const active = form.priority === key;
                      const s = val[darkMode ? 'dark' : 'light'];
                      return (
                        <button key={key} type="button"
                          onClick={() => setForm({ ...form, priority: key as CreateAnnouncementPayload['priority'] })}
                          className="py-2 rounded-xl border text-xs font-semibold transition-all"
                          style={{
                            backgroundColor: active ? s.bg : (darkMode ? '#0A0F1E' : '#F8FAFC'),
                            borderColor: active ? s.border : (darkMode ? '#1E2D45' : '#E2E8F0'),
                            color: active ? s.text : textMuted,
                            boxShadow: active ? `0 0 0 2px ${s.border}` : undefined,
                          }}>
                          {val.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Type */}
                <div>
                  <label className="block text-xs font-semibold mb-2" style={{ color: textMuted }}>Type</label>
                  <div className="grid grid-cols-3 gap-2">
                    {(Object.entries(TYPE_CONFIG) as [string, typeof TYPE_CONFIG.general][]).map(([key, cfg]) => {
                      const active = form.type === key;
                      const s = cfg[darkMode ? 'dark' : 'light'];
                      const Icon = cfg.icon;
                      return (
                        <button key={key} type="button"
                          onClick={() => setForm({ ...form, type: key as CreateAnnouncementPayload['type'] })}
                          className="flex items-center justify-center gap-1.5 py-2 rounded-xl border text-xs font-semibold transition-all"
                          style={{
                            backgroundColor: active ? s.bg : (darkMode ? '#0A0F1E' : '#F8FAFC'),
                            borderColor: active ? s.border : (darkMode ? '#1E2D45' : '#E2E8F0'),
                            color: active ? s.text : textMuted,
                            boxShadow: active ? `0 0 0 2px ${s.border}` : undefined,
                          }}>
                          <Icon size={12} /> {cfg.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Footer */}
                <div className="flex gap-3 pt-1">
                  <button id="announcement-submit" type="submit" disabled={submitting}
                    className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 disabled:opacity-50 transition-colors text-sm shadow-md shadow-blue-600/20">
                    {submitting ? (
                      <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Creating...</>
                    ) : (
                      <><Megaphone size={15} /> Create & Publish</>
                    )}
                  </button>
                  <button type="button" onClick={closeForm}
                    className="px-5 py-2.5 rounded-xl font-semibold transition-colors text-sm border"
                    style={{ backgroundColor: darkMode ? '#1A2235' : '#F8FAFC', color: textMuted, borderColor: darkMode ? '#1E2D45' : '#E2E8F0' }}>
                    Cancel
                  </button>
                </div>

              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

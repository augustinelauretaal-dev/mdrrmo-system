'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Star, Plus, X, Edit2, Trash2, Eye, EyeOff,
  Newspaper, Calendar, Sparkles, GripVertical, Globe
} from 'lucide-react';
import { Highlight } from '@/types/highlight.types';
import { highlightService } from '@/features/highlights/services/highlightService';
import { useSettingsStore } from '@/store/settingsStore';
import { formatRelative } from '@/lib/formatters';
import toast from 'react-hot-toast';

const CATEGORIES = [
  { value: 'highlight', label: 'Highlight',  icon: Sparkles,  color: '#7C3AED', bg: '#F5F3FF', border: '#DDD6FE', darkBg: '#130A2A', darkBorder: '#1E1040' },
  { value: 'news',      label: 'News',        icon: Newspaper, color: '#0369A1', bg: '#F0F9FF', border: '#BAE6FD', darkBg: '#071828', darkBorder: '#0C2A40' },
  { value: 'event',     label: 'Event',       icon: Calendar,  color: '#B45309', bg: '#FFFBEB', border: '#FDE68A', darkBg: '#1C1500', darkBorder: '#2A1F00' },
] as const;

const ICON_OPTIONS = [
  'star', 'shield', 'zap', 'heart', 'award', 'flag', 'bell',
  'check-circle', 'alert-triangle', 'info', 'users', 'map-pin',
];

const COLOR_OPTIONS = [
  '#2563EB', '#7C3AED', '#059669', '#DC2626', '#D97706',
  '#0891B2', '#DB2777', '#65A30D', '#EA580C', '#0F172A',
];

const emptyForm = {
  title: '', category: 'highlight' as Highlight['category'],
  description: '', content: '', icon: 'star', color: '#2563EB',
  is_featured: false, sort_order: 0,
};

export default function HighlightsAdminPage() {
  const [items, setItems]         = useState<Highlight[]>([]);
  const [loading, setLoading]     = useState(true);
  const [showForm, setShowForm]   = useState(false);
  const [editing, setEditing]     = useState<Highlight | null>(null);
  const [form, setForm]           = useState(emptyForm);
  const [saving, setSaving]       = useState(false);
  const [filterCat, setFilterCat] = useState<string>('all');
  const { darkMode } = useSettingsStore();

  const cardBg      = darkMode ? '#111827' : '#FFFFFF';
  const cardBorder  = darkMode ? '#1E2D45' : '#F1F5F9';
  const textPrimary = darkMode ? '#F1F5F9' : '#0F172A';
  const textMuted   = darkMode ? '#64748B' : '#64748B';
  const surfaceBg   = darkMode ? '#0A0F1E' : '#F8FAFC';
  const inputCls    = `w-full px-3 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all`;
  const inputStyle  = { backgroundColor: cardBg, borderColor: cardBorder, color: textPrimary };

  const fetch = async () => {
    setLoading(true);
    try { setItems(await highlightService.getAll()); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetch(); }, []);

  const openAdd = () => {
    setEditing(null);
    // Auto-pick the first available sort_order slot
    const taken = new Set(items.map((i) => i.sort_order));
    let next = 0;
    while (taken.has(next)) next++;
    setForm({ ...emptyForm, sort_order: next });
    setShowForm(true);
  };
  const openEdit = (h: Highlight) => {
    setEditing(h);
    setForm({
      title: h.title, category: h.category, description: h.description,
      content: h.content || '', icon: h.icon, color: h.color,
      is_featured: h.is_featured, sort_order: h.sort_order,
    });
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        const updated = await highlightService.update(editing.id, form);
        setItems((p) => p.map((i) => i.id === updated.id ? updated : i));
        toast.success('Updated successfully');
      } else {
        const created = await highlightService.create(form);
        setItems((p) => [created, ...p]);
        toast.success('Created successfully');
      }
      closeForm();
    } catch { toast.error('Failed to save'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this item?')) return;
    try {
      await highlightService.delete(id);
      setItems((p) => p.filter((i) => i.id !== id));
      toast.success('Deleted');
    } catch { toast.error('Failed to delete'); }
  };

  const handleToggle = async (h: Highlight) => {
    try {
      const updated = await highlightService.toggleActive(h.id);
      setItems((p) => p.map((i) => i.id === updated.id ? updated : i));
      toast.success(updated.is_active ? 'Published' : 'Unpublished');
    } catch { toast.error('Failed to toggle'); }
  };

  const closeForm = () => setShowForm(false);

  // Escape key closes modal
  useEffect(() => {
    if (!showForm) return;
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') closeForm(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [showForm]);
  const filtered = filterCat === 'all' ? items : items.filter((i) => i.category === filterCat);
  const counts = { all: items.length, ...Object.fromEntries(CATEGORIES.map((c) => [c.value, items.filter((i) => i.category === c.value).length])) };

  return (
    <div className="space-y-6">

      {/* ── Header ── */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Globe size={18} style={{ color: '#2563EB' }} />
            <span className="text-xs font-bold tracking-widest uppercase" style={{ color: '#2563EB' }}>
              Manage Website
            </span>
          </div>
          <h1 className="text-2xl font-black" style={{ color: textPrimary }}>News & Highlights</h1>
          <p className="text-sm mt-1" style={{ color: textMuted }}>
            Manage content displayed on the public landing page
          </p>
        </div>
        <button onClick={openAdd}
          className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors shadow-lg shadow-blue-600/20 flex-shrink-0">
          <Plus size={16} /> Add Item
        </button>
      </div>

      {/* ── Stats row ── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {(darkMode ? [
          { label: 'Total',       value: items.length,                              color: '#60A5FA', bg: '#0F2040', border: '#1E2D45' },
          { label: 'Published',   value: items.filter((i) => i.is_active).length,   color: '#34D399', bg: '#071A10', border: '#0D2E1A' },
          { label: 'Featured',    value: items.filter((i) => i.is_featured).length, color: '#A78BFA', bg: '#130A2A', border: '#1E1040' },
          { label: 'Unpublished', value: items.filter((i) => !i.is_active).length,  color: '#F87171', bg: '#200A0A', border: '#2A0A0A' },
        ] : [
          { label: 'Total',       value: items.length,                              color: '#1D4ED8', bg: '#EFF6FF', border: '#BFDBFE' },
          { label: 'Published',   value: items.filter((i) => i.is_active).length,   color: '#059669', bg: '#ECFDF5', border: '#A7F3D0' },
          { label: 'Featured',    value: items.filter((i) => i.is_featured).length, color: '#7C3AED', bg: '#F5F3FF', border: '#DDD6FE' },
          { label: 'Unpublished', value: items.filter((i) => !i.is_active).length,  color: '#DC2626', bg: '#FEF2F2', border: '#FECACA' },
        ]).map((s) => (
          <div key={s.label} className="p-4 rounded-2xl border"
            style={{ backgroundColor: s.bg, borderColor: s.border, color: s.color }}>
            <p className="text-xs font-semibold uppercase tracking-wide opacity-80">{s.label}</p>
            <p className="text-2xl font-black mt-1">{s.value}</p>
          </div>
        ))}
      </div>

      {/* ── Category filter tabs ── */}
      <div className="flex items-center gap-2 flex-wrap">
        {[{ value: 'all', label: 'All', icon: Star }, ...CATEGORIES].map((cat) => {
          const Icon = cat.icon;
          const active = filterCat === cat.value;
          return (
            <button key={cat.value} onClick={() => setFilterCat(cat.value)}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-semibold border transition-all"
              style={{
                backgroundColor: active ? '#2563EB' : cardBg,
                borderColor: active ? '#2563EB' : cardBorder,
                color: active ? '#FFFFFF' : textMuted,
              }}>
              <Icon size={14} />
              {cat.label}
              <span className="ml-1 text-xs opacity-70">
                ({counts[cat.value as keyof typeof counts] ?? 0})
              </span>
            </button>
          );
        })}
      </div>

      {/* ── Items grid ── */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-48 rounded-2xl animate-pulse"
              style={{ backgroundColor: darkMode ? '#1C2333' : '#F1F5F9' }} />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border p-16 text-center"
          style={{ backgroundColor: cardBg, borderColor: cardBorder }}>
          <Sparkles size={40} style={{ color: darkMode ? '#30363D' : '#E2E8F0' }} className="mx-auto mb-3" />
          <p className="font-medium" style={{ color: textMuted }}>No items yet</p>
          <button onClick={openAdd}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors">
            Add First Item
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((item) => {
            const cat = CATEGORIES.find((c) => c.value === item.category) ?? CATEGORIES[0];
            const CatIcon = cat.icon;
            return (
              <motion.div key={item.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                className="rounded-2xl border overflow-hidden transition-all hover:shadow-md"
                style={{ backgroundColor: cardBg, borderColor: cardBorder }}>

                {/* Color accent bar */}
                <div className="h-1.5" style={{ backgroundColor: item.color }} />

                <div className="p-5">
                  {/* Top row */}
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                        style={{
                          backgroundColor: darkMode ? cat.darkBg : cat.bg,
                          border: `1px solid ${darkMode ? cat.darkBorder : cat.border}`,
                        }}>
                        <CatIcon size={16} style={{ color: cat.color }} />
                      </div>
                      <div>
                        <span className="text-xs font-bold uppercase tracking-wide" style={{ color: cat.color }}>
                          {cat.label}
                        </span>
                        {item.is_featured && (
                          <span className="ml-2 text-xs px-1.5 py-0.5 rounded-full bg-yellow-100 text-yellow-700 font-semibold">
                            Featured
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className={`w-2 h-2 rounded-full flex-shrink-0 ${item.is_active ? 'bg-green-500' : 'bg-slate-300'}`} />
                      <span className="text-xs font-medium" style={{ color: item.is_active ? '#059669' : textMuted }}>
                        {item.is_active ? 'Live' : 'Draft'}
                      </span>
                    </div>
                  </div>

                  {/* Title & description */}
                  <p className="font-bold text-sm leading-snug mb-1.5" style={{ color: textPrimary }}>
                    {item.title}
                  </p>
                  <p className="text-xs leading-relaxed line-clamp-2" style={{ color: textMuted }}>
                    {item.description}
                  </p>

                  {/* Meta */}
                  <p className="text-xs mt-3" style={{ color: darkMode ? '#6E7681' : '#94A3B8' }}>
                    {item.author?.full_name && `By ${item.author.full_name} · `}
                    {formatRelative(item.created_at)}
                  </p>

                  {/* Actions */}
                  <div className="flex items-center gap-2 mt-4 pt-3 border-t"
                    style={{ borderColor: cardBorder }}>
                    <button onClick={() => handleToggle(item)}
                      className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors"
                      style={{
                        backgroundColor: item.is_active ? (darkMode ? '#071A10' : '#ECFDF5') : (darkMode ? '#1A2235' : '#F8FAFC'),
                        color: item.is_active ? '#34D399' : textMuted,
                      }}>
                      {item.is_active ? <Eye size={12} /> : <EyeOff size={12} />}
                      {item.is_active ? 'Published' : 'Publish'}
                    </button>
                    <button onClick={() => openEdit(item)}
                      className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors"
                      style={{ backgroundColor: darkMode ? '#1A2235' : '#F1F5F9', color: darkMode ? '#CBD5E1' : '#374151' }}>
                      <Edit2 size={12} /> Edit
                    </button>
                    <button onClick={() => handleDelete(item.id)}
                      className="flex items-center gap-1 px-2.5 py-1.5 bg-red-50 text-red-600 rounded-lg text-xs font-semibold hover:bg-red-100 transition-colors ml-auto">
                      <Trash2 size={12} /> Delete
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* ── Add / Edit Modal ── */}
      <AnimatePresence>
        {showForm && (
          <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4"
            onClick={closeForm}>
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-xl rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
              style={{ backgroundColor: cardBg }}
              onClick={(e) => e.stopPropagation()}>

              {/* Modal header */}
              <div className="flex items-center justify-between px-6 py-4 border-b flex-shrink-0"
                style={{ borderColor: cardBorder, backgroundColor: surfaceBg }}>
                <div>
                  <h3 className="text-base font-bold" style={{ color: textPrimary }}>
                    {editing ? 'Edit Item' : 'Add News / Highlight'}
                  </h3>
                  <p className="text-xs mt-0.5" style={{ color: textMuted }}>
                    This will appear on the public landing page
                  </p>
                </div>
                <button onClick={closeForm}
                  className="p-1.5 rounded-lg transition-colors hover:bg-slate-100"
                  style={{ color: textMuted }}>
                  <X size={18} />
                </button>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-4">

                {/* Category */}
                <div>
                  <label className="block text-xs font-semibold mb-2" style={{ color: textMuted }}>Category</label>
                  <div className="flex gap-2">
                    {CATEGORIES.map((cat) => {
                      const Icon = cat.icon;
                      const active = form.category === cat.value;
                      return (
                        <button key={cat.value} type="button"
                          onClick={() => setForm((f) => ({ ...f, category: cat.value }))}
                          className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl border text-xs font-semibold transition-all"
                          style={{
                            backgroundColor: active ? cat.bg : cardBg,
                            borderColor: active ? cat.color : cardBorder,
                            color: active ? cat.color : textMuted,
                          }}>
                          <Icon size={13} /> {cat.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Title */}
                <div>
                  <label className="block text-xs font-semibold mb-1.5" style={{ color: textMuted }}>Title *</label>
                  <input type="text" required value={form.title}
                    onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                    placeholder="e.g. MDRRMO Conducts Flood Drill in Barangay Cama Juan"
                    className={inputCls} style={inputStyle} />
                </div>

                {/* Description */}
                <div>
                  <label className="block text-xs font-semibold mb-1.5" style={{ color: textMuted }}>
                    Short Description * <span className="font-normal opacity-60">(shown on card)</span>
                  </label>
                  <textarea required value={form.description} rows={3}
                    onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                    placeholder="Brief summary visible on the landing page..."
                    className={inputCls} style={{ ...inputStyle, resize: 'none' }} />
                </div>

                {/* Full content */}
                <div>
                  <label className="block text-xs font-semibold mb-1.5" style={{ color: textMuted }}>
                    Full Content <span className="font-normal opacity-60">(optional)</span>
                  </label>
                  <textarea value={form.content} rows={4}
                    onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))}
                    placeholder="Full article or details..."
                    className={inputCls} style={{ ...inputStyle, resize: 'none' }} />
                </div>

                {/* Color + Icon row */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold mb-1.5" style={{ color: textMuted }}>Accent Color</label>
                    <div className="flex flex-wrap gap-2">
                      {COLOR_OPTIONS.map((c) => (
                        <button key={c} type="button" onClick={() => setForm((f) => ({ ...f, color: c }))}
                          className="w-7 h-7 rounded-lg border-2 transition-transform hover:scale-110"
                          style={{ backgroundColor: c, borderColor: form.color === c ? '#0F172A' : 'transparent' }} />
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1.5" style={{ color: textMuted }}>
                      Sort Order
                      <span className="font-normal opacity-60 ml-1">(position in list)</span>
                    </label>
                    {(() => {
                      // Numbers already taken by other items (exclude the one being edited)
                      const taken = new Set(
                        items
                          .filter((i) => i.id !== editing?.id)
                          .map((i) => i.sort_order)
                      );
                      // Offer 0 … max(50, items.length + 10) so there's always room to grow
                      const maxSlot = Math.max(50, items.length + 10);
                      const available = Array.from({ length: maxSlot + 1 }, (_, n) => n)
                        .filter((n) => !taken.has(n));
                      return (
                        <select
                          value={form.sort_order}
                          onChange={(e) => setForm((f) => ({ ...f, sort_order: parseInt(e.target.value) }))}
                          className={inputCls}
                          style={inputStyle}
                        >
                          {available.map((n) => (
                            <option key={n} value={n}>
                              {n === 0 ? `0 — First` : `${n}`}
                            </option>
                          ))}
                          {/* Always include current value even if somehow taken */}
                          {taken.has(form.sort_order) && (
                            <option value={form.sort_order}>{form.sort_order} (current)</option>
                          )}
                        </select>
                      );
                    })()}
                  </div>
                </div>

                {/* Featured toggle */}
                <div className="flex items-center justify-between p-3 rounded-xl border"
                  style={{ borderColor: cardBorder, backgroundColor: surfaceBg }}>
                  <div>
                    <p className="text-sm font-semibold" style={{ color: textPrimary }}>Featured Item</p>
                    <p className="text-xs" style={{ color: textMuted }}>Pinned at the top of the highlights section</p>
                  </div>
                  <button type="button" onClick={() => setForm((f) => ({ ...f, is_featured: !f.is_featured }))}
                    className="relative w-11 h-6 rounded-full transition-colors flex-shrink-0"
                    style={{ backgroundColor: form.is_featured ? '#2563EB' : (darkMode ? '#30363D' : '#E2E8F0') }}>
                    <span className="absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform"
                      style={{ transform: form.is_featured ? 'translateX(20px)' : 'translateX(0)' }} />
                  </button>
                </div>

                {/* Footer buttons */}
                <div className="flex gap-3 pt-2">
                  <button type="submit" disabled={saving}
                    className="flex-1 py-2.5 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 disabled:opacity-50 transition-colors text-sm">
                    {saving ? 'Saving...' : editing ? 'Save Changes' : 'Create Item'}
                  </button>
                  <button type="button" onClick={closeForm}
                    className="px-5 py-2.5 rounded-xl font-semibold transition-colors text-sm"
                    style={{ backgroundColor: darkMode ? '#1A2235' : '#F1F5F9', color: darkMode ? '#CBD5E1' : '#374151', border: `1px solid ${darkMode ? '#1E2D45' : '#E2E8F0'}` }}>
                    Cancel
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

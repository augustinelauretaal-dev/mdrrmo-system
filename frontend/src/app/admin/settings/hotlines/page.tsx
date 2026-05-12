'use client';

import { useState } from 'react';
import { Phone, Plus, Pencil, Trash2, Save, X, Check } from 'lucide-react';
import { useHotlinesStore, Hotline } from '@/store/hotlinesStore';
import toast from 'react-hot-toast';

const TYPE_OPTIONS = [
  { value: 'primary', label: 'MDRRMO' },
  { value: 'fire', label: 'Fire' },
  { value: 'police', label: 'Police' },
  { value: 'medical', label: 'Medical' },
  { value: 'national', label: 'National' },
  { value: 'redcross', label: 'Red Cross' },
  { value: 'other', label: 'Other' },
] as const;

const TYPE_COLORS: Record<string, { bg: string; text: string }> = {
  primary:  { bg: '#DBEAFE', text: '#1D4ED8' },
  fire:     { bg: '#FEE2E2', text: '#DC2626' },
  police:   { bg: '#E0E7FF', text: '#4338CA' },
  medical:  { bg: '#D1FAE5', text: '#059669' },
  national: { bg: '#FEF3C7', text: '#D97706' },
  redcross: { bg: '#FFE4E6', text: '#E11D48' },
  other:    { bg: '#F1F5F9', text: '#475569' },
};

const EMPTY = { name: '', number: '', type: 'other' as Hotline['type'] };

export default function AdminHotlinesSettings() {
  const { hotlines, addHotline, updateHotline, deleteHotline } = useHotlinesStore();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Omit<Hotline, 'id'>>(EMPTY);
  const [adding, setAdding] = useState(false);
  const [newForm, setNewForm] = useState<Omit<Hotline, 'id'>>(EMPTY);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const startEdit = (h: Hotline) => {
    setEditingId(h.id);
    setEditForm({ name: h.name, number: h.number, type: h.type });
  };

  const saveEdit = () => {
    if (!editForm.name.trim() || !editForm.number.trim()) {
      toast.error('Name and number are required');
      return;
    }
    updateHotline(editingId!, editForm);
    setEditingId(null);
    toast.success('Hotline updated');
  };

  const saveNew = () => {
    if (!newForm.name.trim() || !newForm.number.trim()) {
      toast.error('Name and number are required');
      return;
    }
    addHotline(newForm);
    setNewForm(EMPTY);
    setAdding(false);
    toast.success('Hotline added');
  };

  const confirmDelete = (id: string) => {
    deleteHotline(id);
    setDeleteId(null);
    toast.success('Hotline removed');
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
      <div className="px-6 py-4 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-blue-100 rounded-xl flex items-center justify-center">
            <Phone size={16} className="text-blue-600" />
          </div>
          <h2 className="font-bold text-slate-900">Emergency Hotlines</h2>
        </div>
        <button onClick={() => { setAdding(true); setNewForm(EMPTY); }}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 text-white rounded-xl text-xs font-semibold hover:bg-blue-700 transition-colors">
          <Plus size={14} /> Add Hotline
        </button>
      </div>

      <div className="p-6 space-y-3">
        <p className="text-xs text-slate-500 mb-2">Changes here will reflect on the user settings and landing page.</p>

        {/* Add new row */}
        {adding && (
          <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl space-y-3">
            <p className="text-xs font-semibold text-blue-700">New Hotline</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input placeholder="Agency name" value={newForm.name}
                onChange={(e) => setNewForm({ ...newForm, name: e.target.value })}
                className="px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              <input placeholder="Phone number" value={newForm.number}
                onChange={(e) => setNewForm({ ...newForm, number: e.target.value })}
                className="px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              <select value={newForm.type} onChange={(e) => setNewForm({ ...newForm, type: e.target.value as Hotline['type'] })}
                className="px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                {TYPE_OPTIONS.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
              </select>
            </div>
            <div className="flex gap-2">
              <button onClick={saveNew}
                className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors">
                <Check size={14} /> Save
              </button>
              <button onClick={() => setAdding(false)}
                className="flex items-center gap-1.5 px-4 py-2 bg-slate-100 text-slate-600 rounded-xl text-sm font-semibold hover:bg-slate-200 transition-colors">
                <X size={14} /> Cancel
              </button>
            </div>
          </div>
        )}

        {/* Hotline rows */}
        {hotlines.map((h) => {
          const colors = TYPE_COLORS[h.type] || TYPE_COLORS.other;
          const isEditing = editingId === h.id;
          const isDeleting = deleteId === h.id;

          if (isEditing) {
            return (
              <div key={h.id} className="p-4 bg-amber-50 border border-amber-200 rounded-xl space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                    className="px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                  <input value={editForm.number} onChange={(e) => setEditForm({ ...editForm, number: e.target.value })}
                    className="px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                  <select value={editForm.type} onChange={(e) => setEditForm({ ...editForm, type: e.target.value as Hotline['type'] })}
                    className="px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                    {TYPE_OPTIONS.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                  </select>
                </div>
                <div className="flex gap-2">
                  <button onClick={saveEdit}
                    className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors">
                    <Save size={14} /> Save
                  </button>
                  <button onClick={() => setEditingId(null)}
                    className="flex items-center gap-1.5 px-4 py-2 bg-slate-100 text-slate-600 rounded-xl text-sm font-semibold hover:bg-slate-200 transition-colors">
                    <X size={14} /> Cancel
                  </button>
                </div>
              </div>
            );
          }

          return (
            <div key={h.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl group">
              <div className="flex items-center gap-3">
                <span className="px-2.5 py-1 rounded-lg text-xs font-bold"
                  style={{ backgroundColor: colors.bg, color: colors.text }}>
                  {h.type.charAt(0).toUpperCase() + h.type.slice(1)}
                </span>
                <div>
                  <p className="text-sm font-semibold text-slate-800">{h.name}</p>
                  <a href={`tel:${h.number.replace(/\D/g, '')}`}
                    className="text-xs text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1">
                    <Phone size={11} /> {h.number}
                  </a>
                </div>
              </div>

              {isDeleting ? (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-red-600 font-medium">Delete?</span>
                  <button onClick={() => confirmDelete(h.id)}
                    className="px-3 py-1.5 bg-red-600 text-white rounded-lg text-xs font-semibold hover:bg-red-700 transition-colors">
                    Yes
                  </button>
                  <button onClick={() => setDeleteId(null)}
                    className="px-3 py-1.5 bg-slate-200 text-slate-600 rounded-lg text-xs font-semibold hover:bg-slate-300 transition-colors">
                    No
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => startEdit(h)}
                    className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                    <Pencil size={15} />
                  </button>
                  <button onClick={() => setDeleteId(h.id)}
                    className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                    <Trash2 size={15} />
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

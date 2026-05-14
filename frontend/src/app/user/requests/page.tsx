'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle, MapPin, Clock, XCircle, X, Users } from 'lucide-react';
import { rescueService } from '@/features/rescue/services/rescueService';
import { RescueRequest } from '@/types/rescue.types';
import { RESCUE_STATUS_COLORS, RESCUE_STATUS_STYLES, RESCUE_STATUS_LABELS, EMERGENCY_TYPES, getStatusStyle } from '@/lib/constants';
import { formatRelative } from '@/lib/formatters';
import { api } from '@/lib/axios-instance';
import { useSettingsStore } from '@/store/settingsStore';
import toast from 'react-hot-toast';

export default function UserRequestsPage() {
  const [requests, setRequests] = useState<RescueRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState<number | null>(null);
  const [selected, setSelected] = useState<RescueRequest | null>(null);
  const { darkMode } = useSettingsStore();

  const cardBg     = darkMode ? '#111827' : '#FFFFFF';
  const cardBorder = darkMode ? '#1E2D45' : '#F1F5F9';
  const textPrimary = darkMode ? '#F1F5F9' : '#0F172A';
  const textMuted   = darkMode ? '#64748B' : '#4B5563';
  const dividerColor = darkMode ? '#1E2D45' : '#F1F5F9';
  const detailBg   = darkMode ? '#0A0F1E' : '#F8FAFC';

  useEffect(() => {
    const fetch = async () => {
      try {
        const data = await rescueService.getMyRequests();
        setRequests(data);
      } catch {
        setRequests([]);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  const handleCancel = async (id: number) => {
    if (!confirm('Are you sure you want to cancel this rescue request?')) return;
    setCancelling(id);
    try {
      await api.post(`/rescue/${id}/cancel`);
      setRequests((prev) => prev.map((r) => r.id === id ? { ...r, status: 'cancelled' } : r));
      if (selected?.id === id) setSelected((prev) => prev ? { ...prev, status: 'cancelled' } : null);
      toast.success('Rescue request cancelled');
    } catch {
      toast.error('Failed to cancel. Please contact MDRRMO.');
    } finally {
      setCancelling(null);
    }
  };

  const getEmergencyLabel = (type: string) =>
    EMERGENCY_TYPES.find((t) => t.value === type)?.label || type;

  const statusIconColor = (status: string) => {
    if (status === 'pending')   return { bg: 'bg-yellow-100', text: 'text-yellow-600' };
    if (status === 'completed') return { bg: 'bg-green-100',  text: 'text-green-600'  };
    if (status === 'cancelled') return { bg: 'bg-slate-100',  text: 'text-slate-400'  };
    return { bg: 'bg-blue-100', text: 'text-blue-600' };
  };

  return (
    <div className="flex gap-4" style={{ height: 'calc(100vh - 120px)' }}>
      {/* ── Left column: list ── */}
      <div className="flex flex-col w-full md:w-80 lg:w-96 flex-shrink-0 min-h-0">
        {/* Header */}
        <div className="mb-4">
          <h1 className="text-2xl font-black" style={{ color: textPrimary }}>My Rescue Requests</h1>
          <p className="text-sm mt-1" style={{ color: textMuted }}>{requests.length} total requests</p>
        </div>

        {/* List */}
        {loading ? (
          <div className="space-y-3 overflow-y-auto flex-1">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-24 rounded-2xl animate-pulse"
                style={{ backgroundColor: darkMode ? '#1C2333' : '#F1F5F9' }} />
            ))}
          </div>
        ) : requests.length === 0 ? (
          <div className="rounded-2xl border p-12 text-center"
            style={{ backgroundColor: cardBg, borderColor: cardBorder }}>
            <AlertCircle size={48} className="text-slate-200 mx-auto mb-4" />
            <p className="font-medium" style={{ color: textMuted }}>No rescue requests yet</p>
            <p className="text-sm mt-1" style={{ color: textMuted }}>Use the SOS button in case of emergency</p>
          </div>
        ) : (
          <div className="space-y-2 overflow-y-auto flex-1 min-h-0 pr-1">
            {requests.map((req) => {
              const { bg, text } = statusIconColor(req.status);
              const isSelected = selected?.id === req.id;
              return (
                <motion.button
                  key={req.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  onClick={() => setSelected(req)}
                  className="w-full flex items-start gap-3 p-3 rounded-2xl border text-left transition-all"
                  style={{
                    backgroundColor: isSelected ? (darkMode ? '#1F2D3D' : '#DBEAFE') : cardBg,
                    borderColor: isSelected ? '#2563EB' : cardBorder,
                    boxShadow: isSelected ? '0 0 0 2px #2563EB33' : undefined,
                  }}
                >
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${bg}`}>
                    <AlertCircle size={16} className={text} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-bold truncate" style={{ color: textPrimary }}>
                        {getEmergencyLabel(req.emergency_type)}
                      </p>
                      <span className="px-2.5 py-1 rounded-full text-xs font-semibold flex-shrink-0"
                        style={getStatusStyle(req.status, darkMode)}>
                        {RESCUE_STATUS_LABELS[req.status]}
                      </span>
                    </div>
                    {req.description && (
                      <p className="text-xs truncate mt-0.5" style={{ color: textMuted }}>{req.description}</p>
                    )}
                    <p className="text-xs mt-1 flex items-center gap-1" style={{ color: darkMode ? '#6E7681' : '#94A3B8' }}>
                      <Clock size={11} />
                      {formatRelative(req.created_at)}
                    </p>
                  </div>
                </motion.button>
              );
            })}
          </div>
        )}
      </div>

      {/* ── Right column: detail panel ── */}
      <div className="hidden md:flex flex-1 rounded-2xl border overflow-hidden min-h-0"
        style={{ backgroundColor: detailBg, borderColor: cardBorder }}>
        <AnimatePresence mode="wait">
          {selected ? (
            <motion.div
              key={selected.id}
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.18 }}
              className="flex flex-col w-full"
            >
              {/* Detail header */}
              <div className="flex items-center justify-between px-6 py-4 border-b"
                style={{ borderColor: dividerColor, backgroundColor: cardBg }}>
                <div className="flex items-center gap-3">
                  {(() => {
                    const { bg, text } = statusIconColor(selected.status);
                    return (
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${bg}`}>
                        <AlertCircle size={18} className={text} />
                      </div>
                    );
                  })()}
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide"
                      style={{ color: darkMode ? '#8B949E' : '#94A3B8' }}>
                      Rescue Request #{selected.id}
                    </p>
                    <p className="font-bold text-base" style={{ color: textPrimary }}>
                      {getEmergencyLabel(selected.emergency_type)}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setSelected(null)}
                  className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors hover:bg-slate-100"
                  style={{ color: textMuted }}
                >
                  <X size={16} />
                </button>
              </div>

              {/* Detail body */}
              <div className="flex-1 p-6 space-y-4 overflow-y-auto">
                {/* Status badge */}
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 rounded-full text-sm font-semibold"
                    style={getStatusStyle(selected.status, darkMode)}>
                    {RESCUE_STATUS_LABELS[selected.status]}
                  </span>
                </div>

                {/* Info cards */}
                <div className="grid grid-cols-1 gap-3">
                  {/* Time */}
                  <div className="rounded-xl p-4 border flex items-start gap-3"
                    style={{ backgroundColor: cardBg, borderColor: cardBorder }}>
                    <Clock size={16} style={{ color: textMuted }} className="mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide mb-0.5"
                        style={{ color: darkMode ? '#8B949E' : '#94A3B8' }}>Submitted</p>
                      <p className="text-sm font-medium" style={{ color: textPrimary }}>
                        {formatRelative(selected.created_at)}
                      </p>
                    </div>
                  </div>

                  {/* Location */}
                  <div className="rounded-xl p-4 border flex items-start gap-3"
                    style={{ backgroundColor: cardBg, borderColor: cardBorder }}>
                    <MapPin size={16} style={{ color: textMuted }} className="mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide mb-0.5"
                        style={{ color: darkMode ? '#8B949E' : '#94A3B8' }}>Location</p>
                      <p className="text-sm font-medium" style={{ color: textPrimary }}>
                        {parseFloat(String(selected.latitude)).toFixed(6)}, {parseFloat(String(selected.longitude)).toFixed(6)}
                      </p>
                    </div>
                  </div>

                  {/* Assigned team */}
                  {selected.assigned_team && (
                    <div className="rounded-xl p-4 border flex items-start gap-3"
                      style={{ backgroundColor: cardBg, borderColor: cardBorder }}>
                      <Users size={16} className="text-blue-500 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wide mb-0.5"
                          style={{ color: darkMode ? '#8B949E' : '#94A3B8' }}>Assigned Team</p>
                        <p className="text-sm font-medium text-blue-500">
                          {selected.assigned_team.team_name}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Description */}
                  {selected.description && (
                    <div className="rounded-xl p-4 border"
                      style={{ backgroundColor: cardBg, borderColor: cardBorder }}>
                      <p className="text-xs font-semibold uppercase tracking-wide mb-2"
                        style={{ color: darkMode ? '#8B949E' : '#94A3B8' }}>Description</p>
                      <p className="text-sm leading-relaxed" style={{ color: textPrimary }}>
                        {selected.description}
                      </p>
                    </div>
                  )}
                </div>

                {/* Cancel button */}
                {selected.status === 'pending' && (
                  <button
                    onClick={() => handleCancel(selected.id)}
                    disabled={cancelling === selected.id}
                    className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-red-50 text-red-600 rounded-xl text-sm font-semibold hover:bg-red-100 transition-colors disabled:opacity-50 border border-red-100"
                  >
                    <XCircle size={16} />
                    {cancelling === selected.id ? 'Cancelling...' : 'Cancel Request'}
                  </button>
                )}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center w-full h-full gap-3"
            >
              <AlertCircle size={48} style={{ color: darkMode ? '#30363D' : '#E2E8F0' }} />
              <p className="font-medium" style={{ color: textMuted }}>Select a request to view details</p>
              <p className="text-sm" style={{ color: darkMode ? '#6E7681' : '#94A3B8' }}>
                Click any item from the list
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

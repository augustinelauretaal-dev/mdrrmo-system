'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle, Users2, CheckCircle, Clock, User, Navigation, X, XCircle, Map, List } from 'lucide-react';
import dynamic from 'next/dynamic';
import { rescueService } from '@/features/rescue/services/rescueService';
import { RescueRequest, RescueTeam } from '@/types/rescue.types';
import { RESCUE_STATUS_COLORS, RESCUE_STATUS_STYLES, RESCUE_STATUS_LABELS, getStatusStyle } from '@/lib/constants';
import { formatRelative } from '@/lib/formatters';
import { api } from '@/lib/axios-instance';
import { MAP_CENTER } from '@/lib/constants';
import { useSettingsStore } from '@/store/settingsStore';
import toast from 'react-hot-toast';

const LiveMap = dynamic(
  () => import('@/components/map/LiveMap').then((m) => m.LiveMap),
  { ssr: false, loading: () => <div className="w-full h-full bg-slate-100 animate-pulse rounded-xl flex items-center justify-center"><p className="text-slate-400 text-sm">Loading map...</p></div> }
);

const ADMIN_LAT = MAP_CENTER[0];
const ADMIN_LNG = MAP_CENTER[1];

export default function AdminMapPage() {
  const [allRequests, setAllRequests] = useState<RescueRequest[]>([]);
  const [teams, setTeams] = useState<RescueTeam[]>([]);
  const [loading, setLoading] = useState(true);
  const [focusLocation, setFocusLocation] = useState<[number, number] | null>(null);
  const [focusedId, setFocusedId] = useState<number | null>(null);
  const [mobileTab, setMobileTab] = useState<'map' | 'list'>('list');
  const [assignRequest, setAssignRequest] = useState<RescueRequest | null>(null);
  const [assignTeamId, setAssignTeamId] = useState('');
  const [assigning, setAssigning] = useState(false);
  const [viewRequest, setViewRequest] = useState<RescueRequest | null>(null);
  const { darkMode } = useSettingsStore();
  const cardBg    = darkMode ? '#111827' : '#FFFFFF';
  const cardBorder = darkMode ? '#1E2D45' : '#F1F5F9';
  const textPrimary = darkMode ? '#F1F5F9' : '#0F172A';
  const textMuted   = darkMode ? '#64748B' : '#64748B';
  const hoverBg     = darkMode ? '#1A2235' : '#F8FAFC';

  const focusRequest = (req: RescueRequest) => {
    setFocusLocation([req.latitude, req.longitude]);
    setFocusedId(req.id);
    setMobileTab('map');
  };

  const fetchData = async (showLoader = false) => {
    if (showLoader) setLoading(true);
    try {
      const [allRes, teamRes] = await Promise.all([
        rescueService.getAllRequests(),
        api.get('/admin/teams'),
      ]);
      setAllRequests(allRes.data || []);
      setTeams(teamRes.data.data || []);
      const pending = (allRes.data || []).find((r: RescueRequest) => r.status === 'pending');
      if (pending && !focusedId) { setFocusLocation([pending.latitude, pending.longitude]); setFocusedId(pending.id); }
    } catch {
      setAllRequests([]); setTeams([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData(true);
    const interval = setInterval(() => fetchData(false), 5000);
    return () => clearInterval(interval);
  }, []);

  const handleAssign = async () => {
    if (!assignRequest || !assignTeamId) return;
    setAssigning(true);
    try {
      await rescueService.assignTeam(assignRequest.id, Number(assignTeamId));
      setAssignRequest(null); setAssignTeamId('');
      toast.success('Team assigned successfully!');
      fetchData();
    } catch { toast.error('Failed to assign team'); }
    finally { setAssigning(false); }
  };

  const handleComplete = async (id: number) => {
    try {
      await rescueService.completeRequest(id);
      toast.success('Request marked as completed');
      fetchData();
    } catch { toast.error('Failed to update status'); }
  };

  const handleCancel = async (id: number) => {
    if (!confirm('Cancel this rescue request?')) return;
    try {
      await rescueService.updateStatus(id, 'cancelled');
      toast.success('Request cancelled');
      fetchData();
    } catch { toast.error('Failed to cancel request'); }
  };

  const openGoogleMaps = (req: RescueRequest) =>
    window.open(`https://www.google.com/maps/dir/${ADMIN_LAT},${ADMIN_LNG}/${req.latitude},${req.longitude}`, '_blank');

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (viewRequest)    { setViewRequest(null); return; }
        if (assignRequest)  { setAssignRequest(null); setAssignTeamId(''); return; }
      }
      if (e.key === 'Enter' && !assigning) {
        if (assignRequest && assignTeamId) { handleAssign(); return; }
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [assignRequest, assignTeamId, viewRequest, assigning]);

  const pending = allRequests.filter((r) => r.status !== 'completed' && r.status !== 'cancelled');
  const pendingCount = pending.length;
  const activeCount = allRequests.filter((r) => r.status === 'responding' || r.status === 'in_progress').length;

  return (
    <div className="flex flex-col h-full space-y-3">

      {/* Header */}
      <div className="flex items-center justify-between flex-shrink-0">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900">Live Map</h1>
          <p className="text-slate-500 text-xs sm:text-sm mt-0.5">
            Real-time tracking · {pendingCount} pending · {activeCount} active
          </p>
        </div>
        <div className="flex items-center gap-2">
          {pendingCount > 0 && (
            <span className="flex items-center gap-1 px-2.5 py-1 bg-yellow-100 text-yellow-700 rounded-xl text-xs font-semibold">
              <Clock size={11} /> {pendingCount}
            </span>
          )}
          {activeCount > 0 && (
            <span className="flex items-center gap-1 px-2.5 py-1 bg-blue-100 text-blue-700 rounded-xl text-xs font-semibold">
              <AlertCircle size={11} /> {activeCount}
            </span>
          )}
        </div>
      </div>

      {/* Mobile tab switcher */}
      <div className="flex lg:hidden gap-2 flex-shrink-0">
        <button onClick={() => setMobileTab('map')}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition-colors ${mobileTab === 'map' ? 'bg-blue-600 text-white' : 'bg-white border border-slate-200 text-slate-600'}`}>
          <Map size={16} /> Live Map
        </button>
        <button onClick={() => setMobileTab('list')}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition-colors ${mobileTab === 'list' ? 'bg-blue-600 text-white' : 'bg-white border border-slate-200 text-slate-600'}`}>
          <List size={16} /> Pending
          {pendingCount > 0 && <span className="bg-red-500 text-white text-xs rounded-full px-1.5 py-0.5 leading-none">{pendingCount}</span>}
        </button>
      </div>

      {/* Main content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3" style={{ height: 'calc(100vh - 200px)' }}>

        {/* Map */}
        <div className={`lg:col-span-2 rounded-2xl overflow-hidden border border-slate-100 shadow-sm bg-white ${mobileTab === 'map' ? 'block' : 'hidden lg:block'}`}
          style={{ minHeight: '300px' }}>
          <LiveMap focusLocation={focusLocation} />
        </div>

        {/* Pending list */}
        <div className={`flex flex-col rounded-2xl border shadow-sm overflow-hidden h-full ${mobileTab === 'list' ? 'flex' : 'hidden lg:flex'}`}
          style={{ backgroundColor: cardBg, borderColor: cardBorder }}>
          <div className="px-3 py-2.5 border-b flex-shrink-0 flex items-center justify-between" style={{ borderColor: cardBorder }}>
            <p className="text-xs font-bold" style={{ color: textPrimary }}>Active Requests</p>
            <span className="bg-blue-100 text-blue-600 rounded-full px-2 py-0.5 text-xs font-semibold">{pendingCount}</span>
          </div>

          <div className="flex-1 overflow-y-auto scrollbar-hide">
            {loading ? (
              <div className="p-3 space-y-3">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="h-20 rounded-xl animate-pulse" style={{ backgroundColor: darkMode ? '#1C2333' : '#F1F5F9' }} />
                ))}
              </div>
            ) : pending.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full py-12 text-center px-4">
                <CheckCircle size={36} className="text-slate-200 mb-3" />
                <p className="text-slate-500 font-medium text-sm">No pending requests</p>
                <p className="text-slate-400 text-xs mt-1">All clear!</p>
              </div>
            ) : (
              pending.map((req) => (
                <motion.div key={req.id} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }}
                  className="p-3 transition-colors cursor-pointer border-b"
                  style={{
                    borderColor: cardBorder,
                    backgroundColor: focusedId === req.id ? (darkMode ? '#1E3A5F' : '#EFF6FF') : 'transparent',
                    borderLeft: focusedId === req.id ? '2px solid #2563EB' : '2px solid transparent',
                  }}
                  onMouseEnter={(e) => { if (focusedId !== req.id) (e.currentTarget as HTMLElement).style.backgroundColor = hoverBg; }}
                  onMouseLeave={(e) => { if (focusedId !== req.id) (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent'; }}
                  onClick={() => focusRequest(req)}>

                  <div className="flex items-start justify-between gap-2 mb-1.5">
                    <div className="flex items-center gap-2 min-w-0">
                      <div className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 ${req.status === 'pending' ? 'bg-red-100' : 'bg-blue-100'}`}>
                        <AlertCircle size={13} className={req.status === 'pending' ? 'text-red-600' : 'text-blue-600'} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold capitalize leading-tight truncate" style={{ color: textPrimary }}>
                          {req.emergency_type.replace(/_/g, ' ')}
                        </p>
                        <p className="text-xs truncate" style={{ color: textMuted }}>{req.user?.full_name} · {req.user?.barangay}</p>
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-full text-xs font-semibold flex-shrink-0"
                      style={getStatusStyle(req.status, darkMode)}>
                      {RESCUE_STATUS_LABELS[req.status]}
                    </span>
                  </div>

                  <div className="text-xs text-slate-400 mb-2 pl-9 flex items-center gap-2 flex-wrap">
                    <span>{req.victim_count} victim{req.victim_count > 1 ? 's' : ''}</span>
                    <span>·</span>
                    <span>{formatRelative(req.created_at)}</span>
                  </div>

                  <div className="pl-9 flex gap-1.5 flex-wrap" onClick={(e) => e.stopPropagation()}>
                    {req.status === 'pending' && (
                      <button onClick={() => { setAssignRequest(req); setAssignTeamId(''); }}
                        className="flex items-center gap-1 px-2.5 py-1 bg-blue-600 text-white rounded-lg text-xs font-semibold hover:bg-blue-700 transition-colors">
                        <Users2 size={11} /> Assign
                      </button>
                    )}
                    {(req.status === 'responding' || req.status === 'in_progress') && (
                      <button onClick={() => handleComplete(req.id)}
                        className="flex items-center gap-1 px-2.5 py-1 bg-green-600 text-white rounded-lg text-xs font-semibold hover:bg-green-700 transition-colors">
                        <CheckCircle size={11} /> Complete
                      </button>
                    )}
                    <button onClick={() => handleCancel(req.id)}
                      className="flex items-center gap-1 px-2.5 py-1 bg-red-50 text-red-600 rounded-lg text-xs font-semibold hover:bg-red-100 transition-colors">
                      <XCircle size={11} /> Cancel
                    </button>
                    <button onClick={() => setViewRequest(req)}
                      className="flex items-center gap-1 px-2.5 py-1 bg-slate-100 text-slate-700 rounded-lg text-xs font-semibold hover:bg-slate-200 transition-colors">
                      <User size={11} /> View
                    </button>
                    <button onClick={() => openGoogleMaps(req)}
                      className="flex items-center gap-1 px-2.5 py-1 bg-emerald-600 text-white rounded-lg text-xs font-semibold hover:bg-emerald-700 transition-colors">
                      <Navigation size={11} /> Nav
                    </button>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Assign Modal */}
      <AnimatePresence>
        {assignRequest && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
            onClick={() => { setAssignRequest(null); setAssignTeamId(''); }}>
            <motion.div initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 50 }}
              className="bg-white rounded-t-3xl sm:rounded-2xl p-6 w-full sm:max-w-sm shadow-2xl"
              onClick={(e) => e.stopPropagation()}>
              <h3 className="text-lg font-bold text-slate-900 mb-1">Assign Rescue Team</h3>
              <p className="text-sm text-slate-500 mb-4">
                #{assignRequest.id} — <span className="capitalize">{assignRequest.emergency_type.replace(/_/g, ' ')}</span> · {assignRequest.user?.barangay}
              </p>
              <select value={assignTeamId} onChange={(e) => setAssignTeamId(e.target.value)}
                className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 mb-4">
                <option value="">Select available team</option>
                {teams.filter((t) => t.status === 'available').map((team) => (
                  <option key={team.id} value={team.id}>{team.team_name} ({team.team_type.replace(/_/g, ' ')})</option>
                ))}
              </select>
              <div className="flex gap-3">
                <button onClick={handleAssign} disabled={!assignTeamId || assigning}
                  className="flex-1 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 disabled:opacity-50 transition-colors text-sm">
                  {assigning ? 'Assigning...' : 'Assign Team'}
                </button>
                <button onClick={() => setAssignRequest(null)}
                  className="flex-1 py-3 bg-slate-100 text-slate-700 rounded-xl font-semibold hover:bg-slate-200 transition-colors text-sm">
                  Cancel
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* View Modal */}
      <AnimatePresence>
        {viewRequest && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
            onClick={() => setViewRequest(null)}>
            <motion.div initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 50 }}
              className="bg-white rounded-t-3xl sm:rounded-2xl w-full sm:max-w-md shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
              onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 bg-slate-50 flex-shrink-0">
                <h3 className="font-bold text-slate-900">Request Details</h3>
                <button onClick={() => setViewRequest(null)} className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors">
                  <X size={18} />
                </button>
              </div>
              <div className="p-5 space-y-4 overflow-y-auto">
                <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl">
                  <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center text-blue-600 font-bold flex-shrink-0">
                    {viewRequest.user?.full_name?.[0] ?? '?'}
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-slate-900 truncate">{viewRequest.user?.full_name ?? '—'}</p>
                    <p className="text-xs text-slate-500 truncate">{viewRequest.user?.email ?? '—'}</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="p-3 bg-red-50 rounded-xl">
                    <p className="text-xs text-red-400 mb-0.5">Type</p>
                    <p className="text-sm font-bold text-red-700 capitalize">{viewRequest.emergency_type.replace(/_/g, ' ')}</p>
                  </div>
                  <div className="p-3 bg-slate-50 rounded-xl">
                    <p className="text-xs text-slate-400 mb-0.5">Status</p>
                    <span className="inline-flex px-2.5 py-1 rounded-full text-xs font-semibold"
                      style={getStatusStyle(viewRequest.status, darkMode)}>
                      {RESCUE_STATUS_LABELS[viewRequest.status]}
                    </span>
                  </div>
                  <div className="p-3 bg-slate-50 rounded-xl">
                    <p className="text-xs text-slate-400 mb-0.5">Phone</p>
                    <p className="text-sm font-semibold text-slate-900">{viewRequest.user?.phone_number ?? '—'}</p>
                  </div>
                  <div className="p-3 bg-slate-50 rounded-xl">
                    <p className="text-xs text-slate-400 mb-0.5">Barangay</p>
                    <p className="text-sm font-semibold text-slate-900">{viewRequest.user?.barangay ?? '—'}</p>
                  </div>
                  <div className="p-3 bg-slate-50 rounded-xl">
                    <p className="text-xs text-slate-400 mb-0.5">Victims</p>
                    <p className="text-sm font-bold text-slate-900">{viewRequest.victim_count}</p>
                  </div>
                  <div className="p-3 bg-slate-50 rounded-xl">
                    <p className="text-xs text-slate-400 mb-0.5">Reported</p>
                    <p className="text-xs font-semibold text-slate-900">{formatRelative(viewRequest.created_at)}</p>
                  </div>
                </div>
                {viewRequest.description && (
                  <div className="p-3 bg-slate-50 rounded-xl">
                    <p className="text-xs text-slate-400 mb-1">Description</p>
                    <p className="text-sm text-slate-700">{viewRequest.description}</p>
                  </div>
                )}
                <div className="p-3 bg-slate-50 rounded-xl">
                  <p className="text-xs text-slate-400 mb-1">GPS Coordinates</p>
                  <p className="text-sm font-mono text-slate-700">
                    {parseFloat(String(viewRequest.latitude)).toFixed(6)}, {parseFloat(String(viewRequest.longitude)).toFixed(6)}
                  </p>
                </div>
              </div>
              <div className="px-5 py-4 border-t border-slate-100 flex gap-3 flex-shrink-0">
                <button onClick={() => openGoogleMaps(viewRequest)}
                  className="flex-1 flex items-center justify-center gap-2 py-3 bg-emerald-600 text-white rounded-xl font-semibold hover:bg-emerald-700 transition-colors text-sm">
                  <Navigation size={15} /> Navigate
                </button>
                <button onClick={() => setViewRequest(null)}
                  className="px-5 py-3 bg-slate-100 text-slate-700 rounded-xl font-semibold hover:bg-slate-200 transition-colors text-sm">
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

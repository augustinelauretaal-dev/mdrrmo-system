'use client';

import { useEffect, useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle, Users2, CheckCircle, User, Navigation, X, XCircle, Search, Filter, RefreshCw } from 'lucide-react';
import { rescueService } from '@/features/rescue/services/rescueService';
import { RescueRequest, RescueTeam } from '@/types/rescue.types';
import { RESCUE_STATUS_COLORS, RESCUE_STATUS_STYLES, RESCUE_STATUS_LABELS, EMERGENCY_TYPES, BARANGAYS, getStatusStyle } from '@/lib/constants';
import { formatRelative, formatDateTime } from '@/lib/formatters';
import { api } from '@/lib/axios-instance';
import { MAP_CENTER } from '@/lib/constants';
import { useSettingsStore } from '@/store/settingsStore';
import toast from 'react-hot-toast';

const ADMIN_LAT = MAP_CENTER[0];
const ADMIN_LNG = MAP_CENTER[1];

const statusOptions = [
  { value: '', label: 'All Status' },
  { value: 'pending', label: 'Pending' },
  { value: 'responding', label: 'Responding' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
];

export default function RescueRequestsPage() {
  const [allRequests, setAllRequests] = useState<RescueRequest[]>([]);
  const [teams, setTeams] = useState<RescueTeam[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [barangayFilter, setBarangayFilter] = useState('');

  const [assignRequest, setAssignRequest] = useState<RescueRequest | null>(null);
  const [assignTeamId, setAssignTeamId] = useState('');
  const [assigning, setAssigning] = useState(false);
  const [viewRequest, setViewRequest] = useState<RescueRequest | null>(null);

  const fetchData = async (showLoader = false) => {
    if (showLoader) setLoading(true);
    try {
      const [allRes, teamRes] = await Promise.all([
        rescueService.getAllRequests(),
        api.get('/admin/teams'),
      ]);
      setAllRequests(allRes.data || []);
      setTeams(teamRes.data.data || []);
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

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchData(false);
    setRefreshing(false);
  };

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

  const { darkMode } = useSettingsStore();
  const cardBg       = darkMode ? '#111827' : '#FFFFFF';
  const cardBorder   = darkMode ? '#1E2D45' : '#F1F5F9';
  const surfaceBg    = darkMode ? '#0A0F1E' : '#F8FAFC';
  const textPrimary  = darkMode ? '#F1F5F9' : '#0F172A';
  const textMuted    = darkMode ? '#64748B' : '#64748B';
  const inputStyle   = { backgroundColor: darkMode ? '#0D1424' : '#FFFFFF', borderColor: darkMode ? '#1E2D45' : '#E2E8F0', color: darkMode ? '#E2E8F0' : '#0F172A' };
  const btnSecondary = { backgroundColor: darkMode ? '#1A2235' : '#F1F5F9', color: darkMode ? '#CBD5E1' : '#374151', border: `1px solid ${darkMode ? '#1E2D45' : '#E2E8F0'}` };
  const skeletonBg   = darkMode ? '#1A2235' : '#F1F5F9';

  const filtered = useMemo(() => {
    return allRequests.filter((r) => {
      if (statusFilter && r.status !== statusFilter) return false;
      if (typeFilter && r.emergency_type !== typeFilter) return false;
      if (barangayFilter && r.user?.barangay !== barangayFilter) return false;
      if (search) {
        const q = search.toLowerCase();
        return (
          r.user?.full_name?.toLowerCase().includes(q) ||
          r.user?.barangay?.toLowerCase().includes(q) ||
          r.emergency_type.toLowerCase().includes(q) ||
          String(r.id).includes(q)
        );
      }
      return true;
    });
  }, [allRequests, statusFilter, typeFilter, barangayFilter, search]);

  const countFor = (val: string) => val === '' ? allRequests.length : allRequests.filter((r) => r.status === val).length;
  const hasFilters = search || statusFilter || typeFilter || barangayFilter;

  return (
    <div className="space-y-4">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-black" style={{ color: textPrimary }}>Rescue Requests</h1>
          <p className="text-xs sm:text-sm mt-0.5" style={{ color: textMuted }}>
            {allRequests.length} total · {countFor('pending')} pending · {countFor('responding') + countFor('in_progress')} active
          </p>
        </div>
        <button onClick={handleRefresh} disabled={refreshing}
          className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium transition-colors border"
          style={{ backgroundColor: cardBg, borderColor: cardBorder, color: textMuted }}>
          <RefreshCw size={14} className={refreshing ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      {/* Status summary tabs */}
      <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1">
        {statusOptions.map((s) => (
          <button key={s.value} onClick={() => setStatusFilter(s.value)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap flex-shrink-0 transition-colors border ${
              statusFilter === s.value
                ? 'bg-blue-600 text-white border-blue-600'
                : ''
            }`}
            style={statusFilter !== s.value ? { backgroundColor: cardBg, color: textMuted, borderColor: cardBorder } : {}}>
            {s.label}
            <span className={`rounded-full px-1.5 py-0.5 leading-none ${statusFilter === s.value ? 'bg-white/20 text-white' : ''}`}
              style={statusFilter !== s.value ? { backgroundColor: darkMode ? '#21262D' : '#F1F5F9', color: textMuted } : {}}>
              {countFor(s.value)}
            </span>
          </button>
        ))}
      </div>

      {/* Search + filters */}
      <div className="flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: textMuted }} />
          <input
            value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, barangay, type, ID..."
            className="w-full pl-9 pr-4 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            style={inputStyle}
          />
        </div>
        <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}
          className="px-3 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          style={inputStyle}>
          <option value="">All Types</option>
          {EMERGENCY_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
        </select>
        <select value={barangayFilter} onChange={(e) => setBarangayFilter(e.target.value)}
          className="px-3 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          style={inputStyle}>
          <option value="">All Barangays</option>
          {BARANGAYS.map((b) => <option key={b} value={b}>{b}</option>)}
        </select>
        {hasFilters && (
          <button onClick={() => { setSearch(''); setStatusFilter(''); setTypeFilter(''); setBarangayFilter(''); }}
            className="flex items-center gap-1.5 px-3 py-2.5 bg-red-50 text-red-600 rounded-xl text-sm font-medium hover:bg-red-100 transition-colors whitespace-nowrap">
            <X size={14} /> Clear
          </button>
        )}
      </div>

      {/* Results count */}
      {hasFilters && (
        <p className="text-xs flex items-center gap-1" style={{ color: textMuted }}>
          <Filter size={11} /> Showing {filtered.length} of {allRequests.length} requests
        </p>
      )}

      {/* Table */}
      <div className="rounded-2xl border shadow-sm overflow-hidden" style={{ backgroundColor: cardBg, borderColor: cardBorder }}>
        {loading ? (
          <div className="p-4 space-y-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-16 rounded-xl animate-pulse" style={{ backgroundColor: skeletonBg }} />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center px-4">
            <CheckCircle size={40} className="mb-3" style={{ color: cardBorder }} />
            <p className="font-medium" style={{ color: textMuted }}>No requests found</p>
            <p className="text-sm mt-1" style={{ color: textMuted }}>Try adjusting your filters</p>
          </div>
        ) : (
          <>
            {/* Desktop table */}
            <table className="hidden md:table w-full">
              <thead>
                <tr style={{ backgroundColor: surfaceBg, borderBottom: `1px solid ${cardBorder}` }}>
                  <th className="text-left text-xs font-semibold uppercase tracking-wide px-4 py-3 w-[28%]" style={{ color: textMuted }}>Citizen / Type</th>
                  <th className="text-left text-xs font-semibold uppercase tracking-wide px-4 py-3 w-[16%]" style={{ color: textMuted }}>Barangay</th>
                  <th className="text-left text-xs font-semibold uppercase tracking-wide px-4 py-3 w-[8%]" style={{ color: textMuted }}>Victims</th>
                  <th className="text-left text-xs font-semibold uppercase tracking-wide px-4 py-3 w-[12%]" style={{ color: textMuted }}>Status</th>
                  <th className="text-left text-xs font-semibold uppercase tracking-wide px-4 py-3 w-[14%]" style={{ color: textMuted }}>Reported</th>
                  <th className="text-left text-xs font-semibold uppercase tracking-wide px-4 py-3" style={{ color: textMuted }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((req) => (
                  <motion.tr key={req.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                    style={{ borderBottom: `1px solid ${darkMode ? '#1E2D45' : '#F8FAFC'}` }}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                          req.status === 'pending' ? 'bg-red-100' : req.status === 'completed' ? 'bg-green-100' : req.status === 'cancelled' ? 'bg-slate-100' : 'bg-blue-100'
                        }`}>
                          <AlertCircle size={14} className={
                            req.status === 'pending' ? 'text-red-600' : req.status === 'completed' ? 'text-green-600' : req.status === 'cancelled' ? 'text-slate-400' : 'text-blue-600'
                          } />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold truncate" style={{ color: textPrimary }}>{req.user?.full_name ?? '—'}</p>
                          <p className="text-xs capitalize truncate" style={{ color: textMuted }}>{req.emergency_type.replace(/_/g, ' ')} · #{req.id}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm" style={{ color: textMuted }}>{req.user?.barangay ?? '—'}</td>
                    <td className="px-4 py-3 text-sm" style={{ color: textMuted }}>{req.victim_count}</td>
                    <td className="px-4 py-3">
                      <span className="inline-flex px-2.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap"
                        style={getStatusStyle(req.status, darkMode)}>
                        {RESCUE_STATUS_LABELS[req.status]}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs whitespace-nowrap" style={{ color: textMuted }}>{formatRelative(req.created_at)}</td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1.5">
                        {req.status === 'pending' && (
                          <button onClick={() => { setAssignRequest(req); setAssignTeamId(''); }}
                            className="flex items-center gap-1 px-2 py-1 bg-blue-600 text-white rounded-lg text-xs font-semibold hover:bg-blue-700 transition-colors">
                            <Users2 size={11} /> Assign
                          </button>
                        )}
                        {(req.status === 'responding' || req.status === 'in_progress') && (
                          <button onClick={() => handleComplete(req.id)}
                            className="flex items-center gap-1 px-2 py-1 bg-green-600 text-white rounded-lg text-xs font-semibold hover:bg-green-700 transition-colors">
                            <CheckCircle size={11} /> Complete
                          </button>
                        )}
                        {req.status !== 'completed' && req.status !== 'cancelled' && (
                          <button onClick={() => handleCancel(req.id)}
                            className="flex items-center gap-1 px-2 py-1 bg-red-50 text-red-600 rounded-lg text-xs font-semibold hover:bg-red-100 transition-colors">
                            <XCircle size={11} /> Cancel
                          </button>
                        )}
                        <button onClick={() => setViewRequest(req)}
                          className="flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-semibold transition-colors"
                          style={btnSecondary}>
                          <User size={11} /> View
                        </button>
                        <button onClick={() => openGoogleMaps(req)}
                          className="flex items-center gap-1 px-2 py-1 bg-emerald-600 text-white rounded-lg text-xs font-semibold hover:bg-emerald-700 transition-colors">
                          <Navigation size={11} /> Nav
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>

            {/* Mobile cards */}
            <div className="md:hidden divide-y" style={{ borderColor: darkMode ? '#1E2D45' : '#F8FAFC' }}>
              {filtered.map((req) => (
                <motion.div key={req.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  className="px-4 py-3">
                  <div className="flex items-start justify-between gap-2 mb-1.5">
                    <div className="flex items-center gap-2 min-w-0">
                      <div className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 ${
                        req.status === 'pending' ? 'bg-red-100' : req.status === 'completed' ? 'bg-green-100' : 'bg-blue-100'
                      }`}>
                        <AlertCircle size={13} className={req.status === 'pending' ? 'text-red-600' : req.status === 'completed' ? 'text-green-600' : 'text-blue-600'} />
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
                  <div className="text-xs mb-2 pl-9 flex items-center gap-2 flex-wrap" style={{ color: textMuted }}>
                    <span>{req.victim_count} victim{req.victim_count > 1 ? 's' : ''}</span>
                    <span>·</span>
                    <span>{formatRelative(req.created_at)}</span>
                    {req.assigned_team && <span className="text-blue-600 font-medium">{req.assigned_team.team_name}</span>}
                  </div>
                  <div className="pl-9 flex gap-1.5 flex-wrap">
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
                    {req.status !== 'completed' && req.status !== 'cancelled' && (
                      <button onClick={() => handleCancel(req.id)}
                        className="flex items-center gap-1 px-2.5 py-1 bg-red-50 text-red-600 rounded-lg text-xs font-semibold hover:bg-red-100 transition-colors">
                        <XCircle size={11} /> Cancel
                      </button>
                    )}
                    <button onClick={() => setViewRequest(req)}
                      className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors"
                      style={btnSecondary}>
                      <User size={11} /> View
                    </button>
                    <button onClick={() => openGoogleMaps(req)}
                      className="flex items-center gap-1 px-2.5 py-1 bg-emerald-600 text-white rounded-lg text-xs font-semibold hover:bg-emerald-700 transition-colors">
                      <Navigation size={11} /> Nav
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Assign Modal */}
      <AnimatePresence>
        {assignRequest && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
            <motion.div initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 50 }}
              className="rounded-t-3xl sm:rounded-2xl p-6 w-full sm:max-w-sm shadow-2xl border"
              style={{ backgroundColor: cardBg, borderColor: cardBorder }}>
              <h3 className="text-lg font-bold mb-1" style={{ color: textPrimary }}>Assign Rescue Team</h3>
              <p className="text-sm mb-4" style={{ color: textMuted }}>
                #{assignRequest.id} — <span className="capitalize">{assignRequest.emergency_type.replace(/_/g, ' ')}</span> · {assignRequest.user?.barangay}
              </p>
              <select value={assignTeamId} onChange={(e) => setAssignTeamId(e.target.value)}
                className="w-full px-4 py-3 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 mb-4"
                style={inputStyle}>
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
                  className="flex-1 py-3 rounded-xl font-semibold transition-colors text-sm"
                  style={btnSecondary}>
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
          <div className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
            <motion.div initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 50 }}
              className="rounded-t-3xl sm:rounded-2xl w-full sm:max-w-md shadow-2xl overflow-hidden max-h-[90vh] flex flex-col border"
              style={{ backgroundColor: cardBg, borderColor: cardBorder }}>
              <div className="flex items-center justify-between px-5 py-4 border-b flex-shrink-0"
                style={{ borderColor: cardBorder, backgroundColor: surfaceBg }}>
                <h3 className="font-bold" style={{ color: textPrimary }}>Request Details</h3>
                <button onClick={() => setViewRequest(null)}
                  className="p-1.5 rounded-lg transition-colors"
                  style={{ color: textMuted }}>
                  <X size={18} />
                </button>
              </div>
              <div className="p-5 space-y-4 overflow-y-auto">
                <div className="flex items-center gap-3 p-3 rounded-xl" style={{ backgroundColor: surfaceBg }}>
                  <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center text-blue-600 font-bold flex-shrink-0">
                    {viewRequest.user?.full_name?.[0] ?? '?'}
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold truncate" style={{ color: textPrimary }}>{viewRequest.user?.full_name ?? '—'}</p>
                    <p className="text-xs truncate" style={{ color: textMuted }}>{viewRequest.user?.email ?? '—'}</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="p-3 bg-red-50 rounded-xl">
                    <p className="text-xs text-red-400 mb-0.5">Type</p>
                    <p className="text-sm font-bold text-red-700 capitalize">{viewRequest.emergency_type.replace(/_/g, ' ')}</p>
                  </div>
                  <div className="p-3 rounded-xl" style={{ backgroundColor: surfaceBg }}>
                    <p className="text-xs mb-0.5" style={{ color: textMuted }}>Status</p>
                    <span className="inline-flex px-2.5 py-1 rounded-full text-xs font-semibold"
                      style={getStatusStyle(viewRequest.status, darkMode)}>
                      {RESCUE_STATUS_LABELS[viewRequest.status]}
                    </span>
                  </div>
                  <div className="p-3 rounded-xl" style={{ backgroundColor: surfaceBg }}>
                    <p className="text-xs mb-0.5" style={{ color: textMuted }}>Phone</p>
                    <p className="text-sm font-semibold" style={{ color: textPrimary }}>{viewRequest.user?.phone_number ?? '—'}</p>
                  </div>
                  <div className="p-3 rounded-xl" style={{ backgroundColor: surfaceBg }}>
                    <p className="text-xs mb-0.5" style={{ color: textMuted }}>Barangay</p>
                    <p className="text-sm font-semibold" style={{ color: textPrimary }}>{viewRequest.user?.barangay ?? '—'}</p>
                  </div>
                  <div className="p-3 rounded-xl" style={{ backgroundColor: surfaceBg }}>
                    <p className="text-xs mb-0.5" style={{ color: textMuted }}>Victims</p>
                    <p className="text-sm font-bold" style={{ color: textPrimary }}>{viewRequest.victim_count}</p>
                  </div>
                  <div className="p-3 rounded-xl" style={{ backgroundColor: surfaceBg }}>
                    <p className="text-xs mb-0.5" style={{ color: textMuted }}>Reported</p>
                    <p className="text-xs font-semibold" style={{ color: textPrimary }}>{formatDateTime(viewRequest.created_at)}</p>
                  </div>
                </div>
                {viewRequest.assigned_team && (
                  <div className="p-3 bg-blue-50 rounded-xl">
                    <p className="text-xs text-blue-400 mb-0.5">Assigned Team</p>
                    <p className="text-sm font-semibold text-blue-900">{viewRequest.assigned_team.team_name}</p>
                  </div>
                )}
                {viewRequest.description && (
                  <div className="p-3 rounded-xl" style={{ backgroundColor: surfaceBg }}>
                    <p className="text-xs mb-1" style={{ color: textMuted }}>Description</p>
                    <p className="text-sm" style={{ color: textPrimary }}>{viewRequest.description}</p>
                  </div>
                )}
                <div className="p-3 rounded-xl" style={{ backgroundColor: surfaceBg }}>
                  <p className="text-xs mb-1" style={{ color: textMuted }}>GPS Coordinates</p>
                  <p className="text-sm font-mono" style={{ color: textPrimary }}>
                    {parseFloat(String(viewRequest.latitude)).toFixed(6)}, {parseFloat(String(viewRequest.longitude)).toFixed(6)}
                  </p>
                </div>
              </div>
              <div className="px-5 py-4 border-t flex gap-3 flex-shrink-0" style={{ borderColor: cardBorder }}>
                <button onClick={() => openGoogleMaps(viewRequest)}
                  className="flex-1 flex items-center justify-center gap-2 py-3 bg-emerald-600 text-white rounded-xl font-semibold hover:bg-emerald-700 transition-colors text-sm">
                  <Navigation size={15} /> Navigate
                </button>
                <button onClick={() => setViewRequest(null)}
                  className="px-5 py-3 rounded-xl font-semibold transition-colors text-sm"
                  style={btnSecondary}>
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

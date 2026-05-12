'use client';

import { useEffect, useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle, Users2, CheckCircle, User, Navigation, X, XCircle, Search, Filter, RefreshCw } from 'lucide-react';
import { rescueService } from '@/features/rescue/services/rescueService';
import { RescueRequest, RescueTeam } from '@/types/rescue.types';
import { RESCUE_STATUS_COLORS, RESCUE_STATUS_LABELS, EMERGENCY_TYPES, BARANGAYS } from '@/lib/constants';
import { formatRelative, formatDateTime } from '@/lib/formatters';
import { api } from '@/lib/axios-instance';
import { MAP_CENTER } from '@/lib/constants';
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
          <h1 className="text-xl sm:text-2xl font-black text-slate-900">Rescue Requests</h1>
          <p className="text-slate-500 text-xs sm:text-sm mt-0.5">
            {allRequests.length} total · {countFor('pending')} pending · {countFor('responding') + countFor('in_progress')} active
          </p>
        </div>
        <button onClick={handleRefresh} disabled={refreshing}
          className="flex items-center gap-2 px-3 py-2 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors">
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
                : 'bg-white text-slate-600 border-slate-200 hover:border-blue-300 hover:text-blue-600'
            }`}>
            {s.label}
            <span className={`rounded-full px-1.5 py-0.5 leading-none ${statusFilter === s.value ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'}`}>
              {countFor(s.value)}
            </span>
          </button>
        ))}
      </div>

      {/* Search + filters */}
      <div className="flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, barangay, type, ID..."
            className="w-full pl-9 pr-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
          />
        </div>
        <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}
          className="px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-slate-600">
          <option value="">All Types</option>
          {EMERGENCY_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
        </select>
        <select value={barangayFilter} onChange={(e) => setBarangayFilter(e.target.value)}
          className="px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-slate-600">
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
        <p className="text-xs text-slate-500 flex items-center gap-1">
          <Filter size={11} /> Showing {filtered.length} of {allRequests.length} requests
        </p>
      )}

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-4 space-y-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-16 bg-slate-100 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center px-4">
            <CheckCircle size={40} className="text-slate-200 mb-3" />
            <p className="text-slate-500 font-medium">No requests found</p>
            <p className="text-slate-400 text-sm mt-1">Try adjusting your filters</p>
          </div>
        ) : (
          <>
            {/* Desktop table header */}
            <div className="hidden md:grid grid-cols-[2fr_1.5fr_1fr_1fr_1fr_auto] gap-4 px-4 py-3 border-b border-slate-100 bg-slate-50 text-xs font-semibold text-slate-500 uppercase tracking-wide">
              <span>Citizen / Type</span>
              <span>Barangay</span>
              <span>Victims</span>
              <span>Status</span>
              <span>Reported</span>
              <span>Actions</span>
            </div>

            <div className="divide-y divide-slate-50">
              {filtered.map((req) => (
                <motion.div key={req.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  className="px-4 py-3 hover:bg-slate-50 transition-colors">

                  {/* Desktop row */}
                  <div className="hidden md:grid grid-cols-[2fr_1.5fr_1fr_1fr_1fr_auto] gap-4 items-center">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                        req.status === 'pending' ? 'bg-red-100' : req.status === 'completed' ? 'bg-green-100' : req.status === 'cancelled' ? 'bg-slate-100' : 'bg-blue-100'
                      }`}>
                        <AlertCircle size={14} className={
                          req.status === 'pending' ? 'text-red-600' : req.status === 'completed' ? 'text-green-600' : req.status === 'cancelled' ? 'text-slate-400' : 'text-blue-600'
                        } />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-900 truncate">{req.user?.full_name ?? '—'}</p>
                        <p className="text-xs text-slate-500 capitalize truncate">{req.emergency_type.replace(/_/g, ' ')} · #{req.id}</p>
                      </div>
                    </div>
                    <span className="text-sm text-slate-600 truncate">{req.user?.barangay ?? '—'}</span>
                    <span className="text-sm text-slate-600">{req.victim_count}</span>
                    <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-semibold w-fit ${RESCUE_STATUS_COLORS[req.status]}`}>
                      {RESCUE_STATUS_LABELS[req.status]}
                    </span>
                    <span className="text-xs text-slate-400">{formatRelative(req.created_at)}</span>
                    <div className="flex gap-1.5 flex-shrink-0">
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
                        className="flex items-center gap-1 px-2 py-1 bg-slate-100 text-slate-700 rounded-lg text-xs font-semibold hover:bg-slate-200 transition-colors">
                        <User size={11} /> View
                      </button>
                      <button onClick={() => openGoogleMaps(req)}
                        className="flex items-center gap-1 px-2 py-1 bg-emerald-600 text-white rounded-lg text-xs font-semibold hover:bg-emerald-700 transition-colors">
                        <Navigation size={11} /> Nav
                      </button>
                    </div>
                  </div>

                  {/* Mobile card */}
                  <div className="md:hidden">
                    <div className="flex items-start justify-between gap-2 mb-1.5">
                      <div className="flex items-center gap-2 min-w-0">
                        <div className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 ${
                          req.status === 'pending' ? 'bg-red-100' : req.status === 'completed' ? 'bg-green-100' : 'bg-blue-100'
                        }`}>
                          <AlertCircle size={13} className={req.status === 'pending' ? 'text-red-600' : req.status === 'completed' ? 'text-green-600' : 'text-blue-600'} />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-slate-900 capitalize leading-tight truncate">
                            {req.emergency_type.replace(/_/g, ' ')}
                          </p>
                          <p className="text-xs text-slate-500 truncate">{req.user?.full_name} · {req.user?.barangay}</p>
                        </div>
                      </div>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-semibold flex-shrink-0 ${RESCUE_STATUS_COLORS[req.status]}`}>
                        {RESCUE_STATUS_LABELS[req.status]}
                      </span>
                    </div>
                    <div className="text-xs text-slate-400 mb-2 pl-9 flex items-center gap-2 flex-wrap">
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
                        className="flex items-center gap-1 px-2.5 py-1 bg-slate-100 text-slate-700 rounded-lg text-xs font-semibold hover:bg-slate-200 transition-colors">
                        <User size={11} /> View
                      </button>
                      <button onClick={() => openGoogleMaps(req)}
                        className="flex items-center gap-1 px-2.5 py-1 bg-emerald-600 text-white rounded-lg text-xs font-semibold hover:bg-emerald-700 transition-colors">
                        <Navigation size={11} /> Nav
                      </button>
                    </div>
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
              className="bg-white rounded-t-3xl sm:rounded-2xl p-6 w-full sm:max-w-sm shadow-2xl">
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
          <div className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
            <motion.div initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 50 }}
              className="bg-white rounded-t-3xl sm:rounded-2xl w-full sm:max-w-md shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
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
                    <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-semibold ${RESCUE_STATUS_COLORS[viewRequest.status]}`}>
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
                    <p className="text-xs font-semibold text-slate-900">{formatDateTime(viewRequest.created_at)}</p>
                  </div>
                </div>
                {viewRequest.assigned_team && (
                  <div className="p-3 bg-blue-50 rounded-xl">
                    <p className="text-xs text-blue-400 mb-0.5">Assigned Team</p>
                    <p className="text-sm font-semibold text-blue-900">{viewRequest.assigned_team.team_name}</p>
                  </div>
                )}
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

'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Users, AlertCircle, Building, Users2, CheckCircle, Clock, TrendingUp, Activity } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { StatCard } from '@/components/cards/StatCard';
import { api } from '@/lib/axios-instance';
import { DashboardStats } from '@/types/api.types';
import { useSettingsStore } from '@/store/settingsStore';
import { formatRelative } from '@/lib/formatters';
import { RESCUE_STATUS_COLORS, RESCUE_STATUS_STYLES, RESCUE_STATUS_LABELS, getStatusStyle } from '@/lib/constants';

const CHART_COLORS = ['#1D4ED8', '#10B981', '#F59E0B', '#DC2626', '#8B5CF6'];

interface WeeklyData { day: string; requests: number; completed: number; }
interface PieData { name: string; value: number; }
interface RecentRequest {
  id: number; emergency_type: string; status: string; created_at: string;
  user?: { full_name: string; barangay: string };
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentRequests, setRecentRequests] = useState<RecentRequest[]>([]);
  const [weeklyData, setWeeklyData] = useState<WeeklyData[]>([]);
  const [pieData, setPieData] = useState<PieData[]>([]);
  const [loading, setLoading] = useState(true);
  const { darkMode } = useSettingsStore();

  const cardBg     = darkMode ? '#111827' : '#FFFFFF';
  const cardBorder  = darkMode ? '#1E2D45' : '#F1F5F9';
  const surfaceBg   = darkMode ? '#0A0F1E' : '#F8FAFC';
  const textPrimary = darkMode ? '#F1F5F9' : '#0F172A';
  const textMuted   = darkMode ? '#64748B' : '#64748B';
  const tooltipStyle = darkMode
    ? { backgroundColor: '#1C2333', border: '1px solid #30363D', borderRadius: '12px', fontSize: '12px', color: '#E6EDF3' }
    : { backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', fontSize: '12px', color: '#111827' };

  const tooltipLabelStyle = darkMode ? { color: '#8B949E' } : { color: '#64748b' };

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [statsRes, requestsRes, dailyRes, allReqsRes] = await Promise.all([
          api.get('/admin/dashboard'),
          api.get('/admin/rescue-requests', { params: { per_page: 5 } }),
          api.get('/admin/reports/daily-emergencies'),
          api.get('/admin/rescue-requests', { params: { per_page: 200 } }),
        ]);

        setStats(statsRes.data.data);
        setRecentRequests(requestsRes.data.data || []);

        // Build weekly chart from daily data
        const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        const daily: Array<{ date: string; count: number }> = dailyRes.data.data || [];
        const weekly = days.map((day, i) => {
          const match = daily.find((d) => new Date(d.date).getDay() === i);
          return { day, requests: match?.count ?? 0, completed: 0 };
        });
        setWeeklyData(weekly);

        // Build pie from ALL requests emergency types
        const allReqs: RecentRequest[] = allReqsRes.data.data || [];
        const typeCounts: Record<string, number> = {};
        allReqs.forEach((r) => {
          typeCounts[r.emergency_type] = (typeCounts[r.emergency_type] || 0) + 1;
        });
        setPieData(
          Object.entries(typeCounts).map(([name, value]) => ({
            name: name.replace(/_/g, ' '),
            value,
          }))
        );
      } catch (err) {
        console.error('Dashboard fetch error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black" style={{ color: textPrimary }}>Dashboard Overview</h1>
        <p className="text-sm mt-1" style={{ color: textMuted }}>Real-time monitoring — Santo Domingo, Nueva Ecija</p>
      </div>

      {/* Row 1 — 4 main info cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Users}       title="Total Citizens"      value={stats?.total_citizens ?? 0}       color="blue"    href="/admin/citizens"           loading={loading} />
        <StatCard icon={Users2}      title="Rescue Teams"        value={stats?.rescue_teams ?? 0}         color="violet"  href="/admin/teams"              loading={loading} />
        <StatCard icon={Building}    title="Evacuation Centers"  value={stats?.evacuation_centers ?? 0}   color="cyan"    href="/admin/evacuation"         loading={loading} />
        <StatCard icon={Activity}    title="Total Requests"      value={stats?.total_requests ?? 0}       color="emerald" href="/admin/rescue-requests"     loading={loading} />
      </div>

      {/* Row 2 — 4 operational cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={AlertCircle} title="Active Requests"     value={stats?.active_rescue_requests ?? 0} color="red"   loading={loading} />
        <StatCard icon={Clock}       title="Pending Requests"    value={stats?.pending_requests ?? 0}     color="amber"   loading={loading} />
        <StatCard icon={CheckCircle} title="Completed Today"     value={stats?.completed_today ?? 0}      color="green"   loading={loading} />
        <StatCard icon={TrendingUp}  title="Available Teams"     value={stats?.available_teams ?? 0}      color="sky"     loading={loading} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-2 rounded-2xl border p-6 shadow-sm"
          style={{ backgroundColor: cardBg, borderColor: cardBorder }}>
          <h2 className="text-base font-bold mb-4" style={{ color: textPrimary }}>Weekly Rescue Activity</h2>
          {loading ? (
            <div className="h-52 bg-slate-100 rounded-xl animate-pulse" />
          ) : weeklyData.every((d) => d.requests === 0) ? (
            <div className="h-52 flex items-center justify-center text-slate-400 text-sm">No data this week</div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={weeklyData}>
                <defs>
                  <linearGradient id="gReq" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#1D4ED8" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#1D4ED8" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#94a3b8' }} />
                <YAxis tick={{ fontSize: 12, fill: '#94a3b8' }} allowDecimals={false} />
                <Tooltip contentStyle={tooltipStyle} labelStyle={tooltipLabelStyle} />
                <Area type="monotone" dataKey="requests" stroke="#1D4ED8" fill="url(#gReq)" strokeWidth={2} name="Requests" />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="rounded-2xl border p-6 shadow-sm"
          style={{ backgroundColor: cardBg, borderColor: cardBorder }}>
          <h2 className="text-base font-bold mb-4" style={{ color: textPrimary }}>Emergency Types</h2>
          {loading ? (
            <div className="h-40 bg-slate-100 rounded-xl animate-pulse" />
          ) : pieData.length === 0 ? (
            <div className="h-40 flex items-center justify-center text-slate-400 text-sm">No requests yet</div>
          ) : (
            <>
              <ResponsiveContainer width="100%" height={160}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={40} outerRadius={70} dataKey="value">
                    {pieData.map((_, idx) => (
                      <Cell key={idx} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={tooltipStyle} labelStyle={tooltipLabelStyle} />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-1.5 mt-2">
                {pieData.map((item, idx) => (
                  <div key={item.name} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: CHART_COLORS[idx % CHART_COLORS.length] }} />
                      <span className="capitalize" style={{ color: textMuted }}>{item.name}</span>
                    </div>
                    <span className="font-bold" style={{ color: textPrimary }}>{item.value}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </motion.div>
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
        className="rounded-2xl border shadow-sm overflow-hidden"
        style={{ backgroundColor: cardBg, borderColor: cardBorder }}>
        <div className="p-6 border-b flex items-center justify-between" style={{ borderColor: cardBorder }}>
          <h2 className="text-base font-bold" style={{ color: textPrimary }}>Recent Rescue Requests</h2>
          <a href="/admin/rescue-requests" className="text-sm text-blue-600 hover:text-blue-700 font-medium">View all →</a>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr style={{ backgroundColor: surfaceBg }}>
                <th className="text-left text-xs font-semibold px-6 py-3" style={{ color: textMuted }}>ID</th>
                <th className="text-left text-xs font-semibold px-6 py-3" style={{ color: textMuted }}>Citizen</th>
                <th className="text-left text-xs font-semibold px-6 py-3" style={{ color: textMuted }}>Type</th>
                <th className="text-left text-xs font-semibold px-6 py-3" style={{ color: textMuted }}>Status</th>
                <th className="text-left text-xs font-semibold px-6 py-3" style={{ color: textMuted }}>Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i}>
                    {Array.from({ length: 5 }).map((_, j) => (
                      <td key={j} className="px-6 py-4"><div className="h-4 bg-slate-100 rounded animate-pulse" /></td>
                    ))}
                  </tr>
                ))
              ) : recentRequests.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-10 text-center text-slate-400 text-sm">No rescue requests yet</td>
                </tr>
              ) : (
                recentRequests.map((req) => (
                  <tr key={req.id} className="transition-colors"
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = darkMode ? '#1C2333' : '#F8FAFC')}
                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '')}>
                    <td className="px-6 py-4 text-sm font-mono" style={{ color: textMuted }}>#{req.id}</td>
                    <td className="px-6 py-4">
                      <p className="text-sm font-medium" style={{ color: textPrimary }}>{req.user?.full_name ?? '—'}</p>
                      <p className="text-xs" style={{ color: textMuted }}>{req.user?.barangay ?? '—'}</p>
                    </td>
                    <td className="px-6 py-4 text-sm capitalize" style={{ color: textMuted }}>{req.emergency_type.replace(/_/g, ' ')}</td>
                    <td className="px-6 py-4">
                      <span className="inline-flex px-2.5 py-1 rounded-full text-xs font-semibold"
                        style={getStatusStyle(req.status, darkMode)}>
                        {RESCUE_STATUS_LABELS[req.status]}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-500">{formatRelative(req.created_at)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
}

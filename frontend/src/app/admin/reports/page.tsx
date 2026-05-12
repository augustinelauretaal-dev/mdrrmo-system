'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, AreaChart, Area, Legend,
} from 'recharts';
import { BarChart3, AlertCircle, Users, Users2 } from 'lucide-react';
import { api } from '@/lib/axios-instance';
import { useSettingsStore } from '@/store/settingsStore';

interface MonthlyData  { month: number; requests: number; completed: number; }
interface DailyData    { date: string; count: number; }
interface RegData      { month: number; count: number; }
interface TeamData     { team_name: string; team_type: string; total: number; completed: number; cancelled: number; }

const MONTH_NAMES = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const DAY_NAMES   = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];

const TABS = [
  { key: 'overview',      label: 'Overview',         icon: BarChart3   },
  { key: 'rescue',        label: 'Rescue Analytics',  icon: AlertCircle },
  { key: 'registrations', label: 'Registrations',     icon: Users       },
  { key: 'teams',         label: 'Team Performance',  icon: Users2      },
];

function Empty({ label }: { label: string }) {
  return <div className="h-52 flex items-center justify-center text-slate-400 text-sm">{label}</div>;
}
function Skeleton({ h = 'h-52' }: { h?: string }) {
  return <div className={`${h} bg-slate-100 rounded-xl animate-pulse`} />;
}

export default function ReportsPage() {
  const [rescueData, setRescueData] = useState<Array<{ month: string; requests: number; completed: number }>>([]);
  const [dailyData,  setDailyData]  = useState<Array<{ day: string; emergencies: number }>>([]);
  const [regData,    setRegData]    = useState<Array<{ month: string; users: number }>>([]);
  const [teamData,   setTeamData]   = useState<TeamData[]>([]);
  const [loading,    setLoading]    = useState(true);
  const [tab,        setTab]        = useState('overview');
  const { darkMode } = useSettingsStore();

  const tooltipStyle = darkMode
    ? { backgroundColor: '#1C2333', border: '1px solid #30363D', borderRadius: '12px', fontSize: '12px', color: '#E6EDF3' }
    : { backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', fontSize: '12px', color: '#111827' };
  const tooltipLabelStyle = darkMode ? { color: '#8B949E' } : { color: '#64748b' };

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [rescueRes, dailyRes, regRes, teamRes] = await Promise.all([
          api.get('/admin/reports/rescue-analytics'),
          api.get('/admin/reports/daily-emergencies'),
          api.get('/admin/reports/registrations'),
          api.get('/admin/reports/rescue-per-team'),
        ]);

        setRescueData((rescueRes.data.data || []).map((d: MonthlyData) => ({
          month: MONTH_NAMES[d.month - 1] ?? `M${d.month}`,
          requests: d.requests, completed: d.completed,
        })));

        setDailyData((dailyRes.data.data || []).map((d: DailyData) => ({
          day: DAY_NAMES[new Date(d.date).getDay()],
          emergencies: d.count,
        })));

        setRegData((regRes.data.data || []).map((d: RegData) => ({
          month: MONTH_NAMES[d.month - 1] ?? `M${d.month}`,
          users: d.count,
        })));

        setTeamData(teamRes.data.data || []);
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  const totalRequests  = rescueData.reduce((s, d) => s + d.requests, 0);
  const totalCompleted = rescueData.reduce((s, d) => s + d.completed, 0);
  const totalUsers     = regData.reduce((s, d) => s + d.users, 0);
  const topTeam        = teamData[0];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-black text-slate-900">Reports & Analytics</h1>
        <p className="text-slate-500 text-sm mt-1">Rescue operations and system analytics</p>
      </div>

      {/* Sub-nav tabs */}
      <div className="flex gap-1 bg-slate-100 p-1 rounded-2xl w-fit overflow-x-auto scrollbar-hide">
        {TABS.map((t) => {
          const active = tab === t.key;
          return (
            <button key={t.key} onClick={() => setTab(t.key)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all whitespace-nowrap ${
                active ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
              }`}>
              <t.icon size={15} />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Tab content */}
      <AnimatePresence mode="wait">
        <motion.div key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.15 }}>

          {/* ── Overview ── */}
          {tab === 'overview' && (
            <div className="space-y-5">
              {/* Summary cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: 'Total Requests',  value: totalRequests,  bg: '#EFF6FF', color: '#1D4ED8' },
                  { label: 'Completed',        value: totalCompleted, bg: '#ECFDF5', color: '#059669' },
                  { label: 'New Citizens',     value: totalUsers,     bg: '#F5F3FF', color: '#7C3AED' },
                  { label: 'Top Team',         value: topTeam?.team_name ?? '—', bg: '#FFFBEB', color: '#D97706' },
                ].map((s) => (
                  <div key={s.label} className="p-4 rounded-2xl border"
                    style={{ backgroundColor: s.bg, borderColor: s.color + '30', color: s.color }}>
                    <p className="text-xs font-semibold opacity-70">{s.label}</p>
                    <p className="text-2xl font-black mt-1 truncate">{loading ? '—' : s.value}</p>
                  </div>
                ))}
              </div>

              {/* Mini charts */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
                  <p className="font-bold text-slate-900 mb-4 text-sm">Monthly Requests</p>
                  {loading ? <Skeleton /> : rescueData.length === 0 ? <Empty label="No data" /> : (
                    <ResponsiveContainer width="100%" height={200}>
                      <BarChart data={rescueData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                        <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                        <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} allowDecimals={false} />
                        <Tooltip contentStyle={tooltipStyle} labelStyle={tooltipLabelStyle} />
                        <Bar dataKey="requests" fill="#1D4ED8" radius={[4,4,0,0]} name="Requests" />
                        <Bar dataKey="completed" fill="#10B981" radius={[4,4,0,0]} name="Completed" />
                      </BarChart>
                    </ResponsiveContainer>
                  )}
                </div>
                <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
                  <p className="font-bold text-slate-900 mb-4 text-sm">Daily Emergencies</p>
                  {loading ? <Skeleton /> : dailyData.length === 0 ? <Empty label="No data this week" /> : (
                    <ResponsiveContainer width="100%" height={200}>
                      <AreaChart data={dailyData}>
                        <defs>
                          <linearGradient id="gE" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#DC2626" stopOpacity={0.2} />
                            <stop offset="95%" stopColor="#DC2626" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                        <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                        <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} allowDecimals={false} />
                        <Tooltip contentStyle={tooltipStyle} labelStyle={tooltipLabelStyle} />
                        <Area type="monotone" dataKey="emergencies" stroke="#DC2626" fill="url(#gE)" strokeWidth={2} name="Emergencies" />
                      </AreaChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ── Rescue Analytics ── */}
          {tab === 'rescue' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
                <h2 className="font-bold text-slate-900 mb-4">Monthly Rescue Analytics</h2>
                {loading ? <Skeleton /> : rescueData.length === 0 ? <Empty label="No rescue data yet" /> : (
                  <ResponsiveContainer width="100%" height={260}>
                    <BarChart data={rescueData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                      <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#94a3b8' }} />
                      <YAxis tick={{ fontSize: 12, fill: '#94a3b8' }} allowDecimals={false} />
                      <Tooltip contentStyle={tooltipStyle} labelStyle={tooltipLabelStyle} />
                      <Legend wrapperStyle={{ fontSize: '12px' }} />
                      <Bar dataKey="requests" fill="#1D4ED8" radius={[4,4,0,0]} name="Requests" />
                      <Bar dataKey="completed" fill="#10B981" radius={[4,4,0,0]} name="Completed" />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>

              <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
                <h2 className="font-bold text-slate-900 mb-4">Daily Emergencies (This Week)</h2>
                {loading ? <Skeleton /> : dailyData.length === 0 ? <Empty label="No data this week" /> : (
                  <ResponsiveContainer width="100%" height={260}>
                    <AreaChart data={dailyData}>
                      <defs>
                        <linearGradient id="gEmerg" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#DC2626" stopOpacity={0.2} />
                          <stop offset="95%" stopColor="#DC2626" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                      <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#94a3b8' }} />
                      <YAxis tick={{ fontSize: 12, fill: '#94a3b8' }} allowDecimals={false} />
                      <Tooltip contentStyle={tooltipStyle} labelStyle={tooltipLabelStyle} />
                      <Area type="monotone" dataKey="emergencies" stroke="#DC2626" fill="url(#gEmerg)" strokeWidth={2} name="Emergencies" />
                    </AreaChart>
                  </ResponsiveContainer>
                )}
              </div>

              {/* Summary table */}
              <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm lg:col-span-2">
                <h2 className="font-bold text-slate-900 mb-4">Monthly Summary</h2>
                {loading ? <Skeleton h="h-32" /> : rescueData.length === 0 ? <Empty label="No data" /> : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-slate-100">
                          <th className="text-left py-2 text-xs font-semibold text-slate-500">Month</th>
                          <th className="text-right py-2 text-xs font-semibold text-slate-500">Requests</th>
                          <th className="text-right py-2 text-xs font-semibold text-slate-500">Completed</th>
                          <th className="text-right py-2 text-xs font-semibold text-slate-500">Rate</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50">
                        {rescueData.map((d) => (
                          <tr key={d.month}>
                            <td className="py-2.5 font-medium text-slate-900">{d.month}</td>
                            <td className="py-2.5 text-right text-blue-600 font-semibold">{d.requests}</td>
                            <td className="py-2.5 text-right text-green-600 font-semibold">{d.completed}</td>
                            <td className="py-2.5 text-right text-slate-500">
                              {d.requests > 0 ? `${Math.round((d.completed / d.requests) * 100)}%` : '—'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ── Registrations ── */}
          {tab === 'registrations' && (
            <div className="space-y-5">
              <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
                <h2 className="font-bold text-slate-900 mb-4">Citizen Registrations (Monthly)</h2>
                {loading ? <Skeleton /> : regData.length === 0 ? <Empty label="No registration data yet" /> : (
                  <ResponsiveContainer width="100%" height={280}>
                    <LineChart data={regData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                      <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#94a3b8' }} />
                      <YAxis tick={{ fontSize: 12, fill: '#94a3b8' }} allowDecimals={false} />
                      <Tooltip contentStyle={tooltipStyle} labelStyle={tooltipLabelStyle} />
                      <Line type="monotone" dataKey="users" stroke="#1D4ED8" strokeWidth={2} dot={{ fill: '#1D4ED8', r: 4 }} name="New Citizens" />
                    </LineChart>
                  </ResponsiveContainer>
                )}
              </div>

              <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
                <h2 className="font-bold text-slate-900 mb-4">Monthly Breakdown</h2>
                {loading ? <Skeleton h="h-32" /> : regData.length === 0 ? <Empty label="No data" /> : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-slate-100">
                          <th className="text-left py-2 text-xs font-semibold text-slate-500">Month</th>
                          <th className="text-right py-2 text-xs font-semibold text-slate-500">New Citizens</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50">
                        {regData.map((d) => (
                          <tr key={d.month}>
                            <td className="py-2.5 font-medium text-slate-900">{d.month}</td>
                            <td className="py-2.5 text-right text-blue-600 font-semibold">{d.users}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ── Team Performance ── */}
          {tab === 'teams' && (
            <div className="space-y-5">
              <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
                <h2 className="font-bold text-slate-900 mb-4">Total Rescues per Team</h2>
                {loading ? <Skeleton /> : teamData.length === 0 ? <Empty label="No team data yet" /> : (
                  <ResponsiveContainer width="100%" height={Math.max(200, teamData.length * 56)}>
                    <BarChart data={teamData} layout="vertical" margin={{ left: 16 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
                      <XAxis type="number" tick={{ fontSize: 12, fill: '#94a3b8' }} allowDecimals={false} />
                      <YAxis type="category" dataKey="team_name" tick={{ fontSize: 12, fill: '#475569' }} width={120} />
                      <Tooltip contentStyle={tooltipStyle} labelStyle={tooltipLabelStyle} />
                      <Legend wrapperStyle={{ fontSize: '12px' }} />
                      <Bar dataKey="total"     fill="#1D4ED8" radius={[0,4,4,0]} name="Total" />
                      <Bar dataKey="completed" fill="#10B981" radius={[0,4,4,0]} name="Completed" />
                      <Bar dataKey="cancelled" fill="#F59E0B" radius={[0,4,4,0]} name="Cancelled" />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>

              <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
                <h2 className="font-bold text-slate-900 mb-4">Team Breakdown</h2>
                {loading ? <Skeleton h="h-32" /> : teamData.length === 0 ? <Empty label="No team data yet" /> : (
                  <div className="divide-y divide-slate-50">
                    {teamData.map((t) => {
                      const rate = t.total > 0 ? Math.round((t.completed / t.total) * 100) : 0;
                      return (
                        <div key={t.team_name} className="py-3 flex items-center justify-between gap-4">
                          <div className="min-w-0">
                            <p className="font-semibold text-slate-900 truncate">{t.team_name}</p>
                            <p className="text-xs text-slate-400 capitalize">{t.team_type.replace(/_/g, ' ')}</p>
                          </div>
                          <div className="flex items-center gap-4 text-xs flex-shrink-0">
                            <span className="text-blue-600 font-bold">{t.total} total</span>
                            <span className="text-green-600 font-semibold">{t.completed} done</span>
                            <span className="text-amber-500 font-semibold">{t.cancelled} cancelled</span>
                            <span className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded-full font-semibold">{rate}%</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

        </motion.div>
      </AnimatePresence>
    </div>
  );
}

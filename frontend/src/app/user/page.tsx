'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { AlertCircle, CheckCircle, Clock, MapPin, Bell, Shield } from 'lucide-react';
import { useAuthStore } from '@/features/auth/store/authStore';
import { rescueService } from '@/features/rescue/services/rescueService';
import { RescueRequest } from '@/types/rescue.types';
import { RESCUE_STATUS_COLORS, RESCUE_STATUS_LABELS } from '@/lib/constants';
import { formatRelative } from '@/lib/formatters';
import { StatCard } from '@/components/cards/StatCard';

export default function UserDashboardPage() {
  const { user } = useAuthStore();
  const [requests, setRequests] = useState<RescueRequest[]>([]);
  const [loading, setLoading] = useState(true);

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

  const pending = requests.filter((r) => r.status === 'pending').length;
  const active = requests.filter((r) => r.status === 'responding' || r.status === 'in_progress').length;
  const completed = requests.filter((r) => r.status === 'completed').length;

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-blue-600 to-blue-800 rounded-2xl p-6 text-white"
      >
        <div className="flex items-start justify-between">
          <div>
            <p className="text-blue-200 text-sm font-medium">Welcome back,</p>
            <h1 className="text-2xl font-black mt-1">{user?.full_name}</h1>
            <div className="flex items-center gap-2 mt-2 text-blue-200 text-sm">
              <MapPin size={14} />
              {user?.barangay}, Santo Domingo, Nueva Ecija
            </div>
          </div>
          <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center">
            <Shield size={28} className="text-white" />
          </div>
        </div>

        <div className="mt-4 p-3 bg-white/10 rounded-xl border border-white/20">
          <p className="text-sm text-blue-100">
            🚨 In case of emergency, press the <strong>SOS button</strong> (bottom right) to instantly alert MDRRMO.
          </p>
        </div>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard icon={Clock} title="Pending Requests" value={pending} variant="warning" loading={loading} />
        <StatCard icon={AlertCircle} title="Active Rescues" value={active} variant="alert" loading={loading} />
        <StatCard icon={CheckCircle} title="Completed" value={completed} variant="success" loading={loading} />
      </div>

      {/* Recent Requests */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden"
      >
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <h2 className="font-bold text-slate-900">My Rescue Requests</h2>
          <a href="/user/requests" className="text-sm text-blue-600 hover:text-blue-700 font-medium">View all →</a>
        </div>

        {loading ? (
          <div className="p-5 space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-16 bg-slate-100 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : requests.length === 0 ? (
          <div className="p-10 text-center">
            <Shield size={40} className="text-slate-200 mx-auto mb-3" />
            <p className="text-slate-500 font-medium">No rescue requests yet</p>
            <p className="text-slate-400 text-sm mt-1">Use the SOS button in an emergency</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-50">
            {requests.slice(0, 5).map((req) => (
              <div key={req.id} className="p-5 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                    req.status === 'pending' ? 'bg-yellow-100' :
                    req.status === 'completed' ? 'bg-green-100' : 'bg-blue-100'
                  }`}>
                    <AlertCircle size={18} className={
                      req.status === 'pending' ? 'text-yellow-600' :
                      req.status === 'completed' ? 'text-green-600' : 'text-blue-600'
                    } />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900 capitalize">
                      {req.emergency_type.replace('_', ' ')}
                    </p>
                    <p className="text-xs text-slate-500">{formatRelative(req.created_at)}</p>
                  </div>
                </div>
                <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${RESCUE_STATUS_COLORS[req.status]}`}>
                  {RESCUE_STATUS_LABELS[req.status]}
                </span>
              </div>
            ))}
          </div>
        )}
      </motion.div>

      {/* Emergency Tips */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-amber-50 border border-amber-200 rounded-2xl p-5"
      >
        <div className="flex items-center gap-2 mb-3">
          <Bell size={18} className="text-amber-600" />
          <h3 className="font-bold text-amber-900">Emergency Preparedness Tips</h3>
        </div>
        <ul className="space-y-2 text-sm text-amber-800">
          {[
            'Keep emergency supplies ready (water, food, first aid kit)',
            'Know your nearest evacuation center',
            'Save MDRRMO hotline: (044) 940-0000',
            'Enable location sharing for faster rescue response',
            'Have a family emergency plan ready',
          ].map((tip) => (
            <li key={tip} className="flex items-start gap-2">
              <span className="text-amber-500 mt-0.5">•</span>
              {tip}
            </li>
          ))}
        </ul>
      </motion.div>
    </div>
  );
}

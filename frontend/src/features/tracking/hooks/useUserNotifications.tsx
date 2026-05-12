'use client';

import { useEffect, useRef } from 'react';
import { api } from '@/lib/axios-instance';
import { useAuthStore } from '@/features/auth/store/authStore';
import { UserAlert } from '@/types/common.types';
import toast from 'react-hot-toast';

export function useUserNotifications() {
  const { user, token } = useAuthStore();
  const seenIds = useRef<Set<number>>(new Set());
  const isFirstLoad = useRef(true);

  useEffect(() => {
    if (!token || user?.role === 'admin') return;

    const poll = async () => {
      try {
        const { data } = await api.get('/notifications');
        const alerts: UserAlert[] = data.data || [];

        if (isFirstLoad.current) {
          alerts.forEach((a) => seenIds.current.add(a.id));
          isFirstLoad.current = false;
          return;
        }

        const newOnes = alerts.filter((a) => !seenIds.current.has(a.id));

        newOnes.forEach((alert) => {
          seenIds.current.add(alert.id);

          const icon = alert.alert_type === 'rescue_assigned' ? '🚑'
            : alert.alert_type === 'announcement' ? '📢'
            : '🔔';

          toast.custom(
            (t) => (
              <div
                className={`flex items-start gap-3 px-4 py-3 rounded-2xl shadow-2xl transition-all ${
                  t.visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
                }`}
                style={{
                  background: alert.alert_type === 'rescue_assigned' ? '#059669' : '#2563EB',
                  border: `2px solid ${alert.alert_type === 'rescue_assigned' ? '#10B981' : '#3B82F6'}`,
                  maxWidth: '360px',
                  boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
                }}
              >
                <span className="text-xl flex-shrink-0">{icon}</span>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-white text-sm leading-tight">{alert.title}</p>
                  <p className="text-white/80 text-xs mt-1">{alert.message}</p>
                </div>
                <button
                  onClick={() => toast.dismiss(t.id)}
                  className="flex-shrink-0 w-6 h-6 flex items-center justify-center rounded-full bg-white/20 hover:bg-white/30 text-white text-xs font-bold transition-colors mt-0.5"
                >
                  ✕
                </button>
              </div>
            ),
            { id: `alert-${alert.id}`, duration: 10000, position: 'bottom-right' }
          );
        });
      } catch {
        // ignore
      }
    };

    poll();
    const interval = setInterval(poll, 5000);
    return () => clearInterval(interval);
  }, [token, user?.role]);
}

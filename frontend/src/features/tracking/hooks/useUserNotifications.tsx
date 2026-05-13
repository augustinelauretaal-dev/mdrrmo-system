'use client';

import { useEffect, useRef } from 'react';
import { api } from '@/lib/axios-instance';
import { useAuthStore } from '@/features/auth/store/authStore';
import { UserAlert } from '@/types/common.types';
import { showNotifToast } from '@/components/common/NotifToast';
import { playBroadcastSound, playPopSound, unlockUserAudio } from '@/lib/userSounds';
import { useSettingsStore } from '@/store/settingsStore';

export function useUserNotifications() {
  const { user, token } = useAuthStore();
  const { soundAlerts } = useSettingsStore();
  const soundAlertsRef = useRef(soundAlerts);
  const seenIds = useRef<Set<number>>(new Set());
  const isFirstLoad = useRef(true);

  useEffect(() => { soundAlertsRef.current = soundAlerts; }, [soundAlerts]);

  // Unlock audio on first interaction
  useEffect(() => {
    window.addEventListener('pointerdown', unlockUserAudio, { once: true });
  }, []);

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
          showNotifToast(alert);
          if (soundAlertsRef.current) {
            if (alert.alert_type === 'announcement' || alert.alert_type === 'evacuation_order' || alert.alert_type === 'weather_warning') {
              playBroadcastSound();
            } else {
              playPopSound();
            }
          }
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

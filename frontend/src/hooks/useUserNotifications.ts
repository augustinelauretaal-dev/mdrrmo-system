'use client';

import { useEffect, useRef } from 'react';
import { getEcho } from '@/lib/echo';
import { useAuthStore } from '@/features/auth/store/authStore';
import { UserAlert } from '@/types/common.types';
import { showNotifToast } from '@/components/common/NotifToast';
import { playBroadcastSound, playPopSound, unlockUserAudio } from '@/lib/userSounds';
import { useSettingsStore } from '@/store/settingsStore';

interface UseUserNotificationsOptions {
  /** Called whenever a new alert arrives via WebSocket */
  onNewAlert: (alert: UserAlert) => void;
}

export function useUserNotifications({ onNewAlert }: UseUserNotificationsOptions) {
  const { user, token } = useAuthStore();
  const { soundAlerts } = useSettingsStore();
  const soundAlertsRef = useRef(soundAlerts);
  const onNewAlertRef = useRef(onNewAlert);

  useEffect(() => { soundAlertsRef.current = soundAlerts; }, [soundAlerts]);
  useEffect(() => { onNewAlertRef.current = onNewAlert; });

  // Unlock audio on first interaction
  useEffect(() => {
    window.addEventListener('pointerdown', unlockUserAudio, { once: true });
  }, []);

  function handleAlert(alert: UserAlert) {
    onNewAlertRef.current(alert);
    showNotifToast(alert);
    if (soundAlertsRef.current) {
      if (alert.alert_type === 'announcement' || alert.alert_type === 'evacuation_order' || alert.alert_type === 'weather_warning') {
        playBroadcastSound();
      } else {
        playPopSound();
      }
    }
  }

  useEffect(() => {
    if (!user?.id || !token) return;

    const echo = getEcho(token);

    // Private channel scoped to this user — matches channels.php `user.{id}`
    const channel = echo.private(`user.${user.id}`);

    // Rescue team assigned to this user's request
    channel.listen('.RescueAssigned', (data: { alert: UserAlert }) => {
      if (data?.alert) handleAlert(data.alert);
    });

    const publicChannel = echo.channel('announcements');
    publicChannel.listen('.AnnouncementBroadcasted', (data: { alert: UserAlert }) => {
      if (data?.alert) handleAlert(data.alert);
    });

    return () => {
      channel.stopListening('.RescueAssigned');
      publicChannel.stopListening('.AnnouncementBroadcasted');
    };
  }, [user?.id, token]);
}

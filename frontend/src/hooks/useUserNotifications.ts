'use client';

import { useEffect, useRef } from 'react';
import { getEcho } from '@/lib/echo';
import { useAuthStore } from '@/features/auth/store/authStore';
import { UserAlert } from '@/types/common.types';

interface UseUserNotificationsOptions {
  /** Called whenever a new alert arrives via WebSocket */
  onNewAlert: (alert: UserAlert) => void;
}

export function useUserNotifications({ onNewAlert }: UseUserNotificationsOptions) {
  const { user, token } = useAuthStore();
  const onNewAlertRef = useRef(onNewAlert);

  // Keep ref current so the listener closure never goes stale
  useEffect(() => {
    onNewAlertRef.current = onNewAlert;
  });

  useEffect(() => {
    if (!user?.id || !token) return;

    const echo = getEcho(token);

    // Private channel scoped to this user — matches channels.php `user.{id}`
    const channel = echo.private(`user.${user.id}`);

    // Rescue team assigned to this user's request
    channel.listen('.RescueAssigned', (data: { alert: UserAlert }) => {
      if (data?.alert) onNewAlertRef.current(data.alert);
    });

    // Announcement broadcast to all citizens
    const publicChannel = echo.channel('announcements');
    publicChannel.listen('.AnnouncementBroadcasted', (data: { alert: UserAlert }) => {
      if (data?.alert) onNewAlertRef.current(data.alert);
    });

    return () => {
      channel.stopListening('.RescueAssigned');
      publicChannel.stopListening('.AnnouncementBroadcasted');
    };
  }, [user?.id, token]);
}

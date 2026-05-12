'use client';

import { useEffect } from 'react';
import { getEcho } from '@/services/websocket';
import { useTrackingStore } from '@/features/tracking/store/trackingStore';
import { useAuthStore } from '@/features/auth/store/authStore';
import { useNotificationStore } from '@/store/notificationStore';
import { RescueRequest } from '@/types/rescue.types';
import toast from 'react-hot-toast';

export function useWebSocket() {
  const { token } = useAuthStore();
  const { addRescueRequest, updateRescueRequest, updateCitizenLocation, setConnected } = useTrackingStore();
  const { addNotification } = useNotificationStore();

  useEffect(() => {
    if (!token) return;

    const echo = getEcho();
    if (!echo) return;

    setConnected(true);

    echo.channel('rescue-requests')
      .listen('RescueRequested', (data: { request: RescueRequest }) => {
        const req = data.request;

        // Add to tracking store
        addRescueRequest(req);

        // Add to notification store
        addNotification({
          id: `rescue-${req.id}-${Date.now()}`,
          type: 'rescue_request',
          title: `🚨 New SOS — ${req.emergency_type.replace('_', ' ').toUpperCase()}`,
          message: `${req.user?.full_name ?? 'A citizen'} from ${req.user?.barangay ?? 'unknown barangay'} needs help. Victims: ${req.victim_count}`,
          data: req,
          is_read: false,
          created_at: new Date().toISOString(),
        });

        // Toast alert
        toast.error(
          `🚨 SOS from ${req.user?.full_name ?? 'Unknown'} — ${req.emergency_type.replace('_', ' ')}`,
          { duration: 10000, position: 'top-right' }
        );
      })
      .listen('RescueAssigned', (data: { request: RescueRequest }) => {
        updateRescueRequest(data.request.id, data.request);
      });

    echo.channel('location-updates')
      .listen('LocationUpdated', (data: { user_id: number; latitude: number; longitude: number }) => {
        updateCitizenLocation(data.user_id, data.latitude, data.longitude);
      });

    return () => {
      echo.leaveChannel('rescue-requests');
      echo.leaveChannel('location-updates');
      setConnected(false);
    };
  }, [token, addRescueRequest, updateRescueRequest, updateCitizenLocation, setConnected, addNotification]);
}

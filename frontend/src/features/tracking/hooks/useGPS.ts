'use client';

import { useState, useEffect, useRef } from 'react';
import { trackingService } from '@/features/tracking/services/trackingService';
import { useAuthStore } from '@/features/auth/store/authStore';

interface GPSState {
  latitude: number | null;
  longitude: number | null;
  accuracy: number | null;
  error: string | null;
  isTracking: boolean;
}

export function useGPS(autoStart = false) {
  const [state, setState] = useState<GPSState>({
    latitude: null,
    longitude: null,
    accuracy: null,
    error: null,
    isTracking: false,
  });
  const watchIdRef = useRef<number | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const { user } = useAuthStore();

  const startTracking = () => {
    if (!('geolocation' in navigator)) {
      setState((s) => ({ ...s, error: 'Geolocation not supported' }));
      return;
    }

    setState((s) => ({ ...s, isTracking: true, error: null }));

    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        const { latitude, longitude, accuracy } = pos.coords;
        setState((s) => ({ ...s, latitude, longitude, accuracy }));
      },
      (err) => setState((s) => ({ ...s, error: err.message, isTracking: false })),
      { enableHighAccuracy: true, maximumAge: 15000 }
    );

    // Send location to server every 30s
    if (user?.location_sharing_enabled) {
      intervalRef.current = setInterval(async () => {
        setState((s) => {
          if (s.latitude && s.longitude) {
            trackingService.updateLocation({
              latitude: s.latitude,
              longitude: s.longitude,
              accuracy: s.accuracy ?? undefined,
            }).catch(() => {});
          }
          return s;
        });
      }, 30000);
    }
  };

  const stopTracking = () => {
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setState((s) => ({ ...s, isTracking: false }));
  };

  useEffect(() => {
    if (autoStart) startTracking();
    return () => stopTracking();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoStart]);

  return { ...state, startTracking, stopTracking };
}

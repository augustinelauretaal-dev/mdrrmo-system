'use client';

import { useEffect, useRef } from 'react';
import { api } from '@/lib/axios-instance';
import { useNotificationStore } from '@/store/notificationStore';
import { useAuthStore } from '@/features/auth/store/authStore';
import { useTrackingStore } from '@/features/tracking/store/trackingStore';
import { useSettingsStore } from '@/store/settingsStore';
import { RescueRequest } from '@/types/rescue.types';
import toast from 'react-hot-toast';

let audioCtx: AudioContext | null = null;
let audioUnlocked = false;

function getAudioCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    try {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      audioCtx = new AC();
    } catch { return null; }
  }
  return audioCtx;
}

// Call this on any user interaction to unlock audio
export function unlockAudio() {
  if (audioUnlocked) return;
  const ctx = getAudioCtx();
  if (ctx && ctx.state === 'suspended') {
    ctx.resume().then(() => { audioUnlocked = true; });
  } else {
    audioUnlocked = true;
  }
}

function playAlarm() {
  try {
    const ctx = getAudioCtx();
    if (!ctx) return;
    const play = () => {
      const duration = 3.0;
      const cycleTime = 0.5;
      const cycles = Math.floor(duration / cycleTime);
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = 'sawtooth';
      gain.gain.setValueAtTime(0.4, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.0, ctx.currentTime + duration);
      for (let i = 0; i < cycles; i++) {
        const t = ctx.currentTime + i * cycleTime;
        osc.frequency.setValueAtTime(800, t);
        osc.frequency.linearRampToValueAtTime(1400, t + cycleTime / 2);
        osc.frequency.linearRampToValueAtTime(800, t + cycleTime);
      }
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + duration);
    };
    if (ctx.state === 'suspended') {
      ctx.resume().then(play);
    } else {
      play();
    }
  } catch { /* audio not supported */ }
}

export function useAdminNotifications() {
  const { user } = useAuthStore();
  const { addNotification, notifications } = useNotificationStore();
  const { setRescueRequests } = useTrackingStore();
  const { soundAlerts } = useSettingsStore();

  const soundAlertsRef = useRef(soundAlerts);
  useEffect(() => { soundAlertsRef.current = soundAlerts; }, [soundAlerts]);

  const seenIds = useRef<Set<number>>(
    new Set(notifications.map((n) => parseInt(n.id.replace('rescue-', ''))))
  );
  const isFirstLoad = useRef(true);

  useEffect(() => {
    if (user?.role !== 'admin') return;

    const poll = async () => {
      try {
        const { data } = await api.get('/admin/rescue-requests', { params: { per_page: 50 } });
        const requests: RescueRequest[] = data.data || [];

        // Always sync tracking store so LiveMap stays up to date
        setRescueRequests(requests);

        if (isFirstLoad.current) {
          requests.forEach((r) => seenIds.current.add(r.id));
          const pending = requests.filter((r) => r.status === 'pending');
          pending.forEach((req) => {
            addNotification({
              id: `rescue-${req.id}`,
              type: 'rescue_request',
              title: `🚨 SOS — ${req.emergency_type.replace(/_/g, ' ').toUpperCase()}`,
              message: `${req.user?.full_name ?? 'A citizen'} from ${req.user?.barangay ?? 'unknown'} needs help.`,
              data: req,
              is_read: false,
              created_at: req.created_at,
            });
          });
          isFirstLoad.current = false;
          return;
        }

        const newOnes = requests.filter(
          (r) => r.status === 'pending' && !seenIds.current.has(r.id)
        );

        newOnes.forEach((req) => {
          seenIds.current.add(req.id);

          addNotification({
            id: `rescue-${req.id}`,
            type: 'rescue_request',
            title: `🚨 SOS — ${req.emergency_type.replace(/_/g, ' ').toUpperCase()}`,
            message: `${req.user?.full_name ?? 'A citizen'} from ${req.user?.barangay ?? 'unknown'} needs help.`,
            data: req,
            is_read: false,
            created_at: req.created_at,
          });

          if (soundAlertsRef.current) playAlarm();

          toast.custom(
            (t) => (
              <div
                className={`flex items-start gap-3 px-4 py-3 rounded-2xl shadow-2xl transition-all ${
                  t.visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
                }`}
                style={{
                  background: '#DC2626',
                  border: '2px solid #ef4444',
                  maxWidth: '360px',
                  boxShadow: '0 20px 60px rgba(220,38,38,0.5)',
                }}
              >
                <span className="text-xl flex-shrink-0">🚨</span>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-white text-sm leading-tight">
                    SOS from {req.user?.full_name ?? 'Unknown'}
                  </p>
                  <p className="text-red-200 text-xs mt-1 capitalize">
                    {req.emergency_type.replace(/_/g, ' ')} · {req.user?.barangay ?? 'Unknown'}
                  </p>
                </div>
                <button
                  onClick={() => toast.dismiss(t.id)}
                  className="flex-shrink-0 w-6 h-6 flex items-center justify-center rounded-full bg-red-500 hover:bg-red-400 text-white text-xs font-bold transition-colors mt-0.5"
                >
                  ✕
                </button>
              </div>
            ),
            {
              id: `sos-${req.id}`,
              duration: 15000,
              position: 'bottom-right',
            }
          );
        });
      } catch {
        // ignore
      }
    };

    poll();
    const interval = setInterval(poll, 3000);
    return () => clearInterval(interval);
  }, [user?.role, addNotification, setRescueRequests]);
}

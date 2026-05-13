'use client';

import { useEffect, useRef } from 'react';
import { api } from '@/lib/axios-instance';
import { useNotificationStore } from '@/store/notificationStore';
import { useAuthStore } from '@/features/auth/store/authStore';
import { useTrackingStore } from '@/features/tracking/store/trackingStore';
import { useSettingsStore } from '@/store/settingsStore';
import { RescueRequest } from '@/types/rescue.types';
import toast from 'react-hot-toast';
import { Siren, Flame, Droplets, MountainSnow, Car, UserSearch, AlertTriangle, X } from 'lucide-react';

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
            (t) => <SosToast t={t} req={req} />,
            { id: `sos-${req.id}`, duration: 15000, position: 'bottom-right' }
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

// ── Emergency type config ──────────────────────────────────────────────────────
const emergencyConfig: Record<string, {
  Icon: React.ComponentType<{ size?: number; className?: string }>;
  label: string;
  iconBg: string;
  iconColor: string;
}> = {
  medical:        { Icon: Siren,         label: 'Medical Emergency', iconBg: 'bg-red-100',    iconColor: 'text-red-600'    },
  fire:           { Icon: Flame,         label: 'Fire',              iconBg: 'bg-orange-100', iconColor: 'text-orange-600' },
  flood:          { Icon: Droplets,      label: 'Flood',             iconBg: 'bg-blue-100',   iconColor: 'text-blue-600'   },
  landslide:      { Icon: MountainSnow,  label: 'Landslide',         iconBg: 'bg-amber-100',  iconColor: 'text-amber-700'  },
  accident:       { Icon: Car,           label: 'Accident',          iconBg: 'bg-yellow-100', iconColor: 'text-yellow-700' },
  missing_person: { Icon: UserSearch,    label: 'Missing Person',    iconBg: 'bg-purple-100', iconColor: 'text-purple-600' },
  other:          { Icon: AlertTriangle, label: 'Emergency',         iconBg: 'bg-slate-100',  iconColor: 'text-slate-600'  },
};

function SosToast({ t, req }: { t: { id: string; visible: boolean }; req: RescueRequest }) {
  const cfg = emergencyConfig[req.emergency_type] ?? emergencyConfig.other;
  const { Icon, label, iconBg, iconColor } = cfg;
  const name = req.user?.full_name ?? 'Unknown Citizen';
  const barangay = req.user?.barangay ?? 'Unknown Location';

  return (
    <div
      className={`
        w-[360px] bg-white rounded-2xl border border-slate-100 border-l-4 border-l-red-500
        overflow-hidden transition-all duration-300
        ${t.visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'}
      `}
      style={{ boxShadow: '0 8px 32px rgba(0,0,0,0.12), 0 2px 8px rgba(0,0,0,0.06)' }}
    >
      {/* Top urgency bar */}
      <div className="flex items-center gap-2 bg-red-600 px-4 py-2">
        <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
        <p className="text-[11px] font-bold uppercase tracking-widest text-white">Incoming SOS Request</p>
      </div>

      {/* Body */}
      <div className="flex items-start gap-3.5 p-4">
        <div className={`w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 ${iconBg}`}>
          <Icon size={20} className={iconColor} />
        </div>

        <div className="flex-1 min-w-0">
          <p className="text-sm font-bold text-slate-800 leading-snug">{name}</p>
          <div className="flex items-center gap-2 mt-1.5 flex-wrap">
            <span className="text-[11px] font-semibold bg-red-50 text-red-600 border border-red-200 px-2 py-0.5 rounded-md">
              {label}
            </span>
            <span className="text-[11px] text-slate-400 font-medium">Brgy. {barangay}</span>
          </div>
          {req.description && (
            <p className="text-xs text-slate-500 mt-1.5 leading-relaxed line-clamp-2">{req.description}</p>
          )}
        </div>

        <button
          onClick={() => toast.dismiss(t.id)}
          className="flex-shrink-0 w-7 h-7 flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
        >
          <X size={14} />
        </button>
      </div>
    </div>
  );
}

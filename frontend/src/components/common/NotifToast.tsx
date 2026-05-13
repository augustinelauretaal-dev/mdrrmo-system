'use client';

import toast from 'react-hot-toast';
import { ShieldAlert, XCircle, Megaphone, Building, CloudLightning, Users, Bell, X } from 'lucide-react';
import { UserAlert } from '@/types/common.types';

const typeConfig: Record<string, {
  Icon: React.ComponentType<{ size?: number; className?: string }>;
  iconBg: string;
  iconColor: string;
  accent: string;
  label: string;
}> = {
  rescue_assigned:  { Icon: ShieldAlert,    iconBg: 'bg-emerald-100', iconColor: 'text-emerald-600', accent: 'border-l-emerald-500', label: 'Rescue Assigned'   },
  rescue_cancelled: { Icon: XCircle,        iconBg: 'bg-red-100',     iconColor: 'text-red-500',     accent: 'border-l-red-500',     label: 'Request Cancelled' },
  announcement:     { Icon: Megaphone,      iconBg: 'bg-blue-100',    iconColor: 'text-blue-600',    accent: 'border-l-blue-500',    label: 'Announcement'      },
  evacuation_order: { Icon: Building,       iconBg: 'bg-orange-100',  iconColor: 'text-orange-600',  accent: 'border-l-orange-500',  label: 'Evacuation Order'  },
  weather_warning:  { Icon: CloudLightning, iconBg: 'bg-amber-100',   iconColor: 'text-amber-600',   accent: 'border-l-amber-500',   label: 'Weather Warning'   },
  team_update:      { Icon: Users,          iconBg: 'bg-purple-100',  iconColor: 'text-purple-600',  accent: 'border-l-purple-500',  label: 'Team Update'       },
};

export function NotifToast({ t, alert }: { t: { id: string; visible: boolean }; alert: UserAlert }) {
  const cfg = typeConfig[alert.alert_type] ?? {
    Icon: Bell, iconBg: 'bg-slate-100', iconColor: 'text-slate-600', accent: 'border-l-slate-400', label: 'Notification',
  };
  const { Icon, iconBg, iconColor, accent, label } = cfg;

  return (
    <div
      className={`
        flex items-start gap-3.5 w-[340px] bg-white rounded-2xl
        border border-slate-100 border-l-4 ${accent} p-4
        transition-all duration-300
        ${t.visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'}
      `}
      style={{ boxShadow: '0 8px 32px rgba(0,0,0,0.12), 0 2px 8px rgba(0,0,0,0.06)' }}
    >
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${iconBg}`}>
        <Icon size={18} className={iconColor} />
      </div>

      <div className="flex-1 min-w-0 pt-0.5">
        <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-0.5">{label}</p>
        <p className="text-sm font-bold text-slate-800 leading-snug">{alert.title}</p>
        <p className="text-xs text-slate-500 mt-1 leading-relaxed line-clamp-2">{alert.message}</p>
      </div>

      <button
        onClick={() => toast.dismiss(t.id)}
        className="flex-shrink-0 w-7 h-7 flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors mt-0.5"
      >
        <X size={14} />
      </button>
    </div>
  );
}

export function showNotifToast(alert: UserAlert) {
  toast.custom((t) => <NotifToast t={t} alert={alert} />, {
    id: `alert-${alert.id}`,
    duration: 10000,
    position: 'bottom-right',
  });
}

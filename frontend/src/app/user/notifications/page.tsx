'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, CheckCheck, AlertCircle, Radio, Building, X, Clock } from 'lucide-react';
import { UserAlert } from '@/types/common.types';
import { formatRelative } from '@/lib/formatters';
import { api } from '@/lib/axios-instance';
import { cn } from '@/lib/utils';
import { useSettingsStore } from '@/store/settingsStore';
import { useUserNotifications } from '@/hooks/useUserNotifications';
import toast from 'react-hot-toast';

const alertIcons: Record<string, React.ComponentType<{ size?: number; className?: string }>> = {
  announcement: Radio,
  rescue_assigned: AlertCircle,
  evacuation_order: Building,
  weather_warning: AlertCircle,
  team_update: AlertCircle,
};

const alertColors: Record<string, string> = {
  announcement: 'bg-blue-100 text-blue-600',
  rescue_assigned: 'bg-green-100 text-green-600',
  evacuation_order: 'bg-orange-100 text-orange-600',
  weather_warning: 'bg-yellow-100 text-yellow-600',
  team_update: 'bg-purple-100 text-purple-600',
};

const alertTypeLabels: Record<string, string> = {
  announcement: 'Announcement',
  rescue_assigned: 'Rescue Assigned',
  evacuation_order: 'Evacuation Order',
  weather_warning: 'Weather Warning',
  team_update: 'Team Update',
};

export default function NotificationsPage() {
  const [alerts, setAlerts] = useState<UserAlert[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<UserAlert | null>(null);
  const { darkMode } = useSettingsStore();

  const cardBg    = darkMode ? '#161B22' : '#FFFFFF';
  const cardBorder = darkMode ? '#30363D' : '#F1F5F9';
  const unreadBg  = darkMode ? '#1C2333' : '#EFF6FF';
  const unreadBorder = darkMode ? '#2563EB40' : '#BFDBFE';
  const textPrimary = darkMode ? '#E6EDF3' : '#0F172A';
  const textMuted   = darkMode ? '#8B949E' : '#4B5563';
  const dividerColor = darkMode ? '#21262D' : '#F1F5F9';
  const detailBg  = darkMode ? '#0D1117' : '#F8FAFC';

  const fetchAlerts = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/notifications');
      setAlerts(data.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAlerts(); }, []);

  // Real-time: prepend new alerts as they arrive via WebSocket
  useUserNotifications({
    onNewAlert: (alert) => {
      setAlerts((prev) => {
        // Avoid duplicates (announcement uses negative id as temp)
        const exists = prev.some((a) => a.id === alert.id);
        if (exists) return prev;
        return [alert, ...prev];
      });
      toast.success(alert.title, { duration: 4000 });
    },
  });

  const markAllRead = async () => {
    try {
      await api.put('/notifications/read-all');
      setAlerts((prev) => prev.map((a) => ({ ...a, is_read: true })));
      if (selected) setSelected((prev) => prev ? { ...prev, is_read: true } : null);
      toast.success('All notifications marked as read');
    } catch {
      toast.error('Failed to mark as read');
    }
  };

  const markOneRead = async (id: number) => {
    try {
      await api.put(`/notifications/${id}/read`);
      setAlerts((prev) => prev.map((a) => a.id === id ? { ...a, is_read: true } : a));
      if (selected?.id === id) setSelected((prev) => prev ? { ...prev, is_read: true } : null);
    } catch {
      // ignore
    }
  };

  const handleSelect = (alert: UserAlert) => {
    setSelected(alert);
    if (!alert.is_read) markOneRead(alert.id);
  };

  const unreadCount = alerts.filter((a) => !a.is_read).length;

  return (
    <div className="flex gap-4" style={{ height: 'calc(100vh - 120px)' }}>
      {/* ── Left column: list ── */}
      <div className="flex flex-col w-full md:w-80 lg:w-96 flex-shrink-0 min-h-0">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-2xl font-black" style={{ color: textPrimary }}>Notifications</h1>
            <p className="text-sm mt-1" style={{ color: textMuted }}>{unreadCount} unread</p>
          </div>
          {unreadCount > 0 && (
            <button
              onClick={markAllRead}
              className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700 font-medium"
            >
              <CheckCheck size={16} /> Mark all read
            </button>
          )}
        </div>

        {/* List */}
        {loading ? (
          <div className="space-y-3 overflow-y-auto flex-1">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-20 rounded-2xl animate-pulse"
                style={{ backgroundColor: darkMode ? '#1C2333' : '#F1F5F9' }} />
            ))}
          </div>
        ) : alerts.length === 0 ? (
          <div className="rounded-2xl border p-12 text-center"
            style={{ backgroundColor: cardBg, borderColor: cardBorder }}>
            <Bell size={40} className="text-slate-200 mx-auto mb-3" />
            <p className="font-medium" style={{ color: textMuted }}>No notifications yet</p>
            <p className="text-sm mt-1" style={{ color: textMuted }}>You will receive alerts from MDRRMO here</p>
          </div>
        ) : (
          <div className="space-y-2 overflow-y-auto flex-1 min-h-0 pr-1">
            {alerts.map((alert) => {
              const Icon = alertIcons[alert.alert_type] || Bell;
              const color = alertColors[alert.alert_type] || 'bg-slate-100 text-slate-600';
              const isSelected = selected?.id === alert.id;
              return (
                <motion.button
                  key={alert.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  onClick={() => handleSelect(alert)}
                  className="w-full flex items-start gap-3 p-3 rounded-2xl border text-left transition-all"
                  style={{
                    backgroundColor: isSelected
                      ? (darkMode ? '#1F2D3D' : '#DBEAFE')
                      : (!alert.is_read ? unreadBg : cardBg),
                    borderColor: isSelected
                      ? '#2563EB'
                      : (!alert.is_read ? unreadBorder : cardBorder),
                    boxShadow: isSelected ? '0 0 0 2px #2563EB33' : undefined,
                  }}
                >
                  <div className={cn('w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0', color)}>
                    <Icon size={16} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-1">
                      <p className="text-sm font-bold truncate" style={{ color: textPrimary }}>
                        {alert.title}
                      </p>
                      {!alert.is_read && (
                        <span className="w-2 h-2 bg-blue-600 rounded-full flex-shrink-0 mt-1.5" />
                      )}
                    </div>
                    <p className="text-xs truncate mt-0.5" style={{ color: textMuted }}>{alert.message}</p>
                    <p className="text-xs mt-1" style={{ color: darkMode ? '#6E7681' : '#94A3B8' }}>
                      {formatRelative(alert.created_at)}
                    </p>
                  </div>
                </motion.button>
              );
            })}
          </div>
        )}
      </div>

      {/* ── Right column: detail panel ── */}
      <div className="hidden md:flex flex-1 rounded-2xl border overflow-hidden min-h-0"
        style={{ backgroundColor: detailBg, borderColor: cardBorder }}>
        <AnimatePresence mode="wait">
          {selected ? (
            <motion.div
              key={selected.id}
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.18 }}
              className="flex flex-col w-full"
            >
              {/* Detail header */}
              <div className="flex items-center justify-between px-6 py-4 border-b"
                style={{ borderColor: dividerColor, backgroundColor: cardBg }}>
                <div className="flex items-center gap-3">
                  {(() => {
                    const Icon = alertIcons[selected.alert_type] || Bell;
                    const color = alertColors[selected.alert_type] || 'bg-slate-100 text-slate-600';
                    return (
                      <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0', color)}>
                        <Icon size={18} />
                      </div>
                    );
                  })()}
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide"
                      style={{ color: darkMode ? '#8B949E' : '#94A3B8' }}>
                      {alertTypeLabels[selected.alert_type] || selected.alert_type}
                    </p>
                    <p className="font-bold text-base" style={{ color: textPrimary }}>{selected.title}</p>
                  </div>
                </div>
                <button
                  onClick={() => setSelected(null)}
                  className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors hover:bg-slate-100"
                  style={{ color: textMuted }}
                >
                  <X size={16} />
                </button>
              </div>

              {/* Detail body */}
              <div className="flex-1 p-6 space-y-5">
                <div className="flex items-center gap-2 text-xs" style={{ color: textMuted }}>
                  <Clock size={13} />
                  <span>{formatRelative(selected.created_at)}</span>
                  {selected.is_read && (
                    <>
                      <span style={{ color: dividerColor }}>·</span>
                      <span className="text-green-500 font-medium">Read</span>
                    </>
                  )}
                </div>

                <div className="rounded-xl p-4 border"
                  style={{ backgroundColor: cardBg, borderColor: cardBorder }}>
                  <p className="text-sm leading-relaxed" style={{ color: textPrimary }}>
                    {selected.message}
                  </p>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center w-full h-full gap-3"
            >
              <Bell size={48} style={{ color: darkMode ? '#30363D' : '#E2E8F0' }} />
              <p className="font-medium" style={{ color: textMuted }}>Select a notification to view</p>
              <p className="text-sm" style={{ color: darkMode ? '#6E7681' : '#94A3B8' }}>
                Click any item from the list
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

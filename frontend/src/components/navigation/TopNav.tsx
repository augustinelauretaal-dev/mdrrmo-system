'use client';

import { useState, useEffect, useRef } from 'react';
import { Bell, Menu, CheckCheck, AlertCircle, Radio, Building, X, MapPin, Clock, Home, Users, Navigation, ExternalLink } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAppStore } from '@/store/appStore';
import { useAuthStore } from '@/features/auth/store/authStore';
import { useNotificationStore, AdminNotification } from '@/store/notificationStore';
import { useSettingsStore } from '@/store/settingsStore';
import { cn } from '@/lib/utils';
import { api } from '@/lib/axios-instance';
import { UserAlert } from '@/types/common.types';
import { formatRelative, formatDateTime } from '@/lib/formatters';
import { motion, AnimatePresence } from 'framer-motion';
import { RESCUE_STATUS_COLORS, RESCUE_STATUS_STYLES, RESCUE_STATUS_LABELS, getStatusStyle } from '@/lib/constants';

interface TopNavProps {
  title: string;
}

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
const emergencyColors: Record<string, string> = {
  medical: 'bg-green-100 text-green-700',
  fire: 'bg-red-100 text-red-700',
  flood: 'bg-blue-100 text-blue-700',
  landslide: 'bg-amber-100 text-amber-700',
  accident: 'bg-orange-100 text-orange-700',
  missing_person: 'bg-purple-100 text-purple-700',
  other: 'bg-slate-100 text-slate-700',
};

function LiveClock({ darkMode }: { darkMode: boolean }) {
  const [time, setTime] = useState(new Date());
  const { militaryTime } = useSettingsStore();

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const hh = militaryTime
    ? time.getHours().toString().padStart(2, '0')
    : (time.getHours() % 12 || 12).toString().padStart(2, '0');
  const mm = time.getMinutes().toString().padStart(2, '0');
  const ss = time.getSeconds().toString().padStart(2, '0');
  const ampm = !militaryTime ? (time.getHours() >= 12 ? ' PM' : ' AM') : '';
  const date = time.toLocaleDateString('en-PH', { weekday: 'short', month: 'short', day: 'numeric' });

  return (
    <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl border transition-colors"
      style={{
        backgroundColor: darkMode ? '#111827' : '#EFF6FF',
        borderColor: darkMode ? '#1E2D45' : '#DBEAFE',
      }}>
      <Clock size={13} style={{ color: darkMode ? '#8B949E' : '#2563EB' }} />
      <div className="text-right">
        <p className="text-xs font-black tabular-nums leading-none" style={{ color: darkMode ? '#E6EDF3' : '#1E40AF' }}>
          {hh}:{mm}<span className="opacity-60">:{ss}</span>{ampm}
        </p>
        <p className="text-[10px] leading-none mt-0.5" style={{ color: darkMode ? '#6E7681' : '#60A5FA' }}>{date}</p>
      </div>
    </div>
  );
}

function HoverBtn({ onClick, className, children, ariaLabel }: {
  onClick?: () => void; className?: string; children: React.ReactNode; ariaLabel?: string;
}) {
  const { darkMode } = useSettingsStore();
  return (
    <button onClick={onClick} aria-label={ariaLabel}
      className={cn('transition-colors rounded-lg', className)}
      onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = darkMode ? '#1A2235' : '#EFF6FF'; }}
      onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = ''; }}>
      {children}
    </button>
  );
}

export function TopNav({ title }: TopNavProps) {
  const { toggleSidebar } = useAppStore();
  const { user } = useAuthStore();
  const { notifications, unreadCount, markRead, markAllRead, clearAll } = useNotificationStore();
  const { darkMode } = useSettingsStore();
  const router = useRouter();

  const isAdmin = user?.role === 'admin';
  const [userAlerts, setUserAlerts] = useState<UserAlert[]>([]);
  const [loadingAlerts, setLoadingAlerts] = useState(false);
  const [open, setOpen] = useState(false);
  const [selectedNotif, setSelectedNotif] = useState<AdminNotification | null>(null);
  const [selectedUserAlert, setSelectedUserAlert] = useState<UserAlert | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const totalUnread = isAdmin ? unreadCount : userAlerts.filter((a) => !a.is_read).length;

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  useEffect(() => {
    if (!open || isAdmin) return;
    const fetch = async () => {
      setLoadingAlerts(true);
      try { const { data } = await api.get('/notifications'); setUserAlerts(data.data || []); }
      catch {} finally { setLoadingAlerts(false); }
    };
    fetch();
  }, [open, isAdmin]);

  useEffect(() => {
    if (isAdmin) return;
    const fetch = async () => {
      try { const { data } = await api.get('/notifications'); setUserAlerts(data.data || []); } catch {}
    };
    fetch();
    const interval = setInterval(fetch, 5000);
    return () => clearInterval(interval);
  }, [isAdmin]);

  const markUserAlertRead = async (id: number) => {
    try {
      await api.put(`/notifications/${id}/read`);
      setUserAlerts((prev) => prev.map((a) => a.id === id ? { ...a, is_read: true } : a));
    } catch {}
  };

  const markAllUserRead = async () => {
    try {
      await api.put('/notifications/read-all');
      setUserAlerts((prev) => prev.map((a) => ({ ...a, is_read: true })));
    } catch {}
  };

  const dropdownBg = darkMode ? '#111827' : '#FFFFFF';
  const dropdownBorder = darkMode ? '#1E2D45' : '#E5E7EB';
  const headerBg = darkMode ? '#0A0F1E' : '#F8FAFC';
  const notifHoverBg = darkMode ? '#1A2235' : '#F8FAFC';
  const navBg = darkMode ? '#0A0F1E' : '#FFFFFF';
  const navBorder = darkMode ? '#1E2D45' : '#F1F5F9';

  return (
    <>
    <header className="h-16 flex items-center justify-between px-4 sm:px-6 sticky top-0 z-30"
      style={{ backgroundColor: navBg, borderBottom: `1px solid ${navBorder}` }}>
      {/* Left: Hamburger + Title */}
      <div className="flex items-center gap-2 sm:gap-3">
        <HoverBtn onClick={toggleSidebar} ariaLabel="Toggle sidebar" className="p-2 text-slate-500">
          <Menu size={20} />
        </HoverBtn>
        <h1 className="text-base sm:text-lg font-bold text-slate-900 truncate max-w-[120px] sm:max-w-none">{title}</h1>
      </div>

      {/* Center: Live Clock — hidden on small screens */}
      <div className="hidden md:block absolute left-1/2 -translate-x-1/2">
        <LiveClock darkMode={darkMode} />
      </div>

      {/* Right: Notif + Home */}
      <div className="flex items-center gap-2">

        {/* Notification Bell */}
        <div className="relative" ref={dropdownRef}>
          <HoverBtn onClick={() => setOpen(!open)} ariaLabel="Notifications" className="relative p-2 text-slate-500">
            <Bell size={20} />
            {totalUnread > 0 && (
              <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }}
                className="absolute top-1 right-1 min-w-[18px] h-[18px] bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center px-1">
                {totalUnread > 99 ? '99+' : totalUnread}
              </motion.span>
            )}
          </HoverBtn>

          <AnimatePresence>
            {open && (
              <motion.div
                initial={{ opacity: 0, y: -8, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.95 }}
                transition={{ duration: 0.15 }}
                className="fixed sm:absolute left-2 right-2 sm:left-auto sm:right-0 top-16 sm:top-12 sm:w-96 rounded-2xl shadow-2xl overflow-hidden z-50"
                style={{ backgroundColor: dropdownBg, border: `1px solid ${dropdownBorder}` }}
              >
                {/* Header */}
                <div className="flex items-center justify-between px-4 py-3 border-b"
                  style={{ backgroundColor: headerBg, borderColor: dropdownBorder }}>
                  <div className="flex items-center gap-2">
                    <Bell size={15} className="text-slate-600" />
                    <span className="font-bold text-slate-900 text-sm">Notifications</span>
                    {totalUnread > 0 && (
                      <span className="bg-red-500 text-white text-xs font-bold px-1.5 py-0.5 rounded-full">
                        {totalUnread} new
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    {totalUnread > 0 && (
                      <button onClick={isAdmin ? markAllRead : markAllUserRead}
                        className="text-xs text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1">
                        <CheckCheck size={13} /> Mark all read
                      </button>
                    )}
                    {isAdmin && notifications.length > 0 && (
                      <button onClick={clearAll}
                        className="text-xs text-slate-400 hover:text-red-500 font-medium transition-colors">
                        Clear
                      </button>
                    )}
                    <button onClick={() => setOpen(false)} className="text-slate-400 hover:text-slate-600">
                      <X size={16} />
                    </button>
                  </div>
                </div>

                {/* Admin notifications */}
                {isAdmin && (
                  <div className="max-h-[420px] overflow-y-auto scrollbar-hide">
                    {notifications.length === 0 ? (
                      <div className="py-12 text-center">
                        <Bell size={32} className="text-slate-200 mx-auto mb-2" />
                        <p className="text-slate-400 text-sm font-medium">No notifications yet</p>
                        <p className="text-slate-300 text-xs mt-1">SOS alerts will appear here</p>
                      </div>
                    ) : (
                      notifications.map((notif: AdminNotification) => (
                        <button key={notif.id}
                          onClick={() => { markRead(notif.id); setSelectedNotif(notif); setOpen(false); }}
                          className="w-full flex items-start gap-3 px-4 py-3.5 transition-colors text-left border-b"
                          style={{ borderColor: dropdownBorder, backgroundColor: !notif.is_read ? (darkMode ? '#1A2235' : '#FFF5F5') : 'transparent' }}
                          onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = notifHoverBg; }}
                          onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = !notif.is_read ? (darkMode ? '#1A2235' : '#FFF5F5') : 'transparent'; }}
                        >
                          <div className={cn('w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5',
                            notif.type === 'rescue_request' ? 'bg-red-100 text-red-600' : 'bg-blue-100 text-blue-600')}>
                            <AlertCircle size={18} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2">
                              <p className={cn('text-sm font-bold leading-tight', !notif.is_read ? 'text-slate-900' : 'text-slate-600')}>
                                {notif.title}
                              </p>
                              {!notif.is_read && <span className="w-2 h-2 bg-red-500 rounded-full flex-shrink-0 mt-1.5" />}
                            </div>
                            <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">{notif.message}</p>
                            {notif.data && (
                              <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                                <span className={cn('text-xs font-semibold px-2 py-0.5 rounded-full capitalize',
                                  emergencyColors[notif.data.emergency_type] || 'bg-slate-100 text-slate-600')}>
                                  {notif.data.emergency_type.replace('_', ' ')}
                                </span>
                                <span className="flex items-center gap-1 text-xs text-slate-400">
                                  <MapPin size={10} />{notif.data.user?.barangay ?? 'Unknown'}
                                </span>
                              </div>
                            )}
                            <p className="text-xs text-slate-400 mt-1">{formatRelative(notif.created_at)}</p>
                          </div>
                        </button>
                      ))
                    )}
                  </div>
                )}

                {/* User notifications */}
                {!isAdmin && (
                  <div className="max-h-[420px] overflow-y-auto scrollbar-hide">
                    {loadingAlerts ? (
                      <div className="p-4 space-y-3">
                        {Array.from({ length: 3 }).map((_, i) => (
                          <div key={i} className="h-14 bg-slate-100 rounded-xl animate-pulse" />
                        ))}
                      </div>
                    ) : userAlerts.length === 0 ? (
                      <div className="py-12 text-center">
                        <Bell size={32} className="text-slate-200 mx-auto mb-2" />
                        <p className="text-slate-400 text-sm">No notifications yet</p>
                      </div>
                    ) : (
                      userAlerts.map((alert) => {
                        const Icon = alertIcons[alert.alert_type] || Bell;
                        const color = alertColors[alert.alert_type] || 'bg-slate-100 text-slate-600';
                        return (
                          <button key={alert.id} onClick={() => { markUserAlertRead(alert.id); setSelectedUserAlert(alert); setOpen(false); }}
                            className="w-full flex items-start gap-3 px-4 py-3 transition-colors text-left border-b"
                            style={{ borderColor: dropdownBorder, backgroundColor: !alert.is_read ? (darkMode ? '#1A2235' : '#EFF6FF') : 'transparent' }}
                            onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = notifHoverBg; }}
                            onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = !alert.is_read ? (darkMode ? '#1A2235' : '#EFF6FF') : 'transparent'; }}
                          >
                            <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5', color)}>
                              <Icon size={15} />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-start justify-between gap-2">
                                <p className={cn('text-sm font-semibold leading-tight', !alert.is_read ? 'text-slate-900' : 'text-slate-600')}>
                                  {alert.title}
                                </p>
                                {!alert.is_read && <span className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0 mt-1.5" />}
                              </div>
                              <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">{alert.message}</p>
                              <p className="text-xs text-slate-400 mt-1">{formatRelative(alert.created_at)}</p>
                            </div>
                          </button>
                        );
                      })
                    )}
                  </div>
                )}

                {/* Footer */}
                <div className="px-4 py-2.5 border-t" style={{ backgroundColor: headerBg, borderColor: dropdownBorder }}>
                  <a href={isAdmin ? '/admin/rescue-requests' : '/user/notifications'}
                    className="text-xs text-blue-600 hover:text-blue-700 font-medium"
                    onClick={() => setOpen(false)}>
                    View all {isAdmin ? 'rescue requests' : 'notifications'} →
                  </a>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Home button */}
        <Link
          href="/home"
          className="flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-xl transition-colors border bg-slate-50 text-slate-600 border-slate-200 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200"
        >
          <Home size={13} />
          <span className="hidden sm:inline">Home</span>
        </Link>
      </div>
    </header>

    {/* Notification Detail Modal */}
    <AnimatePresence>
      {selectedNotif && (
        <div className="fixed inset-0 bg-black/50 z-[200] flex items-center justify-center p-4">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
            className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden">

            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 bg-red-50 border-b border-red-100">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-red-100 rounded-xl flex items-center justify-center">
                  <AlertCircle size={18} className="text-red-600" />
                </div>
                <div>
                  <p className="font-bold text-slate-900 text-sm">{selectedNotif.title}</p>
                  <p className="text-xs text-slate-500">{formatRelative(selectedNotif.created_at)}</p>
                </div>
              </div>
              <button onClick={() => setSelectedNotif(null)} className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-white rounded-lg transition-colors">
                <X size={18} />
              </button>
            </div>

            {/* Body */}
            <div className="p-5 space-y-3">
              {selectedNotif.data && (
                <>
                  {/* Citizen info */}
                  <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl">
                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold flex-shrink-0">
                      {selectedNotif.data.user?.full_name?.[0] ?? '?'}
                    </div>
                    <div className="min-w-0">
                      <p className="font-bold text-slate-900 truncate">{selectedNotif.data.user?.full_name ?? '—'}</p>
                      <p className="text-xs text-slate-500 truncate">{selectedNotif.data.user?.email ?? '—'}</p>
                    </div>
                  </div>

                  {/* Details grid */}
                  <div className="grid grid-cols-2 gap-2">
                    <div className="p-3 bg-red-50 rounded-xl">
                      <p className="text-xs text-red-400 mb-0.5">Emergency Type</p>
                      <p className="text-sm font-bold text-red-700 capitalize">{selectedNotif.data.emergency_type.replace(/_/g, ' ')}</p>
                    </div>
                    <div className="p-3 bg-slate-50 rounded-xl">
                      <p className="text-xs text-slate-400 mb-0.5">Status</p>
                      <span className="inline-flex px-2.5 py-1 rounded-full text-xs font-semibold"
                        style={getStatusStyle(selectedNotif.data.status, darkMode)}>
                        {RESCUE_STATUS_LABELS[selectedNotif.data.status]}
                      </span>
                    </div>
                    <div className="p-3 bg-slate-50 rounded-xl">
                      <p className="text-xs text-slate-400 mb-0.5">Barangay</p>
                      <p className="text-sm font-semibold text-slate-900">{selectedNotif.data.user?.barangay ?? '—'}</p>
                    </div>
                    <div className="p-3 bg-slate-50 rounded-xl">
                      <p className="text-xs text-slate-400 mb-0.5">Victims</p>
                      <p className="text-sm font-bold text-slate-900">{selectedNotif.data.victim_count}</p>
                    </div>
                    <div className="p-3 bg-slate-50 rounded-xl">
                      <p className="text-xs text-slate-400 mb-0.5">Phone</p>
                      <p className="text-sm font-semibold text-slate-900">{selectedNotif.data.user?.phone_number ?? '—'}</p>
                    </div>
                    <div className="p-3 bg-slate-50 rounded-xl">
                      <p className="text-xs text-slate-400 mb-0.5">Reported</p>
                      <p className="text-xs font-semibold text-slate-900">{formatDateTime(selectedNotif.data.created_at)}</p>
                    </div>
                  </div>

                  {selectedNotif.data.description && (
                    <div className="p-3 bg-slate-50 rounded-xl">
                      <p className="text-xs text-slate-400 mb-1">Description</p>
                      <p className="text-sm text-slate-700">{selectedNotif.data.description}</p>
                    </div>
                  )}

                  <div className="p-3 bg-slate-50 rounded-xl">
                    <p className="text-xs text-slate-400 mb-1">GPS Coordinates</p>
                    <p className="text-sm font-mono text-slate-700">
                      {parseFloat(String(selectedNotif.data.latitude)).toFixed(6)}, {parseFloat(String(selectedNotif.data.longitude)).toFixed(6)}
                    </p>
                  </div>
                </>
              )}

              {!selectedNotif.data && (
                <p className="text-sm text-slate-600">{selectedNotif.message}</p>
              )}
            </div>

            {/* Footer actions */}
            <div className="px-5 py-4 border-t border-slate-100 flex gap-3">
              <button
                onClick={() => { setSelectedNotif(null); router.push('/admin/rescue-requests'); }}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors">
                <ExternalLink size={14} /> View Request
              </button>
              <button
                onClick={() => { setSelectedNotif(null); router.push('/admin/map'); }}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-emerald-600 text-white rounded-xl text-sm font-semibold hover:bg-emerald-700 transition-colors">
                <Navigation size={14} /> Go to Live Map
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
    {/* User Alert Detail Modal */}
    <AnimatePresence>
      {selectedUserAlert && (() => {
        const Icon = alertIcons[selectedUserAlert.alert_type] || Bell;
        const color = alertColors[selectedUserAlert.alert_type] || 'bg-slate-100 text-slate-600';
        const headerColors: Record<string, string> = {
          announcement: 'bg-blue-50 border-blue-100',
          rescue_assigned: 'bg-green-50 border-green-100',
          rescue_cancelled: 'bg-red-50 border-red-100',
          evacuation_order: 'bg-orange-50 border-orange-100',
          weather_warning: 'bg-yellow-50 border-yellow-100',
          team_update: 'bg-purple-50 border-purple-100',
        };
        const headerCls = headerColors[selectedUserAlert.alert_type] || 'bg-slate-50 border-slate-100';
        return (
          <div className="fixed inset-0 bg-black/50 z-[200] flex items-center justify-center p-4"
            onClick={() => setSelectedUserAlert(null)}>
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className={`flex items-center justify-between px-5 py-4 border-b ${headerCls}`}>
                <div className="flex items-center gap-3">
                  <div className={cn('w-9 h-9 rounded-xl flex items-center justify-center', color)}>
                    <Icon size={18} />
                  </div>
                  <div>
                    <p className="font-bold text-slate-900 text-sm">{selectedUserAlert.title}</p>
                    <p className="text-xs text-slate-500">{formatRelative(selectedUserAlert.created_at)}</p>
                  </div>
                </div>
                <button onClick={() => setSelectedUserAlert(null)}
                  className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-white rounded-lg transition-colors">
                  <X size={18} />
                </button>
              </div>

              {/* Body */}
              <div className="p-5 space-y-3">
                {/* Type badge */}
                <span className={cn('inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-lg', color)}>
                  <Icon size={11} />
                  {selectedUserAlert.alert_type.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())}
                </span>

                {/* Message */}
                <div className="p-4 bg-slate-50 rounded-xl">
                  <p className="text-xs text-slate-400 mb-1 font-semibold">Message</p>
                  <p className="text-sm text-slate-700 leading-relaxed">{selectedUserAlert.message}</p>
                </div>

                {/* Extra data fields if present */}
                {selectedUserAlert.data && Object.keys(selectedUserAlert.data).length > 0 && (
                  <div className="grid grid-cols-2 gap-2">
                    {Object.entries(selectedUserAlert.data).map(([key, val]) => (
                      typeof val === 'string' || typeof val === 'number' ? (
                        key !== 'id' && !key.endsWith('_id') ? (
                          <div key={key} className="p-3 bg-slate-50 rounded-xl">
                            <p className="text-xs text-slate-400 mb-0.5 capitalize">{key.replace(/_/g, ' ')}</p>
                            <p className="text-sm font-semibold text-slate-800 truncate">{String(val)}</p>
                          </div>
                        ) : null
                      ) : null
                    ))}
                  </div>
                )}

                <p className="text-xs text-slate-400">
                  Received: {formatDateTime(selectedUserAlert.created_at)}
                </p>
              </div>

              {/* Footer */}
              <div className="px-5 py-4 border-t border-slate-100">
                <button
                  onClick={() => setSelectedUserAlert(null)}
                  className="w-full py-2.5 bg-slate-100 text-slate-700 rounded-xl text-sm font-semibold hover:bg-slate-200 transition-colors">
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        );
      })()}
    </AnimatePresence>
    </>
  );
}
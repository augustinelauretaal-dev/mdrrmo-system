'use client';

import { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import dynamic from 'next/dynamic';
import { useMap } from 'react-leaflet';
import L from 'leaflet';
import {
  Building, Navigation, X, MapPin, Users, Phone,
  CheckCircle, AlertTriangle, XCircle, List,
} from 'lucide-react';
import { EvacuationCenter, CenterStatus } from '@/types/evacuation.types';
import { trackingService } from '@/features/tracking/services/trackingService';
import { useSettingsStore } from '@/store/settingsStore';
import { useAppStore } from '@/store/appStore';
import { MAP_CENTER, MAP_ZOOM } from '@/lib/constants';
import { cn } from '@/lib/utils';

if (typeof window !== 'undefined') {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  delete (L.Icon.Default.prototype as any)._getIconUrl;
  L.Icon.Default.mergeOptions({
    iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
    iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
    shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  });
}

const MapContainer = dynamic(() => import('react-leaflet').then((m) => m.MapContainer), { ssr: false });
const TileLayer    = dynamic(() => import('react-leaflet').then((m) => m.TileLayer),    { ssr: false });
const Marker       = dynamic(() => import('react-leaflet').then((m) => m.Marker),       { ssr: false });
const Popup        = dynamic(() => import('react-leaflet').then((m) => m.Popup),        { ssr: false });

// ── Status config ──────────────────────────────────────────────────────────────
const statusConfig: Record<CenterStatus, {
  label: string;
  color: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
}> = {
  open:    { label: 'Open',    color: 'bg-emerald-100 text-emerald-700 border-emerald-200', icon: CheckCircle   },
  closing: { label: 'Closing', color: 'bg-amber-100 text-amber-700 border-amber-200',       icon: AlertTriangle },
  closed:  { label: 'Closed',  color: 'bg-red-100 text-red-600 border-red-200',             icon: XCircle       },
};

const markerColors: Record<CenterStatus, string> = {
  open:    '#10B981',
  closing: '#F59E0B',
  closed:  '#EF4444',
};

// ── FlyTo ──────────────────────────────────────────────────────────────────────
function FlyTo({ location }: { location: [number, number] | null }) {
  const map = useMap();
  const prev = useRef('');
  useEffect(() => {
    if (!location) return;
    const key = location.join(',');
    if (key === prev.current) return;
    prev.current = key;
    map.flyTo(location, 16, { duration: 1.2 });
  }, [location, map]);
  return null;
}

// ── Occupancy bar ──────────────────────────────────────────────────────────────
function OccupancyBar({ pct }: { pct: number }) {
  const color = pct >= 90 ? 'bg-red-500' : pct >= 70 ? 'bg-amber-500' : 'bg-emerald-500';
  return (
    <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
      <div className={`h-full rounded-full transition-all ${color}`} style={{ width: `${Math.min(pct, 100)}%` }} />
    </div>
  );
}

// ── Page ───────────────────────────────────────────────────────────────────────
export default function UserMapPage() {
  const [centers, setCenters]   = useState<EvacuationCenter[]>([]);
  const [loading, setLoading]   = useState(true);
  const [selected, setSelected] = useState<EvacuationCenter | null>(null);
  const [flyTo, setFlyTo]       = useState<[number, number] | null>(null);
  const [isClient, setIsClient] = useState(false);
  const [panelOpen, setPanelOpen] = useState(true);
  const { darkMode } = useSettingsStore();
  const { sidebarOpen } = useAppStore();
  const sidebarWidth = sidebarOpen ? 256 : 0;

  useEffect(() => { setIsClient(true); }, []);

  useEffect(() => {
    trackingService.getEvacuationCenters()
      .then(setCenters)
      .finally(() => setLoading(false));
  }, []);

  const handleSelect = (center: EvacuationCenter) => {
    setSelected(center);
    setFlyTo([center.latitude, center.longitude]);
  };

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && selected) setSelected(null);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [selected]);

  const navigate = (center: EvacuationCenter) => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const { latitude, longitude } = pos.coords;
          window.open(`https://www.google.com/maps/dir/${latitude},${longitude}/${center.latitude},${center.longitude}`, '_blank');
        },
        () => {
          // fallback: no origin, let Google Maps ask
          window.open(`https://www.google.com/maps/dir/?api=1&destination=${center.latitude},${center.longitude}&travelmode=driving`, '_blank');
        }
      );
    } else {
      window.open(`https://www.google.com/maps/dir/?api=1&destination=${center.latitude},${center.longitude}&travelmode=driving`, '_blank');
    }
  };

  const openCount = centers.filter((c) => c.status === 'open').length;
  const totalCap  = centers.reduce((s, c) => s + c.capacity, 0);
  const totalOcc  = centers.reduce((s, c) => s + c.current_occupancy, 0);

  return (
    // Break out of the layout padding — fill from TopNav (64px) to bottom
    <div
      className="fixed right-0 bottom-0"
      style={{ top: 64, left: sidebarWidth, zIndex: 10, transition: 'left 0.3s' }}
    >
      {/* Full-bleed map */}
      {isClient ? (
        <MapContainer
          center={MAP_CENTER}
          zoom={MAP_ZOOM}
          style={{ width: '100%', height: '100%' }}
          className="z-0"
        >
          <FlyTo location={flyTo} />
          <TileLayer
            key={darkMode ? 'dark' : 'light'}
            url={darkMode
              ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
              : 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'}
            attribution={darkMode ? '&copy; CARTO' : '&copy; OpenStreetMap'}
          />
          {centers.map((center) => {
            const color = markerColors[center.status];
            const isActive = selected?.id === center.id;
            const icon = L.divIcon({
              className: '',
              iconSize: [36, 36],
              iconAnchor: [18, 18],
              html: `
                <div style="width:36px;height:36px;display:flex;align-items:center;justify-content:center;position:relative">
                  ${isActive ? `<span style="position:absolute;width:36px;height:36px;border-radius:50%;background:${color};opacity:0.35;animation:ping 1.2s cubic-bezier(0,0,0.2,1) infinite"></span>` : ''}
                  <div style="width:28px;height:28px;border-radius:50%;background:${color};border:3px solid #fff;box-shadow:0 2px 10px rgba(0,0,0,0.3);display:flex;align-items:center;justify-content:center">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>
                    </svg>
                  </div>
                </div>
                <style>@keyframes ping{75%,100%{transform:scale(2);opacity:0}}</style>
              `,
            });
            return (
              <Marker
                key={center.id}
                position={[center.latitude, center.longitude]}
                icon={icon}
                eventHandlers={{ click: () => handleSelect(center) }}
              >
                <Popup>
                  <div className="text-sm min-w-[190px]">
                    <p className="font-bold text-slate-800 mb-1">{center.name}</p>
                    <p className="text-slate-500 text-xs mb-2">{center.address}</p>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="text-slate-500">Occupancy</span>
                      <span className="font-semibold">{center.current_occupancy} / {center.capacity}</span>
                    </div>
                    <OccupancyBar pct={center.occupancy_percentage} />
                    <button
                      onClick={() => navigate(center)}
                      className="mt-3 w-full flex items-center justify-center gap-1.5 py-2 bg-blue-600 text-white rounded-lg text-xs font-semibold hover:bg-blue-700 transition-colors"
                    >
                      <Navigation size={11} /> Navigate
                    </button>
                  </div>
                </Popup>
              </Marker>
            );
          })}
        </MapContainer>
      ) : (
        <div className="w-full h-full bg-slate-100 animate-pulse flex items-center justify-center">
          <p className="text-slate-400 text-sm">Loading map...</p>
        </div>
      )}

      {/* ── Stats pill (top center) ── */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 z-[400] flex items-center gap-3 bg-white rounded-xl shadow-lg px-4 py-2">
        {(Object.entries(statusConfig) as [CenterStatus, typeof statusConfig[CenterStatus]][]).map(([key, cfg]) => {
          const count = centers.filter((c) => c.status === key).length;
          return (
            <div key={key} className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: markerColors[key] }} />
              <span className="text-xs font-medium text-slate-600">{cfg.label} <span className="font-bold text-slate-800">{count}</span></span>
            </div>
          );
        })}
        <span className="text-slate-200">|</span>
        <span className="text-xs text-slate-500">{totalOcc.toLocaleString()} / {totalCap.toLocaleString()} occupied</span>
      </div>

      {/* ── LIVE badge (bottom left) ── */}
      <div className="absolute bottom-6 left-4 z-[400] flex items-center gap-2 bg-white rounded-xl shadow-lg px-3 py-2">
        <div className="relative flex items-center justify-center w-4 h-4">
          <span className="absolute inline-flex w-4 h-4 rounded-full bg-green-500 opacity-75 animate-ping" />
          <span className="relative inline-flex w-2.5 h-2.5 rounded-full bg-green-600" />
        </div>
        <span className="text-xs font-semibold text-slate-700">LIVE</span>
      </div>

      {/* ── Panel toggle button (only when panel is closed) ── */}
      {!panelOpen && (
        <button
          onClick={() => setPanelOpen(true)}
          className="absolute top-4 right-4 z-[400] flex items-center gap-2 bg-white rounded-xl shadow-lg px-3 py-2 text-slate-600 hover:text-slate-900 transition-colors"
          title="Show centers"
        >
          <List size={15} />
          <span className="text-xs font-semibold">Centers</span>
        </button>
      )}

      {/* ── Side panel ── */}
      <AnimatePresence>
        {panelOpen && (
          <motion.div
            initial={{ opacity: 0, x: 320 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 320 }}
            transition={{ type: 'spring', damping: 28, stiffness: 260 }}
            className="absolute top-0 right-0 bottom-0 z-[400] flex flex-col shadow-2xl"
            style={{
              width: 300,
              backgroundColor: darkMode ? '#161B22' : '#FFFFFF',
              borderLeft: `1px solid ${darkMode ? '#30363D' : '#F1F5F9'}`,
            }}
          >
            {/* Panel header */}
            <div
              className="flex items-center justify-between px-4 py-3 flex-shrink-0 border-b"
              style={{ borderColor: darkMode ? '#30363D' : '#F1F5F9' }}
            >
              <div>
                <p className="text-sm font-bold" style={{ color: darkMode ? '#E6EDF3' : '#0F172A' }}>
                  Evacuation Centers
                </p>
                <p className="text-xs mt-0.5" style={{ color: darkMode ? '#8B949E' : '#64748B' }}>
                  {openCount} open · {centers.length} total
                </p>
              </div>
              <button
                onClick={() => setPanelOpen(false)}
                className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-slate-100 transition-colors"
                style={{ color: darkMode ? '#8B949E' : '#94A3B8' }}
              >
                <X size={15} />
              </button>
            </div>

            {/* Center list */}
            <div className="flex-1 overflow-y-auto min-h-0">
              {loading ? (
                <div className="p-3 space-y-2">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="h-20 rounded-xl animate-pulse"
                      style={{ backgroundColor: darkMode ? '#1C2333' : '#F1F5F9' }} />
                  ))}
                </div>
              ) : centers.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full gap-2 py-12">
                  <Building size={32} style={{ color: darkMode ? '#30363D' : '#E2E8F0' }} />
                  <p className="text-sm font-medium" style={{ color: darkMode ? '#8B949E' : '#64748B' }}>No centers found</p>
                </div>
              ) : (
                centers.map((center) => {
                  const cfg = statusConfig[center.status];
                  const StatusIcon = cfg.icon;
                  const isActive = selected?.id === center.id;
                  return (
                    <button
                      key={center.id}
                      onClick={() => handleSelect(center)}
                      className="w-full text-left p-3.5 border-b transition-all"
                      style={{
                        borderColor: darkMode ? '#21262D' : '#F1F5F9',
                        backgroundColor: isActive
                          ? (darkMode ? '#1E3A5F' : '#EFF6FF')
                          : 'transparent',
                        borderLeft: isActive ? '3px solid #3B82F6' : '3px solid transparent',
                      }}
                    >
                      <div className="flex items-start gap-2.5">
                        <div
                          className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5"
                          style={{ backgroundColor: markerColors[center.status] + '20' }}
                        >
                          <Building size={14} style={{ color: markerColors[center.status] }} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-1.5 mb-0.5">
                            <p className="text-xs font-bold leading-snug truncate"
                              style={{ color: darkMode ? '#E6EDF3' : '#0F172A' }}>
                              {center.name}
                            </p>
                            <span className={cn('text-[9px] font-bold px-1.5 py-0.5 rounded border flex-shrink-0 flex items-center gap-0.5', cfg.color)}>
                              <StatusIcon size={8} /> {cfg.label}
                            </span>
                          </div>
                          <p className="text-[11px] truncate mb-1.5" style={{ color: darkMode ? '#8B949E' : '#64748B' }}>
                            <MapPin size={9} className="inline mr-0.5" />
                            {center.barangay ?? center.address}
                          </p>
                          <div className="space-y-1">
                            <div className="flex items-center justify-between text-[11px]"
                              style={{ color: darkMode ? '#8B949E' : '#64748B' }}>
                              <span className="flex items-center gap-1"><Users size={9} /> {center.current_occupancy} / {center.capacity}</span>
                              <span className="font-semibold">{center.occupancy_percentage}%</span>
                            </div>
                            <OccupancyBar pct={center.occupancy_percentage} />
                          </div>
                        </div>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Detail modal ── */}
      <AnimatePresence>
        {selected && (
          <div className="absolute inset-0 bg-black/50 z-[500] flex items-end sm:items-center justify-center p-0 sm:p-4"
            onClick={() => setSelected(null)}>
            <motion.div
              initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 50 }}
              className="bg-white rounded-t-3xl sm:rounded-2xl w-full sm:max-w-md shadow-2xl overflow-hidden max-h-[85vh] flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 bg-slate-50 flex-shrink-0">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                    style={{ backgroundColor: markerColors[selected.status] + '20' }}>
                    <Building size={18} style={{ color: markerColors[selected.status] }} />
                  </div>
                  <div>
                    <p className="font-bold text-slate-900 leading-snug">{selected.name}</p>
                    <p className="text-xs text-slate-500">{selected.address}</p>
                  </div>
                </div>
                <button onClick={() => setSelected(null)}
                  className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors">
                  <X size={18} />
                </button>
              </div>

              {/* Body */}
              <div className="p-5 space-y-4 overflow-y-auto flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  {(() => {
                    const cfg = statusConfig[selected.status];
                    const StatusIcon = cfg.icon;
                    return (
                      <span className={cn('flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-lg border', cfg.color)}>
                        <StatusIcon size={12} /> {cfg.label}
                      </span>
                    );
                  })()}
                  {selected.barangay && (
                    <span className="flex items-center gap-1 text-xs text-slate-500 font-medium">
                      <MapPin size={11} /> Brgy. {selected.barangay}
                    </span>
                  )}
                </div>

                <div className="p-4 bg-slate-50 rounded-xl space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold text-slate-500 flex items-center gap-1.5"><Users size={12} /> Occupancy</p>
                    <p className="text-sm font-bold text-slate-800">
                      {selected.current_occupancy} <span className="font-normal text-slate-400">/ {selected.capacity}</span>
                    </p>
                  </div>
                  <OccupancyBar pct={selected.occupancy_percentage} />
                  <p className="text-xs text-slate-400 text-right">{selected.occupancy_percentage}% full</p>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {selected.contact_person && (
                    <div className="p-3 bg-slate-50 rounded-xl col-span-2">
                      <p className="text-xs text-slate-400 mb-0.5">Contact Person</p>
                      <p className="text-sm font-semibold text-slate-800">{selected.contact_person}</p>
                    </div>
                  )}
                  {selected.contact_number && (
                    <div className="p-3 bg-slate-50 rounded-xl col-span-2">
                      <p className="text-xs text-slate-400 mb-0.5 flex items-center gap-1"><Phone size={10} /> Phone</p>
                      <a href={`tel:${selected.contact_number}`}
                        className="text-sm font-semibold text-blue-600 hover:underline">{selected.contact_number}</a>
                    </div>
                  )}
                </div>

                {selected.facilities && selected.facilities.length > 0 && (
                  <div>
                    <p className="text-xs font-semibold text-slate-500 mb-2">Facilities</p>
                    <div className="flex flex-wrap gap-1.5">
                      {selected.facilities.map((f) => (
                        <span key={f} className="text-xs bg-blue-50 text-blue-700 border border-blue-200 px-2 py-0.5 rounded-lg font-medium">{f}</span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="px-5 py-4 border-t border-slate-100 flex gap-3 flex-shrink-0">
                <button onClick={() => navigate(selected)}
                  className="flex-1 flex items-center justify-center gap-2 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-colors text-sm">
                  <Navigation size={15} /> Navigate
                </button>
                <button onClick={() => setSelected(null)}
                  className="px-5 py-3 bg-slate-100 text-slate-700 rounded-xl font-semibold hover:bg-slate-200 transition-colors text-sm">
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

'use client';

import { useEffect, useState, useRef } from 'react';
import dynamic from 'next/dynamic';
import { useMap } from 'react-leaflet';
import L from 'leaflet';
import { useTrackingStore } from '@/features/tracking/store/trackingStore';
import { trackingService } from '@/features/tracking/services/trackingService';
import { MAP_CENTER, MAP_ZOOM } from '@/lib/constants';
import { useSettingsStore } from '@/store/settingsStore';

delete (L.Icon.Default.prototype as unknown as Record<string, unknown>)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const MapContainer = dynamic(() => import('react-leaflet').then((m) => m.MapContainer), { ssr: false });
const TileLayer    = dynamic(() => import('react-leaflet').then((m) => m.TileLayer),    { ssr: false });
const Marker       = dynamic(() => import('react-leaflet').then((m) => m.Marker),       { ssr: false });
const Popup        = dynamic(() => import('react-leaflet').then((m) => m.Popup),        { ssr: false });

function FlyToLocation({ location }: { location: [number, number] | null | undefined }) {
  const map = useMap();
  useEffect(() => {
    if (!location) return;
    const [lat, lng] = location;
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;
    try {
      const isDefault = lat === MAP_CENTER[0] && lng === MAP_CENTER[1];
      map.flyTo([lat, lng], isDefault ? MAP_ZOOM : 16, { duration: 1.2 });
    } catch { /* ignore */ }
  }, [location?.[0], location?.[1], map]);
  return null;
}

interface LiveMapProps {
  focusLocation?: [number, number] | null;
}

export function LiveMap({ focusLocation }: LiveMapProps = {}) {
  const { rescueRequests, setCitizens, setRescueRequests, setEvacuationCenters, setTeams } = useTrackingStore();
  const { darkMode } = useSettingsStore();
  const [isClient, setIsClient] = useState(false);
  const [autoFocus, setAutoFocus] = useState<[number, number] | null>(null);
  const prevCountRef = useRef(0);

  useEffect(() => { setIsClient(true); }, []);

  // Auto-focus when a new pending request is added; reset to default when all resolved
  useEffect(() => {
    const pending = rescueRequests.filter((r) => r.status === 'pending');
    if (pending.length > 0 && pending.length > prevCountRef.current) {
      const newest = pending[0];
      const lat = parseFloat(String(newest.latitude));
      const lng = parseFloat(String(newest.longitude));
      if (isFinite(lat) && isFinite(lng)) setAutoFocus([lat, lng]);
    } else if (pending.length === 0 && prevCountRef.current > 0) {
      setAutoFocus(MAP_CENTER);
    }
    prevCountRef.current = pending.length;
  }, [rescueRequests]);

  useEffect(() => {
    const fetchMapData = async () => {
      try {
        const data = await trackingService.getLiveMapData();
        setCitizens(data.citizens as Parameters<typeof setCitizens>[0]);
        setRescueRequests(data.rescue_requests as Parameters<typeof setRescueRequests>[0]);
        setEvacuationCenters(data.evacuation_centers as Parameters<typeof setEvacuationCenters>[0]);
        setTeams(data.teams as Parameters<typeof setTeams>[0]);
      } catch {}
    };
    fetchMapData();
    const interval = setInterval(fetchMapData, 30000);
    return () => clearInterval(interval);
  }, [setCitizens, setRescueRequests, setEvacuationCenters, setTeams]);

  if (!isClient) {
    return (
      <div className="w-full h-full bg-slate-100 animate-pulse rounded-xl flex items-center justify-center">
        <p className="text-slate-400 text-sm">Loading map...</p>
      </div>
    );
  }

  const activeRequests = rescueRequests.filter(
    (r) => (r.status === 'pending' || r.status === 'responding' || r.status === 'in_progress') &&
      isFinite(parseFloat(String(r.latitude))) && isFinite(parseFloat(String(r.longitude)))
  );

  return (
    <div className="relative w-full h-full rounded-xl overflow-hidden">
      <MapContainer center={MAP_CENTER} zoom={MAP_ZOOM} style={{ width: '100%', height: '100%' }} className="z-0">
        <FlyToLocation location={(() => {
          const loc = autoFocus ?? focusLocation;
          if (!loc) return null;
          const [lat, lng] = loc;
          if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
          return [lat, lng] as [number, number];
        })()} />
        <TileLayer
          key={darkMode ? 'dark' : 'light'}
          url={darkMode
            ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
            : 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
          }
          attribution={darkMode
            ? '&copy; <a href="https://carto.com">CARTO</a>'
            : '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          }
        />

        {activeRequests.map((req) => {
          const lat = parseFloat(String(req.latitude));
          const lng = parseFloat(String(req.longitude));
          const icon = L.divIcon({
            className: '',
            iconSize: [40, 40],
            iconAnchor: [20, 20],
            html: `
              <div style="position:relative;width:40px;height:40px;display:flex;align-items:center;justify-content:center">
                <span style="position:absolute;width:40px;height:40px;border-radius:50%;background:rgba(239,68,68,0.5);animation:ping 1.2s cubic-bezier(0,0,0.2,1) infinite"></span>
                <span style="position:absolute;width:40px;height:40px;border-radius:50%;background:rgba(239,68,68,0.3);animation:ping 1.2s cubic-bezier(0,0,0.2,1) infinite;animation-delay:0.4s"></span>
                <span style="position:relative;width:16px;height:16px;border-radius:50%;background:#DC2626;border:2px solid #fff;box-shadow:0 0 8px rgba(220,38,38,0.8)"></span>
              </div>
              <style>@keyframes ping{75%,100%{transform:scale(2);opacity:0}}</style>
            `,
          });
          return (
            <Marker key={`rescue-${req.id}`} position={[lat, lng]} icon={icon}>
              <Popup>
                <div className="text-sm">
                  <p className="font-bold text-red-600">🚨 EMERGENCY</p>
                  <p className="capitalize mt-1">Type: {req.emergency_type.replace(/_/g, ' ')}</p>
                  <p>Status: {req.status}</p>
                  {req.user?.full_name && <p>Reported by: {req.user.full_name}</p>}
                  {req.user?.barangay && <p>Barangay: {req.user.barangay}</p>}
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>

      {/* Live indicator */}
      <div className="absolute top-4 right-4 z-[400] flex items-center gap-2 bg-white rounded-xl shadow-lg px-3 py-2">
        <div className="relative flex items-center justify-center w-4 h-4">
          <span className="absolute inline-flex w-4 h-4 rounded-full bg-green-500 opacity-75 animate-ping" />
          <span className="relative inline-flex w-2.5 h-2.5 rounded-full bg-green-600" />
        </div>
        <span className="text-xs font-semibold text-slate-700">LIVE</span>
      </div>
    </div>
  );
}

'use client';

import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet';
import L from 'leaflet';

// Fix Leaflet default marker icons
delete (L.Icon.Default.prototype as unknown as Record<string, unknown>)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// Remove custom icon — use fixed default
interface OfficeMapProps {
  lat: number;
  lng: number;
}

export default function OfficeMap({ lat, lng }: OfficeMapProps) {
  return (
    <MapContainer
      center={[lat, lng]}
      zoom={16}
      style={{ width: '100%', height: '100%' }}
      scrollWheelZoom={false}
      zoomControl={true}
    >
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
      />

      {/* Pulse circle */}
      <Circle
        center={[lat, lng]}
        radius={80}
        pathOptions={{ color: '#1D4ED8', fillColor: '#1D4ED8', fillOpacity: 0.15, weight: 2 }}
      />

      {/* Office marker */}
      <Marker position={[lat, lng]}>
        <Popup>
          <div className="text-sm">
            <p className="font-bold text-slate-900">🏛️ MDRRMO Main Office</p>
            <p className="text-slate-500 mt-1">Municipal Hall, Poblacion</p>
            <p className="text-slate-500">Santo Domingo, Nueva Ecija</p>
            <a
              href={`https://www.google.com/maps?q=${lat},${lng}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 font-semibold text-xs mt-2 block hover:text-blue-700"
            >
              Open in Google Maps →
            </a>
          </div>
        </Popup>
      </Marker>
    </MapContainer>
  );
}

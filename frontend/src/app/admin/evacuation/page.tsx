'use client';

import { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Building, Plus, X, MapPin, Phone, Users, Edit2, Trash2, Navigation, Map, LayoutGrid, List } from 'lucide-react';
import dynamic from 'next/dynamic';
import { useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import { evacuationService } from '@/features/evacuation/services/evacuationService';
import { EvacuationCenter } from '@/types/evacuation.types';
import { MAP_CENTER, MAP_ZOOM, BARANGAYS } from '@/lib/constants';
import { useSettingsStore } from '@/store/settingsStore';
import { showSettingsToast } from '@/lib/settingsToast';

const MapContainer = dynamic(() => import('react-leaflet').then((m) => m.MapContainer), { ssr: false });
const TileLayer    = dynamic(() => import('react-leaflet').then((m) => m.TileLayer),    { ssr: false });
const Marker       = dynamic(() => import('react-leaflet').then((m) => m.Marker),       { ssr: false });
const Popup        = dynamic(() => import('react-leaflet').then((m) => m.Popup),        { ssr: false });

const statusColors: Record<string, string> = {
  open:    'bg-green-100 text-green-700',
  closing: 'bg-yellow-100 text-yellow-700',
  closed:  'bg-red-100 text-red-700',
};

const emptyForm = {
  name: '', address: '', barangay: '', latitude: '', longitude: '',
  capacity: '', contact_person: '', contact_number: '',
  status: 'open' as EvacuationCenter['status'],
};

function MapClickHandler({ onPick }: { onPick: (lat: number, lng: number) => void }) {
  useMapEvents({ click: (e) => onPick(e.latlng.lat, e.latlng.lng) });
  return null;
}

function MapFlyTo({ location }: { location: [number, number] | null }) {
  const map = useMap();
  useEffect(() => {
    if (location && isFinite(location[0]) && isFinite(location[1])) {
      map.flyTo(location, 15, { duration: 1 });
    }
  }, [location, map]);
  return null;
}

export default function EvacuationPage() {
  const [centers, setCenters]               = useState<EvacuationCenter[]>([]);
  const [loading, setLoading]               = useState(true);
  const [showForm, setShowForm]             = useState(false);
  const [editCenter, setEditCenter]         = useState<EvacuationCenter | null>(null);
  const [form, setForm]                     = useState(emptyForm);
  const [submitting, setSubmitting]         = useState(false);
  const [occupancyModal, setOccupancyModal] = useState<EvacuationCenter | null>(null);
  const [newOccupancy, setNewOccupancy]     = useState('');
  const [viewMode, setViewMode]             = useState<'grid' | 'list'>('grid');
  const [selectedCenter, setSelectedCenter] = useState<EvacuationCenter | null>(null);
  const [mapFocus, setMapFocus]             = useState<[number, number] | null>(null);
  const [showMapPicker, setShowMapPicker]   = useState(false);
  const [pickedLatLng, setPickedLatLng]     = useState<[number, number] | null>(null);
  const [isClient, setIsClient]             = useState(false);

  const { darkMode } = useSettingsStore();

  const cardBg      = darkMode ? '#111827' : '#FFFFFF';
  const cardBorder  = darkMode ? '#1E2D45' : '#F1F5F9';
  const textPrimary = darkMode ? '#F1F5F9' : '#0F172A';
  const textMuted   = darkMode ? '#64748B' : '#64748B';
  const surfaceBg   = darkMode ? '#0A0F1E' : '#F8FAFC';

  useEffect(() => { setIsClient(true); }, []);

  const fetchCenters = async () => {
    setLoading(true);
    try {
      const data = await evacuationService.getAll();
      setCenters(data.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchCenters(); }, []);

  const openAdd = () => { setEditCenter(null); setForm(emptyForm); setShowForm(true); };

  const openEdit = (center: EvacuationCenter) => {
    setEditCenter(center);
    setForm({
      name: center.name, address: center.address,
      barangay: center.barangay ?? '',
      latitude: String(center.latitude), longitude: String(center.longitude),
      capacity: String(center.capacity),
      contact_person: center.contact_person ?? '',
      contact_number: center.contact_number ?? '',
      status: center.status,
    });
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        latitude: parseFloat(form.latitude),
        longitude: parseFloat(form.longitude),
        capacity: parseInt(form.capacity),
      };
      if (editCenter) {
        const updated = await evacuationService.update(editCenter.id, payload);
        setCenters((prev) => prev.map((c) => c.id === updated.id ? updated : c));
        showSettingsToast('Center Updated', 'Evacuation center has been updated.');
      } else {
        const created = await evacuationService.create(payload);
        setCenters((prev) => [created, ...prev]);
        showSettingsToast('Center Added', 'New evacuation center has been registered.');
      }
      setShowForm(false); setForm(emptyForm); setEditCenter(null);
    } catch {
      showSettingsToast('Failed to save', 'Could not save evacuation center.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this evacuation center?')) return;
    try {
      await evacuationService.delete(id);
      setCenters((prev) => prev.filter((c) => c.id !== id));
      if (selectedCenter?.id === id) setSelectedCenter(null);
      showSettingsToast('Deleted', 'Evacuation center removed successfully.');
    } catch { showSettingsToast('Delete failed', 'Could not delete evacuation center.'); }
  };

  const handleUpdateOccupancy = async () => {
    if (!occupancyModal) return;
    try {
      const updated = await evacuationService.updateOccupancy(occupancyModal.id, parseInt(newOccupancy));
      setCenters((prev) => prev.map((c) => c.id === updated.id ? updated : c));
      if (selectedCenter?.id === updated.id) setSelectedCenter(updated);
      setOccupancyModal(null);
      showSettingsToast('Occupancy Updated', `${occupancyModal.name} count has been saved.`);
    } catch { showSettingsToast('Update failed', 'Could not update occupancy.'); }
  };

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (occupancyModal) { setOccupancyModal(null); return; }
        if (showMapPicker) { setShowMapPicker(false); return; }
        if (showForm) { setShowForm(false); return; }
      }
      if (e.key === 'Enter') {
        if (occupancyModal) handleUpdateOccupancy();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [occupancyModal, newOccupancy, showForm, showMapPicker, pickedLatLng]);

  const openMapPicker = () => {
    const lat = parseFloat(form.latitude);
    const lng = parseFloat(form.longitude);
    setPickedLatLng(!isNaN(lat) && !isNaN(lng) ? [lat, lng] : null);
    setShowMapPicker(true);
  };

  const confirmLocation = () => {
    if (!pickedLatLng) return;
    setForm((f) => ({ ...f, latitude: pickedLatLng[0].toFixed(7), longitude: pickedLatLng[1].toFixed(7) }));
    setShowMapPicker(false);
  };

  const handleMapPick = useCallback((lat: number, lng: number) => {
    setPickedLatLng([lat, lng]);
  }, []);

  const handleSelectCenter = (center: EvacuationCenter) => {
    setSelectedCenter((prev) => prev?.id === center.id ? null : center);
    const lat = parseFloat(String(center.latitude));
    const lng = parseFloat(String(center.longitude));
    if (isFinite(lat) && isFinite(lng)) setMapFocus([lat, lng]);
  };

  const totalCapacity  = centers.reduce((s, c) => s + (c.capacity || 0), 0);
  const totalOccupancy = centers.reduce((s, c) => s + (c.current_occupancy || 0), 0);
  const openCount      = centers.filter((c) => c.status === 'open').length;

  return (
    <div className="flex flex-col gap-4" style={{ height: 'calc(100vh - 88px)' }}>

      {/* ── Header ── */}
      <div className="flex items-center justify-between flex-shrink-0">
        <div>
          <h1 className="text-2xl font-black" style={{ color: textPrimary }}>Evacuation Centers</h1>
          <p className="text-sm mt-1" style={{ color: textMuted }}>
            {centers.length} centers · {openCount} open · {totalOccupancy}/{totalCapacity} occupancy
          </p>
        </div>
        <button onClick={openAdd}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors">
          <Plus size={16} /> Add Center
        </button>
      </div>

      {/* ── Summary cards ── */}
      <div className="grid grid-cols-3 gap-3 flex-shrink-0">
        {(darkMode ? [
          { label: 'Total Centers',  value: centers.length,                         color: '#60A5FA', bg: '#0F2040', border: '#1E2D45' },
          { label: 'Open Centers',   value: openCount,                              color: '#34D399', bg: '#071A10', border: '#0D2E1A' },
          { label: 'Total Capacity', value: `${totalOccupancy} / ${totalCapacity}`, color: '#FB923C', bg: '#1C0E00', border: '#2A1500' },
        ] : [
          { label: 'Total Centers',  value: centers.length,                         color: '#1D4ED8', bg: '#EFF6FF', border: '#BFDBFE' },
          { label: 'Open Centers',   value: openCount,                              color: '#059669', bg: '#ECFDF5', border: '#A7F3D0' },
          { label: 'Total Capacity', value: `${totalOccupancy} / ${totalCapacity}`, color: '#C2410C', bg: '#FFF7ED', border: '#FED7AA' },
        ]).map((s) => (
          <div key={s.label} className="p-4 rounded-2xl border"
            style={{ backgroundColor: s.bg, borderColor: s.border, color: s.color }}>
            <p className="text-xs font-semibold uppercase tracking-wide opacity-80">{s.label}</p>
            <p className="text-2xl font-black mt-1 truncate">{s.value}</p>
          </div>
        ))}
      </div>

      {/* ── Two-column body ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 flex-1 min-h-0">

        {/* ── LEFT: Live Map ── */}
        <div className="flex flex-col rounded-2xl border overflow-hidden min-h-0"
          style={{ backgroundColor: cardBg, borderColor: cardBorder }}>
          <div className="flex items-center justify-between px-4 py-3 border-b flex-shrink-0"
            style={{ borderColor: cardBorder }}>
            <div className="flex items-center gap-2">
              <Map size={14} style={{ color: textMuted }} />
              <span className="text-sm font-bold" style={{ color: textPrimary }}>Live Map</span>
            </div>
            <span className="text-xs px-2 py-0.5 rounded-full bg-green-100 text-green-700 font-semibold">
              {centers.length} pins
            </span>
          </div>
          <div className="flex-1 relative min-h-0">
            {isClient ? (
              <MapContainer
                center={MAP_CENTER}
                zoom={MAP_ZOOM}
                style={{ width: '100%', height: '100%' }}
                className="z-0">
                <TileLayer
                  key={darkMode ? 'dark' : 'light'}
                  url={darkMode
                    ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
                    : 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'}
                  attribution={darkMode ? '&copy; CARTO' : '&copy; OpenStreetMap'}
                />
                <MapFlyTo location={mapFocus} />
                {centers.map((center) => {
                  const lat = parseFloat(String(center.latitude));
                  const lng = parseFloat(String(center.longitude));
                  if (!isFinite(lat) || !isFinite(lng)) return null;
                  const isSelected = selectedCenter?.id === center.id;
                  const dotColor = center.status === 'open' ? '#059669' : center.status === 'closing' ? '#D97706' : '#DC2626';
                  const icon = L.divIcon({
                    className: '',
                    iconSize: [34, 34],
                    iconAnchor: [17, 17],
                    html: `<div style="width:34px;height:34px;border-radius:50%;background:${dotColor};border:3px solid ${isSelected ? '#2563EB' : '#fff'};box-shadow:0 2px 10px rgba(0,0,0,0.25);display:flex;align-items:center;justify-content:center;transition:border-color 0.2s">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
                    </div>`,
                  });
                  return (
                    <Marker key={center.id} position={[lat, lng]} icon={icon}
                      eventHandlers={{ click: () => handleSelectCenter(center) }}>
                      <Popup>
                        <div className="text-sm min-w-[160px]">
                          <p className="font-bold text-slate-900">{center.name}</p>
                          <p className="text-slate-500 text-xs mt-0.5">{center.address}</p>
                          <div className="flex items-center justify-between mt-2">
                            <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${statusColors[center.status]}`}>
                              {center.status}
                            </span>
                            <span className="text-xs text-slate-500">
                              {center.current_occupancy ?? 0}/{center.capacity}
                            </span>
                          </div>
                        </div>
                      </Popup>
                    </Marker>
                  );
                })}
              </MapContainer>
            ) : (
              <div className="w-full h-full flex items-center justify-center animate-pulse"
                style={{ backgroundColor: surfaceBg }}>
                <p className="text-sm" style={{ color: textMuted }}>Loading map...</p>
              </div>
            )}
          </div>
          {/* Map legend */}
          <div className="flex items-center gap-4 px-4 py-2.5 border-t flex-shrink-0"
            style={{ borderColor: cardBorder, backgroundColor: surfaceBg }}>
            {[['#059669','Open'],['#D97706','Closing'],['#DC2626','Closed']].map(([color, label]) => (
              <div key={label} className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: color }} />
                <span className="text-xs" style={{ color: textMuted }}>{label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* ── RIGHT: Centers list ── */}
        <div className="flex flex-col min-h-0 rounded-2xl border overflow-hidden"
          style={{ backgroundColor: cardBg, borderColor: cardBorder }}>

          {/* List header with view toggle */}
          <div className="flex items-center justify-between px-4 py-3 border-b flex-shrink-0"
            style={{ borderColor: cardBorder }}>
            <span className="text-sm font-bold" style={{ color: textPrimary }}>
              Centers
              <span className="font-normal text-xs ml-1.5" style={{ color: textMuted }}>({centers.length})</span>
            </span>
            <div className="flex items-center gap-1 p-1 rounded-lg border"
              style={{ borderColor: cardBorder, backgroundColor: surfaceBg }}>
              <button onClick={() => setViewMode('grid')}
                className="p-1.5 rounded-md transition-colors"
                style={{
                  backgroundColor: viewMode === 'grid' ? (darkMode ? '#21262D' : '#FFFFFF') : 'transparent',
                  color: viewMode === 'grid' ? '#2563EB' : textMuted,
                }}>
                <LayoutGrid size={15} />
              </button>
              <button onClick={() => setViewMode('list')}
                className="p-1.5 rounded-md transition-colors"
                style={{
                  backgroundColor: viewMode === 'list' ? (darkMode ? '#21262D' : '#FFFFFF') : 'transparent',
                  color: viewMode === 'list' ? '#2563EB' : textMuted,
                }}>
                <List size={15} />
              </button>
            </div>
          </div>

          {/* Scrollable content */}
          <div className="flex-1 overflow-y-auto p-4">
            {loading ? (
              <div className={viewMode === 'grid' ? 'grid grid-cols-1 xl:grid-cols-2 gap-3' : 'space-y-2'}>
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className={`rounded-2xl animate-pulse ${viewMode === 'grid' ? 'h-44' : 'h-14'}`}
                    style={{ backgroundColor: darkMode ? '#1C2333' : '#F1F5F9' }} />
                ))}
              </div>
            ) : centers.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full gap-3 py-16">
                <Building size={40} style={{ color: darkMode ? '#30363D' : '#E2E8F0' }} />
                <p className="font-medium" style={{ color: textMuted }}>No evacuation centers yet</p>
                <button onClick={openAdd}
                  className="px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors">
                  Add First Center
                </button>
              </div>

            ) : viewMode === 'grid' ? (
              /* ── GRID VIEW ── */
              <div className="grid grid-cols-1 2xl:grid-cols-2 gap-3">
                {centers.map((center) => {
                  const occupancy = center.current_occupancy || 0;
                  const capacity  = center.capacity || 1;
                  const isOver    = occupancy > capacity;
                  const pct       = Math.min(parseFloat(((occupancy / capacity) * 100).toFixed(1)), 100);
                  const barColor  = isOver ? '#EF4444' : pct >= 90 ? '#EF4444' : pct >= 70 ? '#F59E0B' : '#10B981';
                  const isSelected = selectedCenter?.id === center.id;
                  return (
                    <motion.div key={center.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                      onClick={() => handleSelectCenter(center)}
                      className="rounded-2xl border p-4 cursor-pointer transition-all"
                      style={{
                        backgroundColor: isSelected ? (darkMode ? '#1F2D3D' : '#EFF6FF') : cardBg,
                        borderColor: isSelected ? '#2563EB' : cardBorder,
                        boxShadow: isSelected ? '0 0 0 2px #2563EB33' : undefined,
                      }}>
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-start gap-2 min-w-0">
                          <div className="w-9 h-9 bg-blue-100 rounded-xl flex items-center justify-center flex-shrink-0">
                            <Building size={16} className="text-blue-600" />
                          </div>
                          <div className="min-w-0">
                            <p className="font-bold text-sm leading-tight truncate" style={{ color: textPrimary }}>{center.name}</p>
                            <p className="text-xs truncate mt-0.5" style={{ color: textMuted }}>{center.address}</p>
                          </div>
                        </div>
                        <span className={`px-2 py-0.5 rounded-full text-xs font-semibold flex-shrink-0 ml-2 ${statusColors[center.status]}`}>
                          {center.status}
                        </span>
                      </div>

                      <div className="mb-3">
                        <div className="flex items-center justify-between text-xs mb-1">
                          <span style={{ color: textMuted }}>Occupancy</span>
                          <span className="font-bold" style={{ color: isOver ? '#EF4444' : textPrimary }}>
                              {occupancy}/{capacity} {isOver ? <span className="text-red-500 font-semibold">(Over capacity)</span> : `(${pct}%)`}
                            </span>
                        </div>
                        <div className="w-full h-1.5 rounded-full overflow-hidden"
                          style={{ backgroundColor: darkMode ? '#21262D' : '#F1F5F9' }}>
                          <div className="h-full rounded-full transition-all"
                            style={{ width: `${Math.min(pct, 100)}%`, backgroundColor: barColor }} />
                        </div>
                      </div>

                      {center.contact_person && (
                        <div className="flex items-center gap-1.5 text-xs mb-3" style={{ color: textMuted }}>
                          <Phone size={11} />
                          <span className="truncate">{center.contact_person} · {center.contact_number}</span>
                        </div>
                      )}

                      <div className="flex gap-1.5 flex-wrap" onClick={(e) => e.stopPropagation()}>
                        <button onClick={() => { setOccupancyModal(center); setNewOccupancy(String(center.current_occupancy ?? 0)); }}
                          className="flex items-center gap-1 px-2 py-1 bg-blue-50 text-blue-700 rounded-lg text-xs font-semibold hover:bg-blue-100 transition-colors">
                          <Users size={11} /> Count
                        </button>
                        <button onClick={() => window.open(`https://www.google.com/maps?q=${center.latitude},${center.longitude}`, '_blank')}
                          className="flex items-center gap-1 px-2 py-1 bg-emerald-50 text-emerald-700 rounded-lg text-xs font-semibold hover:bg-emerald-100 transition-colors">
                          <Navigation size={11} /> Map
                        </button>
                        <button onClick={() => openEdit(center)}
                          className="flex items-center gap-1 px-2 py-1 bg-slate-100 text-slate-700 rounded-lg text-xs font-semibold hover:bg-slate-200 transition-colors">
                          <Edit2 size={11} /> Edit
                        </button>
                        <button onClick={() => handleDelete(center.id)}
                          className="flex items-center gap-1 px-2 py-1 bg-red-50 text-red-600 rounded-lg text-xs font-semibold hover:bg-red-100 transition-colors">
                          <Trash2 size={11} /> Delete
                        </button>
                      </div>
                    </motion.div>
                  );
                })}
              </div>

            ) : (
              /* ── LIST VIEW ── */
              <div className="space-y-2">
                {centers.map((center) => {
                  const occupancy = center.current_occupancy || 0;
                  const capacity  = center.capacity || 1;
                  const isOver    = occupancy > capacity;
                  const pct       = Math.min(parseFloat(((occupancy / capacity) * 100).toFixed(1)), 100);
                  const barColor  = isOver ? '#EF4444' : pct >= 90 ? '#EF4444' : pct >= 70 ? '#F59E0B' : '#10B981';
                  const isSelected = selectedCenter?.id === center.id;
                  return (
                    <motion.div key={center.id} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }}
                      onClick={() => handleSelectCenter(center)}
                      className="flex items-center gap-3 px-4 py-3 rounded-xl border cursor-pointer transition-all"
                      style={{
                        backgroundColor: isSelected ? (darkMode ? '#1F2D3D' : '#EFF6FF') : cardBg,
                        borderColor: isSelected ? '#2563EB' : cardBorder,
                      }}>
                      <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                        <Building size={14} className="text-blue-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-bold truncate" style={{ color: textPrimary }}>{center.name}</p>
                          <span className={`px-2 py-0.5 rounded-full text-xs font-semibold flex-shrink-0 ${statusColors[center.status]}`}>
                            {center.status}
                          </span>
                        </div>
                        <div className="flex items-center gap-3 mt-1">
                          <p className="text-xs truncate" style={{ color: textMuted }}>{center.address}</p>
                          <div className="flex items-center gap-1.5 flex-shrink-0">
                            <div className="w-16 h-1.5 rounded-full overflow-hidden"
                              style={{ backgroundColor: darkMode ? '#21262D' : '#F1F5F9' }}>
                              <div className="h-full rounded-full"
                                style={{ width: `${Math.min(pct, 100)}%`, backgroundColor: barColor }} />
                            </div>
                            <span className="text-xs font-medium" style={{ color: isOver ? '#EF4444' : textMuted }}>
                              {occupancy}/{capacity}{isOver && ' ⚠'}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-1.5 flex-shrink-0" onClick={(e) => e.stopPropagation()}>
                        <button onClick={() => { setOccupancyModal(center); setNewOccupancy(String(center.current_occupancy ?? 0)); }}
                          className="p-1.5 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors" title="Update Count">
                          <Users size={13} />
                        </button>
                        <button onClick={() => openEdit(center)}
                          className="p-1.5 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 transition-colors" title="Edit">
                          <Edit2 size={13} />
                        </button>
                        <button onClick={() => handleDelete(center.id)}
                          className="p-1.5 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors" title="Delete">
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── Add/Edit Modal ── */}
      <AnimatePresence>
        {showForm && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ backgroundColor: 'rgba(0,0,0,0.6)' }}
            onClick={() => setShowForm(false)}>
            <motion.div
              initial={{ scale: 0.96, opacity: 0, y: 12 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.96, opacity: 0, y: 12 }}
              transition={{ type: 'spring', stiffness: 300, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl rounded-2xl border shadow-2xl overflow-hidden"
              style={{ backgroundColor: cardBg, borderColor: cardBorder }}>

              {/* Modal header */}
              <div className="flex items-center justify-between px-6 py-4 border-b"
                style={{ borderColor: cardBorder, background: darkMode ? 'linear-gradient(135deg,#1C2333,#161B22)' : 'linear-gradient(135deg,#EFF6FF,#F8FAFC)' }}>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center shadow-md">
                    <Building size={18} className="text-white" />
                  </div>
                  <div>
                    <h2 className="text-base font-black" style={{ color: textPrimary }}>
                      {editCenter ? 'Edit Evacuation Center' : 'Add Evacuation Center'}
                    </h2>
                    <p className="text-xs" style={{ color: textMuted }}>
                      {editCenter ? 'Update center information' : 'Register a new evacuation center'}
                    </p>
                  </div>
                </div>
                <button onClick={() => setShowForm(false)}
                  className="w-8 h-8 flex items-center justify-center rounded-xl transition-colors"
                  style={{ backgroundColor: darkMode ? '#21262D' : '#F1F5F9' }}>
                  <X size={16} style={{ color: textMuted }} />
                </button>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="p-6 grid grid-cols-2 gap-x-5 gap-y-4 overflow-y-auto max-h-[60vh]">

                  {/* Section: Basic Info */}
                  <div className="col-span-2">
                    <p className="text-xs font-black uppercase tracking-widest mb-3" style={{ color: '#2563EB' }}>Basic Information</p>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="col-span-2">
                        <label className="block text-xs font-semibold mb-1.5" style={{ color: textMuted }}>Center Name <span className="text-red-500">*</span></label>
                        <input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                          placeholder="e.g. Barangay Hall Evacuation Center"
                          required
                          className="w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none transition-all focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          style={{ backgroundColor: surfaceBg, borderColor: cardBorder, color: textPrimary }}
                        />
                      </div>
                      <div className="col-span-2">
                        <label className="block text-xs font-semibold mb-1.5" style={{ color: textMuted }}>Address <span className="text-red-500">*</span></label>
                        <input value={form.address} onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
                          placeholder="Full address"
                          required
                          className="w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none transition-all focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          style={{ backgroundColor: surfaceBg, borderColor: cardBorder, color: textPrimary }}
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold mb-1.5" style={{ color: textMuted }}>Barangay</label>
                        <select value={form.barangay} onChange={(e) => setForm((f) => ({ ...f, barangay: e.target.value }))}
                          className="w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none transition-all focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          style={{ backgroundColor: surfaceBg, borderColor: cardBorder, color: textPrimary }}>
                          <option value="">Select barangay</option>
                          {BARANGAYS.map((b) => <option key={b} value={b}>{b}</option>)}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold mb-1.5" style={{ color: textMuted }}>Status</label>
                        <div className="grid grid-cols-3 gap-1.5">
                          {(['open','closing','closed'] as const).map((s) => {
                            const cfg = { open: { label: 'Open', color: '#059669', bg: '#ECFDF5', border: '#6EE7B7' }, closing: { label: 'Closing', color: '#D97706', bg: '#FFFBEB', border: '#FCD34D' }, closed: { label: 'Closed', color: '#DC2626', bg: '#FEF2F2', border: '#FCA5A5' } }[s];
                            const active = form.status === s;
                            return (
                              <button key={s} type="button" onClick={() => setForm((f) => ({ ...f, status: s }))}
                                className="py-2 rounded-xl border text-xs font-bold transition-all"
                                style={{
                                  backgroundColor: active ? cfg.bg : surfaceBg,
                                  borderColor: active ? cfg.border : cardBorder,
                                  color: active ? cfg.color : textMuted,
                                  boxShadow: active ? `0 0 0 2px ${cfg.border}55` : undefined,
                                }}>
                                {cfg.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Divider */}
                  <div className="col-span-2 border-t" style={{ borderColor: cardBorder }} />

                  {/* Section: Capacity & Contact */}
                  <div className="col-span-2">
                    <p className="text-xs font-black uppercase tracking-widest mb-3" style={{ color: '#2563EB' }}>Capacity & Contact</p>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold mb-1.5" style={{ color: textMuted }}>Max Capacity <span className="text-red-500">*</span></label>
                        <div className="relative">
                          <Users size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: textMuted }} />
                          <input type="number" min={1} value={form.capacity}
                            onChange={(e) => setForm((f) => ({ ...f, capacity: e.target.value }))}
                            placeholder="500"
                            required
                            className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border text-sm outline-none transition-all focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            style={{ backgroundColor: surfaceBg, borderColor: cardBorder, color: textPrimary }}
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold mb-1.5" style={{ color: textMuted }}>Contact Person</label>
                        <input value={form.contact_person} onChange={(e) => setForm((f) => ({ ...f, contact_person: e.target.value }))}
                          placeholder="Full name"
                          className="w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none transition-all focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          style={{ backgroundColor: surfaceBg, borderColor: cardBorder, color: textPrimary }}
                        />
                      </div>
                      <div className="col-span-2">
                        <label className="block text-xs font-semibold mb-1.5" style={{ color: textMuted }}>Contact Number</label>
                        <div className="relative">
                          <Phone size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: textMuted }} />
                          <input value={form.contact_number} onChange={(e) => setForm((f) => ({ ...f, contact_number: e.target.value }))}
                            placeholder="+63 9XX XXX XXXX"
                            className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border text-sm outline-none transition-all focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            style={{ backgroundColor: surfaceBg, borderColor: cardBorder, color: textPrimary }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Divider */}
                  <div className="col-span-2 border-t" style={{ borderColor: cardBorder }} />

                  {/* Section: Location */}
                  <div className="col-span-2">
                    <div className="flex items-center justify-between mb-3">
                      <p className="text-xs font-black uppercase tracking-widest" style={{ color: '#2563EB' }}>Location</p>
                      <button type="button" onClick={openMapPicker}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors"
                        style={{ backgroundColor: darkMode ? '#1C2333' : '#EFF6FF', color: '#2563EB', border: '1px solid #BFDBFE' }}>
                        <MapPin size={12} /> Pick on Map
                      </button>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold mb-1.5" style={{ color: textMuted }}>Latitude <span className="text-red-500">*</span></label>
                        <input value={form.latitude} onChange={(e) => setForm((f) => ({ ...f, latitude: e.target.value }))}
                          placeholder="15.4106"
                          required
                          className="w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none font-mono transition-all focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          style={{ backgroundColor: surfaceBg, borderColor: cardBorder, color: textPrimary }}
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold mb-1.5" style={{ color: textMuted }}>Longitude <span className="text-red-500">*</span></label>
                        <input value={form.longitude} onChange={(e) => setForm((f) => ({ ...f, longitude: e.target.value }))}
                          placeholder="120.9881"
                          required
                          className="w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none font-mono transition-all focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          style={{ backgroundColor: surfaceBg, borderColor: cardBorder, color: textPrimary }}
                        />
                      </div>
                    </div>
                    {form.latitude && form.longitude && isFinite(parseFloat(form.latitude)) && isFinite(parseFloat(form.longitude)) && (
                      <div className="mt-3 flex items-center gap-2 px-3 py-2 rounded-xl border"
                        style={{ backgroundColor: darkMode ? '#0D1117' : '#F0FDF4', borderColor: '#86EFAC' }}>
                        <MapPin size={13} className="text-green-600 flex-shrink-0" />
                        <span className="text-xs font-mono text-green-700">{parseFloat(form.latitude).toFixed(6)}, {parseFloat(form.longitude).toFixed(6)}</span>
                        <span className="text-xs text-green-600 ml-auto">✓ Location set</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Footer */}
                <div className="flex items-center justify-between px-6 py-4 border-t gap-3"
                  style={{ borderColor: cardBorder, backgroundColor: darkMode ? '#0D1117' : '#F8FAFC' }}>
                  <p className="text-xs" style={{ color: textMuted }}>
                    <span className="text-red-500">*</span> Required fields
                  </p>
                  <div className="flex gap-3">
                    <button type="button" onClick={() => setShowForm(false)}
                      className="px-5 py-2.5 rounded-xl border text-sm font-semibold transition-colors"
                      style={{ borderColor: cardBorder, color: textMuted, backgroundColor: cardBg }}>
                      Cancel
                    </button>
                    <button type="submit" disabled={submitting}
                      className="px-6 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-bold hover:bg-blue-700 transition-colors disabled:opacity-60 flex items-center gap-2 shadow-md shadow-blue-500/20">
                      {submitting ? (
                        <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Saving...</>
                      ) : (
                        <><Building size={14} /> {editCenter ? 'Update Center' : 'Add Center'}</>
                      )}
                    </button>
                  </div>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Occupancy Modal ── */}
      <AnimatePresence>
        {occupancyModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
            onClick={() => setOccupancyModal(null)}>
            <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }}
              className="w-full max-w-sm rounded-2xl border shadow-2xl p-6"
              style={{ backgroundColor: cardBg, borderColor: cardBorder }}
              onClick={(e) => e.stopPropagation()}>
              <h2 className="text-lg font-bold mb-1" style={{ color: textPrimary }}>Update Occupancy</h2>
              <p className="text-sm mb-4" style={{ color: textMuted }}>{occupancyModal.name}</p>
              <input
                type="number" min={0} max={occupancyModal.capacity}
                value={newOccupancy}
                onChange={(e) => setNewOccupancy(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border text-sm outline-none focus:ring-2 focus:ring-blue-500 mb-4"
                style={{ backgroundColor: surfaceBg, borderColor: cardBorder, color: textPrimary }}
              />
              <div className="flex gap-3">
                <button onClick={() => setOccupancyModal(null)}
                  className="flex-1 py-2.5 rounded-xl border text-sm font-semibold"
                  style={{ borderColor: cardBorder, color: textMuted }}>
                  Cancel
                </button>
                <button onClick={handleUpdateOccupancy}
                  className="flex-1 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition-colors">
                  Update
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Map Picker Modal ── */}
      <AnimatePresence>
        {showMapPicker && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ backgroundColor: 'rgba(0,0,0,0.6)' }}
            onClick={() => setShowMapPicker(false)}>
            <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }}
              className="w-full max-w-2xl rounded-2xl border shadow-2xl overflow-hidden"
              style={{ backgroundColor: cardBg, borderColor: cardBorder }}
              onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-between px-5 py-3 border-b" style={{ borderColor: cardBorder }}>
                <p className="text-sm font-bold" style={{ color: textPrimary }}>Pick Location on Map</p>
                <button onClick={() => setShowMapPicker(false)}>
                  <X size={18} style={{ color: textMuted }} />
                </button>
              </div>
              <div style={{ height: 400 }}>
                {isClient && (
                  <MapContainer center={pickedLatLng ?? MAP_CENTER} zoom={MAP_ZOOM} style={{ width: '100%', height: '100%' }}>
                    <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="&copy; OpenStreetMap" />
                    <MapClickHandler onPick={handleMapPick} />
                    {pickedLatLng && (
                      <Marker position={pickedLatLng} icon={L.divIcon({
                        className: '',
                        iconSize: [20, 20],
                        iconAnchor: [10, 10],
                        html: '<div style="width:20px;height:20px;border-radius:50%;background:#2563EB;border:3px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,0.3)"></div>',
                      })} />
                    )}
                  </MapContainer>
                )}
              </div>
              <div className="flex items-center justify-between px-5 py-3 border-t" style={{ borderColor: cardBorder }}>
                <p className="text-xs" style={{ color: textMuted }}>
                  {pickedLatLng ? `${pickedLatLng[0].toFixed(6)}, ${pickedLatLng[1].toFixed(6)}` : 'Click on the map to pick a location'}
                </p>
                <button onClick={confirmLocation} disabled={!pickedLatLng}
                  className="px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 disabled:opacity-50 transition-colors">
                  Confirm
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}

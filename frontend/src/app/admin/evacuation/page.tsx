'use client';

import { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Building, Plus, X, MapPin, Phone, Users, Edit2, Trash2, Navigation, Map } from 'lucide-react';
import dynamic from 'next/dynamic';
import { useMapEvents } from 'react-leaflet';
import { evacuationService } from '@/features/evacuation/services/evacuationService';
import { EvacuationCenter } from '@/types/evacuation.types';
import { MAP_CENTER, MAP_ZOOM, BARANGAYS } from '@/lib/constants';
import { useSettingsStore } from '@/store/settingsStore';
import toast from 'react-hot-toast';

const MapContainer = dynamic(() => import('react-leaflet').then((m) => m.MapContainer), { ssr: false });
const TileLayer   = dynamic(() => import('react-leaflet').then((m) => m.TileLayer),    { ssr: false });
const Marker      = dynamic(() => import('react-leaflet').then((m) => m.Marker),       { ssr: false });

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

/* Invisible component that listens for map clicks */
function MapClickHandler({ onPick }: { onPick: (lat: number, lng: number) => void }) {
  useMapEvents({ click: (e) => onPick(e.latlng.lat, e.latlng.lng) });
  return null;
}

export default function EvacuationPage() {
  const [centers, setCenters]           = useState<EvacuationCenter[]>([]);
  const [loading, setLoading]           = useState(true);
  const [showForm, setShowForm]         = useState(false);
  const [editCenter, setEditCenter]     = useState<EvacuationCenter | null>(null);
  const [form, setForm]                 = useState(emptyForm);
  const [submitting, setSubmitting]     = useState(false);
  const [occupancyModal, setOccupancyModal] = useState<EvacuationCenter | null>(null);
  const [newOccupancy, setNewOccupancy] = useState('');

  /* Map picker state */
  const [showMapPicker, setShowMapPicker] = useState(false);
  const [pickedLatLng, setPickedLatLng]   = useState<[number, number] | null>(null);
  const [isClient, setIsClient]           = useState(false);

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
        toast.success('Evacuation center updated!');
      } else {
        const created = await evacuationService.create(payload);
        setCenters((prev) => [created, ...prev]);
        toast.success('Evacuation center added!');
      }
      setShowForm(false); setForm(emptyForm); setEditCenter(null);
    } catch {
      toast.error('Failed to save evacuation center');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this evacuation center?')) return;
    try {
      await evacuationService.delete(id);
      setCenters((prev) => prev.filter((c) => c.id !== id));
      toast.success('Deleted successfully');
    } catch { toast.error('Failed to delete'); }
  };

  const handleUpdateOccupancy = async () => {
    if (!occupancyModal) return;
    try {
      const updated = await evacuationService.updateOccupancy(occupancyModal.id, parseInt(newOccupancy));
      setCenters((prev) => prev.map((c) => c.id === updated.id ? updated : c));
      setOccupancyModal(null);
      toast.success('Occupancy updated!');
    } catch { toast.error('Failed to update occupancy'); }
  };

  /* Open map picker — pre-seed marker from existing form values or current center */
  const openMapPicker = () => {
    const lat = parseFloat(form.latitude);
    const lng = parseFloat(form.longitude);
    setPickedLatLng(!isNaN(lat) && !isNaN(lng) ? [lat, lng] : null);
    setShowMapPicker(true);
  };

  /* Confirm picked location into form */
  const confirmLocation = () => {
    if (!pickedLatLng) return;
    setForm((f) => ({ ...f, latitude: pickedLatLng[0].toFixed(7), longitude: pickedLatLng[1].toFixed(7) }));
    setShowMapPicker(false);
  };

  const handleMapPick = useCallback((lat: number, lng: number) => {
    setPickedLatLng([lat, lng]);
  }, []);

  const totalCapacity  = centers.reduce((s, c) => s + (c.capacity || 0), 0);
  const totalOccupancy = centers.reduce((s, c) => s + (c.current_occupancy || 0), 0);
  const openCount      = centers.filter((c) => c.status === 'open').length;
  const { darkMode }   = useSettingsStore();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-slate-900">Evacuation Centers</h1>
          <p className="text-slate-500 text-sm mt-1">
            {centers.length} centers · {openCount} open · {totalOccupancy}/{totalCapacity} total occupancy
          </p>
        </div>
        <button onClick={openAdd}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors">
          <Plus size={16} /> Add Center
        </button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: 'Total Centers',  value: centers.length,                         bg: '#EFF6FF', color: '#1D4ED8' },
          { label: 'Open Centers',   value: openCount,                              bg: '#ECFDF5', color: '#059669' },
          { label: 'Total Capacity', value: `${totalOccupancy} / ${totalCapacity}`, bg: '#FFF7ED', color: '#C2410C' },
        ].map((s) => (
          <div key={s.label} className="p-4 rounded-2xl border"
            style={{ backgroundColor: s.bg, borderColor: s.color + '30', color: s.color }}>
            <p className="text-xs font-semibold opacity-70">{s.label}</p>
            <p className="text-2xl font-black mt-1">{s.value}</p>
          </div>
        ))}
      </div>

      {/* Centers grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-52 bg-slate-100 rounded-2xl animate-pulse" />)}
        </div>
      ) : centers.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-100 p-12 text-center">
          <Building size={40} className="text-slate-200 mx-auto mb-3" />
          <p className="text-slate-500 font-medium">No evacuation centers yet</p>
          <button onClick={openAdd} className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors">
            Add First Center
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {centers.map((center) => {
            const occupancy = center.current_occupancy || 0;
            const capacity  = center.capacity || 1;
            const pct = Math.round((occupancy / capacity) * 100);
            const barColor = pct >= 90 ? 'bg-red-500' : pct >= 70 ? 'bg-yellow-500' : 'bg-green-500';
            return (
              <motion.div key={center.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center flex-shrink-0">
                      <Building size={18} className="text-blue-600" />
                    </div>
                    <div>
                      <p className="font-bold text-slate-900 leading-tight">{center.name}</p>
                      <p className="text-xs text-slate-500 mt-0.5">{center.address}</p>
                    </div>
                  </div>
                  <span className={`px-2.5 py-1 rounded-full text-xs font-semibold flex-shrink-0 ${statusColors[center.status]}`}>
                    {center.status}
                  </span>
                </div>

                <div className="mb-3">
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="text-slate-500">Occupancy</span>
                    <span className="font-bold text-slate-900">{occupancy} / {capacity} ({pct}%)</span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div className={`h-full rounded-full transition-all ${barColor}`} style={{ width: `${Math.min(pct, 100)}%` }} />
                  </div>
                </div>

                <div className="space-y-1.5 text-xs text-slate-500 mb-4">
                  {center.contact_person && (
                    <div className="flex items-center gap-1.5">
                      <Phone size={12} className="text-slate-400" />
                      {center.contact_person} · {center.contact_number}
                    </div>
                  )}
                  <div className="flex items-center gap-1.5">
                    <MapPin size={12} className="text-slate-400" />
                    {parseFloat(String(center.latitude)).toFixed(4)}, {parseFloat(String(center.longitude)).toFixed(4)}
                  </div>
                </div>

                <div className="flex gap-2 flex-wrap">
                  <button onClick={() => { setOccupancyModal(center); setNewOccupancy(String(center.current_occupancy)); }}
                    className="flex items-center gap-1 px-2.5 py-1.5 bg-blue-50 text-blue-700 rounded-lg text-xs font-semibold hover:bg-blue-100 transition-colors">
                    <Users size={12} /> Update Count
                  </button>
                  <button onClick={() => window.open(`https://www.google.com/maps?q=${center.latitude},${center.longitude}`, '_blank')}
                    className="flex items-center gap-1 px-2.5 py-1.5 bg-emerald-50 text-emerald-700 rounded-lg text-xs font-semibold hover:bg-emerald-100 transition-colors">
                    <Navigation size={12} /> View Map
                  </button>
                  <button onClick={() => openEdit(center)}
                    className="flex items-center gap-1 px-2.5 py-1.5 bg-slate-100 text-slate-700 rounded-lg text-xs font-semibold hover:bg-slate-200 transition-colors">
                    <Edit2 size={12} /> Edit
                  </button>
                  <button onClick={() => handleDelete(center.id)}
                    className="flex items-center gap-1 px-2.5 py-1.5 bg-red-50 text-red-600 rounded-lg text-xs font-semibold hover:bg-red-100 transition-colors">
                    <Trash2 size={12} /> Delete
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* ── Add / Edit Modal ── */}
      <AnimatePresence>
        {showForm && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50">
                <h3 className="text-lg font-bold text-slate-900">
                  {editCenter ? 'Edit Evacuation Center' : 'Add Evacuation Center'}
                </h3>
                <button onClick={() => setShowForm(false)} className="text-slate-400 hover:text-slate-600"><X size={20} /></button>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">Center Name</label>
                  <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                    required placeholder="e.g. Santo Domingo Central School"
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">Address</label>
                  <input type="text" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })}
                    required placeholder="Street, Barangay, Santo Domingo"
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">Barangay</label>
                  <select value={form.barangay} onChange={(e) => setForm({ ...form, barangay: e.target.value })} required
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                    <option value="">Select Barangay</option>
                    {BARANGAYS.map((b) => <option key={b} value={b}>{b}</option>)}
                  </select>
                </div>

                {/* Location picker */}
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">Location</label>
                  <div className="flex gap-2">
                    <div className="flex-1 px-4 py-2.5 border border-slate-200 rounded-xl text-sm bg-slate-50 text-slate-600 truncate">
                      {form.latitude && form.longitude
                        ? `${parseFloat(form.latitude).toFixed(6)}, ${parseFloat(form.longitude).toFixed(6)}`
                        : <span className="text-slate-400">No location selected</span>}
                    </div>
                    <button type="button" onClick={openMapPicker}
                      className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors whitespace-nowrap">
                      <Map size={15} /> Pick on Map
                    </button>
                  </div>
                  {form.latitude && form.longitude && (
                    <p className="text-xs text-green-600 mt-1 flex items-center gap-1">
                      <MapPin size={11} /> Location set
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5">Capacity</label>
                    <input type="number" value={form.capacity} onChange={(e) => setForm({ ...form, capacity: e.target.value })}
                      required placeholder="500" min="1"
                      className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5">Status</label>
                    <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as EvacuationCenter['status'] })}
                      className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                      <option value="open">Open</option>
                      <option value="closing">Closing</option>
                      <option value="closed">Closed</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5">Contact Person</label>
                    <input type="text" value={form.contact_person} onChange={(e) => setForm({ ...form, contact_person: e.target.value })}
                      placeholder="Name"
                      className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5">Contact Number</label>
                    <input type="tel" value={form.contact_number} onChange={(e) => setForm({ ...form, contact_number: e.target.value })}
                      placeholder="09XXXXXXXXX"
                      className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                  </div>
                </div>

                <div className="flex gap-3 pt-2">
                  <button type="submit" disabled={submitting || !form.latitude || !form.longitude}
                    className="flex-1 py-2.5 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 disabled:opacity-50 transition-colors text-sm">
                    {submitting ? 'Saving...' : editCenter ? 'Save Changes' : 'Add Center'}
                  </button>
                  <button type="button" onClick={() => setShowForm(false)}
                    className="px-5 py-2.5 bg-slate-100 text-slate-700 rounded-xl font-semibold hover:bg-slate-200 transition-colors text-sm">
                    Cancel
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ── Map Picker Modal ── */}
      <AnimatePresence>
        {showMapPicker && isClient && (
          <div className="fixed inset-0 bg-black/60 z-[60] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col" style={{ height: '80vh' }}>

              {/* Header */}
              <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 bg-slate-50 flex-shrink-0">
                <div>
                  <h3 className="font-bold text-slate-900">Pick Location</h3>
                  <p className="text-xs text-slate-500 mt-0.5">Click anywhere on the map to place the marker</p>
                </div>
                <button onClick={() => setShowMapPicker(false)} className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors">
                  <X size={18} />
                </button>
              </div>

              {/* Map */}
              <div className="flex-1 relative">
                <MapContainer
                  center={pickedLatLng ?? MAP_CENTER}
                  zoom={MAP_ZOOM}
                  style={{ width: '100%', height: '100%' }}
                  className="z-0">
                  <TileLayer
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                  />
                  <MapClickHandler onPick={handleMapPick} />
                  {pickedLatLng && <Marker position={pickedLatLng} />}
                </MapContainer>

                {/* Instruction overlay when no pin yet */}
                {!pickedLatLng && (
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
                    <div className="bg-white/90 backdrop-blur-sm rounded-2xl px-5 py-3 shadow-lg flex items-center gap-2 text-sm font-semibold text-slate-700">
                      <MapPin size={16} className="text-blue-600" /> Click on the map to set location
                    </div>
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="px-5 py-4 border-t border-slate-100 flex items-center justify-between flex-shrink-0 bg-slate-50">
                <p className="text-sm text-slate-600">
                  {pickedLatLng
                    ? <span className="flex items-center gap-1.5 text-green-700 font-semibold"><MapPin size={14} /> {pickedLatLng[0].toFixed(6)}, {pickedLatLng[1].toFixed(6)}</span>
                    : <span className="text-slate-400">No location selected</span>}
                </p>
                <div className="flex gap-3">
                  <button onClick={() => setShowMapPicker(false)}
                    className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-sm font-semibold hover:bg-slate-200 transition-colors">
                    Cancel
                  </button>
                  <button onClick={confirmLocation} disabled={!pickedLatLng}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 disabled:opacity-50 transition-colors">
                    <MapPin size={14} /> Confirm Location
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ── Update Occupancy Modal ── */}
      <AnimatePresence>
        {occupancyModal && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-2xl">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-slate-900">Update Occupancy</h3>
                <button onClick={() => setOccupancyModal(null)} className="text-slate-400 hover:text-slate-600"><X size={20} /></button>
              </div>
              <p className="text-sm text-slate-500 mb-4">{occupancyModal.name} — Capacity: {occupancyModal.capacity}</p>
              <div className="mb-4">
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Current Occupancy</label>
                <input type="number" value={newOccupancy} onChange={(e) => setNewOccupancy(e.target.value)}
                  min="0" max={occupancyModal.capacity}
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div className="flex gap-3">
                <button onClick={handleUpdateOccupancy}
                  className="flex-1 py-2.5 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-colors text-sm">
                  Update
                </button>
                <button onClick={() => setOccupancyModal(null)}
                  className="flex-1 py-2.5 bg-slate-100 text-slate-700 rounded-xl font-semibold hover:bg-slate-200 transition-colors text-sm">
                  Cancel
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

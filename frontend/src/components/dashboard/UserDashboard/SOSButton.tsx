'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, CheckCircle, X, Loader2, MapPin, Users, FileText, Siren } from 'lucide-react';
import { rescueService } from '@/features/rescue/services/rescueService';
import { useAuthStore } from '@/features/auth/store/authStore';
import { EMERGENCY_TYPES } from '@/lib/constants';
import toast from 'react-hot-toast';

type SOSStatus = 'idle' | 'confirming' | 'loading' | 'success';

const EMERGENCY_ICONS: Record<string, string> = {
  medical: '🏥', fire: '🔥', flood: '🌊',
  landslide: '⛰️', accident: '🚗', missing_person: '👤', other: '🆘',
};

export function SOSButton() {
  const [status, setStatus] = useState<SOSStatus>('idle');
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [locating, setLocating] = useState(false);
  const [emergencyType, setEmergencyType] = useState('other');
  const [description, setDescription] = useState('');
  const [victimCount, setVictimCount] = useState(1);
  const { user } = useAuthStore();

  const getLocation = () => {
    if (!('geolocation' in navigator)) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => { setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }); setLocating(false); },
      () => setLocating(false),
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  useEffect(() => { getLocation(); }, []);

  const openConfirm = () => { setStatus('confirming'); if (!location) getLocation(); };

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && status === 'confirming') { setStatus('idle'); return; }
      if (e.key === 'Enter' && status === 'confirming' && location) handleSend();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [status, location]);

  const handleSend = async () => {
    if (!location) { toast.error('Unable to get your location. Please enable GPS.'); return; }
    setStatus('loading');
    try {
      await rescueService.createRequest({
        latitude: location.lat,
        longitude: location.lng,
        emergency_type: emergencyType as Parameters<typeof rescueService.createRequest>[0]['emergency_type'],
        description: description || undefined,
        victim_count: victimCount,
        contact_person: user?.full_name,
        contact_number: user?.phone_number,
      });
      setStatus('success');
      setTimeout(() => { setStatus('idle'); setDescription(''); setVictimCount(1); setEmergencyType('other'); }, 5000);
    } catch {
      toast.error('Failed to send SOS. Please call 911 immediately.');
      setStatus('confirming');
    }
  };

  return (
    <>
      {/* Floating SOS Button */}
      <div className="fixed bottom-8 right-6 z-50">
        {/* Pulse rings */}
        {status === 'idle' && (
          <>
            <span className="absolute inset-0 rounded-full bg-red-500 opacity-20 animate-ping" />
            <span className="absolute inset-0 rounded-full bg-red-500 opacity-10 animate-ping" style={{ animationDelay: '0.4s' }} />
          </>
        )}
        <motion.button
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.93 }}
          onClick={openConfirm}
          disabled={status === 'loading' || status === 'success'}
          className="relative w-20 h-20 rounded-full flex flex-col items-center justify-center gap-0.5 text-white font-black shadow-2xl"
          style={{
            background: status === 'success'
              ? 'linear-gradient(135deg, #059669, #10B981)'
              : 'linear-gradient(135deg, #DC2626, #EF4444)',
            boxShadow: status === 'success'
              ? '0 8px 32px rgba(5,150,105,0.6)'
              : '0 8px 32px rgba(220,38,38,0.6)',
          }}
          aria-label="SOS Emergency Button"
        >
          {status === 'success' ? (
            <><CheckCircle size={26} /><span className="text-[10px] font-black tracking-wider">SENT</span></>
          ) : (
            <><Siren size={26} /><span className="text-[10px] font-black tracking-widest">SOS</span></>
          )}
        </motion.button>
      </div>

      {/* Full-screen confirmation modal */}
      <AnimatePresence>
        {(status === 'confirming' || status === 'loading') && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4"
            style={{ backgroundColor: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)' }}
            onClick={() => { if (status === 'confirming') setStatus('idle'); }}
          >
            <motion.div
              initial={{ opacity: 0, y: 60 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 60 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="bg-white rounded-t-3xl sm:rounded-3xl w-full sm:max-w-md overflow-hidden shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="relative px-6 pt-6 pb-4 text-center"
                style={{ background: 'linear-gradient(135deg, #7F1D1D, #DC2626)' }}>
                <button onClick={() => setStatus('idle')}
                  className="absolute top-4 right-4 w-8 h-8 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center text-white transition-colors">
                  <X size={16} />
                </button>
                <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-3">
                  <AlertTriangle size={32} className="text-white" />
                </div>
                <h2 className="text-xl font-black text-white">Emergency SOS</h2>
                <p className="text-red-200 text-sm mt-1">MDRRMO will be immediately alerted</p>
              </div>

              <div className="p-5 space-y-4">
                {/* Location status */}
                <div className={`flex items-center gap-3 px-4 py-3 rounded-2xl ${location ? 'bg-green-50' : 'bg-amber-50'}`}>
                  <MapPin size={18} className={location ? 'text-green-600' : 'text-amber-500'} />
                  <div className="flex-1 min-w-0">
                    <p className={`text-xs font-semibold ${location ? 'text-green-700' : 'text-amber-700'}`}>
                      {locating ? 'Getting your location...' : location ? 'GPS Location Ready' : 'Location unavailable'}
                    </p>
                    {location && (
                      <p className="text-xs text-green-600 font-mono mt-0.5">
                        {location.lat.toFixed(5)}, {location.lng.toFixed(5)}
                      </p>
                    )}
                  </div>
                  {locating && <Loader2 size={16} className="text-amber-500 animate-spin flex-shrink-0" />}
                  {!location && !locating && (
                    <button onClick={getLocation} className="text-xs font-semibold text-amber-700 bg-amber-100 px-2 py-1 rounded-lg">
                      Retry
                    </button>
                  )}
                </div>

                {/* Emergency type */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-2">Emergency Type</label>
                  <div className="grid grid-cols-3 gap-2">
                    {EMERGENCY_TYPES.map((t) => (
                      <button key={t.value} onClick={() => setEmergencyType(t.value)}
                        className={`flex flex-col items-center gap-1 px-2 py-2.5 rounded-xl border-2 text-xs font-semibold transition-all ${
                          emergencyType === t.value
                            ? 'border-red-500 bg-red-50 text-red-700'
                            : 'border-slate-200 text-slate-600 hover:border-red-200'
                        }`}>
                        <span className="text-lg">{EMERGENCY_ICONS[t.value]}</span>
                        <span className="leading-tight text-center">{t.label.replace(' Emergency', '')}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Victim count */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-2 flex items-center gap-1.5">
                    <Users size={13} /> Number of Victims
                  </label>
                  <div className="flex items-center gap-3">
                    <button onClick={() => setVictimCount((v) => Math.max(1, v - 1))}
                      className="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 font-bold text-lg hover:bg-slate-200 transition-colors flex items-center justify-center">
                      −
                    </button>
                    <span className="flex-1 text-center text-2xl font-black text-slate-900">{victimCount}</span>
                    <button onClick={() => setVictimCount((v) => v + 1)}
                      className="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 font-bold text-lg hover:bg-slate-200 transition-colors flex items-center justify-center">
                      +
                    </button>
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-2 flex items-center gap-1.5">
                    <FileText size={13} /> Description <span className="font-normal text-slate-400">(optional)</span>
                  </label>
                  <textarea value={description} onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe the emergency situation..."
                    rows={2}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-red-400 resize-none" />
                </div>

                {/* Send button */}
                <button onClick={handleSend} disabled={status === 'loading' || !location}
                  className="w-full py-4 rounded-2xl text-white font-black text-base tracking-wide transition-all disabled:opacity-60 flex items-center justify-center gap-2"
                  style={{ background: 'linear-gradient(135deg, #DC2626, #EF4444)', boxShadow: '0 8px 24px rgba(220,38,38,0.4)' }}>
                  {status === 'loading' ? (
                    <><Loader2 size={20} className="animate-spin" /> Sending SOS...</>
                  ) : (
                    <><Siren size={20} /> SEND SOS NOW</>
                  )}
                </button>

                <p className="text-center text-xs text-slate-400">
                  By sending SOS, MDRRMO rescue teams will be dispatched to your location.
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Success overlay */}
      <AnimatePresence>
        {status === 'success' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4"
            style={{ backgroundColor: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)' }}
          >
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', damping: 15 }}
              className="bg-white rounded-3xl p-8 text-center max-w-sm w-full shadow-2xl"
            >
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle size={40} className="text-green-600" />
              </div>
              <h2 className="text-2xl font-black text-slate-900 mb-2">SOS Sent!</h2>
              <p className="text-slate-500 text-sm">MDRRMO has been alerted. A rescue team will be dispatched to your location shortly.</p>
              <p className="text-xs text-slate-400 mt-4">Stay calm and stay where you are.</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

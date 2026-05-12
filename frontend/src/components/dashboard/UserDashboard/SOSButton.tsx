'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle, CheckCircle, X, Loader2 } from 'lucide-react';
import { rescueService } from '@/features/rescue/services/rescueService';
import { useAuthStore } from '@/features/auth/store/authStore';
import { EMERGENCY_TYPES } from '@/lib/constants';
import toast from 'react-hot-toast';

type SOSStatus = 'idle' | 'confirming' | 'loading' | 'success' | 'error';

export function SOSButton() {
  const [status, setStatus] = useState<SOSStatus>('idle');
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [emergencyType, setEmergencyType] = useState('other');
  const [description, setDescription] = useState('');
  const { user } = useAuthStore();

  useEffect(() => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        () => {}
      );
    }
  }, []);

  const handleSOS = async () => {
    if (status === 'idle') {
      setStatus('confirming');
      return;
    }

    if (status === 'confirming') {
      if (!location) {
        toast.error('Unable to get your location. Please enable GPS.');
        setStatus('error');
        setTimeout(() => setStatus('idle'), 3000);
        return;
      }

      setStatus('loading');
      try {
        await rescueService.createRequest({
          latitude: location.lat,
          longitude: location.lng,
          emergency_type: emergencyType as Parameters<typeof rescueService.createRequest>[0]['emergency_type'],
          description: description || 'Emergency SOS request',
          contact_person: user?.full_name,
          contact_number: user?.phone_number,
        });
        setStatus('success');
        toast.success('🚨 SOS sent! MDRRMO has been alerted.', { duration: 6000 });
        setTimeout(() => {
          setStatus('idle');
          setDescription('');
        }, 5000);
      } catch {
        setStatus('error');
        toast.error('Failed to send SOS. Please call 911 immediately.');
        setTimeout(() => setStatus('idle'), 3000);
      }
    }
  };

  return (
    <div className="fixed bottom-8 right-8 z-50 flex flex-col items-end gap-3">
      {/* Confirmation panel */}
      <AnimatePresence>
        {status === 'confirming' && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 10 }}
            className="bg-white border border-red-200 rounded-2xl shadow-2xl p-5 w-72"
          >
            <div className="flex items-center justify-between mb-3">
              <p className="font-black text-slate-900 text-lg">Confirm SOS?</p>
              <button onClick={() => setStatus('idle')} className="text-slate-400 hover:text-slate-600">
                <X size={18} />
              </button>
            </div>
            <p className="text-sm text-slate-500 mb-4">
              This will immediately alert MDRRMO rescue teams with your GPS location.
            </p>

            <div className="mb-3">
              <label className="text-xs font-semibold text-slate-600 mb-1 block">Emergency Type</label>
              <select
                value={emergencyType}
                onChange={(e) => setEmergencyType(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-red-400"
              >
                {EMERGENCY_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>
            </div>

            <div className="mb-4">
              <label className="text-xs font-semibold text-slate-600 mb-1 block">Description (optional)</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe the emergency..."
                rows={2}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-red-400 resize-none"
              />
            </div>

            {!location && (
              <p className="text-xs text-amber-600 mb-3">⚠️ GPS location not available</p>
            )}

            <button
              onClick={handleSOS}
              className="w-full bg-red-600 text-white rounded-xl py-3 text-sm font-black hover:bg-red-700 transition-colors"
            >
              🚨 SEND SOS NOW
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* SOS Button */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={handleSOS}
        disabled={status === 'loading' || status === 'success'}
        className={`w-20 h-20 rounded-full font-black text-white shadow-2xl flex flex-col items-center justify-center gap-1 transition-all ${
          status === 'success' ? 'bg-green-500 shadow-green-500/50' :
          status === 'error' ? 'bg-gray-500' :
          status === 'loading' ? 'bg-red-400' :
          status === 'confirming' ? 'bg-red-700 ring-4 ring-red-300 shadow-red-700/50' :
          'bg-red-600 hover:bg-red-700 shadow-red-600/50'
        }`}
        aria-label="SOS Emergency Button"
      >
        {status === 'loading' ? (
          <Loader2 size={28} className="animate-spin" />
        ) : status === 'success' ? (
          <CheckCircle size={28} />
        ) : (
          <AlertCircle size={28} />
        )}
        <span className="text-xs font-black">
          {status === 'success' ? 'SENT!' : status === 'loading' ? '...' : 'SOS'}
        </span>
      </motion.button>

      {/* Pulse ring when idle */}
      {status === 'idle' && (
        <div className="absolute w-20 h-20 rounded-full bg-red-600 opacity-30 animate-ping pointer-events-none" />
      )}
    </div>
  );
}

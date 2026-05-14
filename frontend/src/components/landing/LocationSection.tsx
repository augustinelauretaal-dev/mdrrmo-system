'use client';

import { motion } from 'framer-motion';
import { MapPin, Phone, Clock, Navigation, Building2, Globe } from 'lucide-react';
import dynamic from 'next/dynamic';

const OFFICE_LAT = 15.596392;
const OFFICE_LNG = 120.877410;

const OfficeMap = dynamic(() => import('./OfficeMap'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full animate-pulse rounded-2xl flex items-center justify-center"
      style={{ backgroundColor: '#F1F5F9' }}>
      <p className="text-sm" style={{ color: '#94A3B8' }}>Loading map...</p>
    </div>
  ),
});

const details = [
  {
    icon: Building2,
    label: 'Office Address',
    value: 'Municipal Hall, Poblacion, Santo Domingo, Nueva Ecija',
    color: '#2563EB', bg: '#EFF6FF', border: '#BFDBFE',
  },
  {
    icon: Phone,
    label: 'MDRRMO Hotline',
    value: '(044) 940-0000',
    href: 'tel:0449400000',
    color: '#059669', bg: '#ECFDF5', border: '#A7F3D0',
  },
  {
    icon: Clock,
    label: 'Office Hours',
    value: 'Monday – Friday  ·  8:00 AM – 5:00 PM',
    color: '#D97706', bg: '#FFFBEB', border: '#FDE68A',
  },
  {
    icon: Globe,
    label: 'GPS Coordinates',
    value: `${OFFICE_LAT}° N, ${OFFICE_LNG}° E`,
    color: '#7C3AED', bg: '#F5F3FF', border: '#DDD6FE',
  },
];

export function LocationSection() {
  const googleMapsUrl = `https://www.google.com/maps?q=${OFFICE_LAT},${OFFICE_LNG}`;

  return (
    <section id="location" className="py-28 relative overflow-hidden" style={{ backgroundColor: '#F8FAFC' }}>

      {/* Decorations */}
      <div className="absolute top-0 left-0 right-0 h-px"
        style={{ background: 'linear-gradient(90deg, transparent, #E2E8F0, transparent)' }} />
      <div className="absolute -top-20 -left-20 w-80 h-80 rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(37,99,235,0.05) 0%, transparent 70%)' }} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          className="mb-14">
          <div className="flex items-center gap-3 mb-4">
            <div className="h-px w-8" style={{ backgroundColor: '#2563EB' }} />
            <span className="text-xs font-bold tracking-[0.2em] uppercase" style={{ color: '#2563EB' }}>
              Our Location
            </span>
          </div>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black leading-tight" style={{ color: '#0F172A' }}>
              Find <span style={{ color: '#2563EB' }}>Our Office</span>
            </h2>
            <p className="text-sm max-w-sm" style={{ color: '#64748B' }}>
              Visit us at the Municipal Hall or reach us through our emergency hotline anytime.
            </p>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 items-start">

          {/* Map — 3 cols */}
          <motion.div initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }} transition={{ duration: 0.6 }}
            className="lg:col-span-3">
            <div className="rounded-2xl overflow-hidden border shadow-lg" style={{ height: '460px', borderColor: '#E2E8F0' }}>
              <OfficeMap lat={OFFICE_LAT} lng={OFFICE_LNG} />
            </div>
            <a href={googleMapsUrl} target="_blank" rel="noopener noreferrer"
              className="mt-3 flex items-center justify-center gap-2 w-full py-3.5 rounded-xl font-bold text-sm text-white transition-all hover:-translate-y-0.5"
              style={{ background: 'linear-gradient(135deg, #1D4ED8, #2563EB)', boxShadow: '0 4px 16px rgba(37,99,235,0.3)' }}>
              <Navigation size={15} /> Open in Google Maps
            </a>
          </motion.div>

          {/* Info — 2 cols */}
          <motion.div initial={{ opacity: 0, x: 20 }} whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }} transition={{ duration: 0.6, delay: 0.1 }}
            className="lg:col-span-2 space-y-3">

            {/* Office header card */}
            <div className="rounded-2xl overflow-hidden border" style={{ borderColor: 'rgba(37,99,235,0.2)' }}>
              <div className="px-5 py-4 flex items-center gap-4"
                style={{ background: 'linear-gradient(135deg, #0A1628, #0F2044)' }}>
                <img src="/icons/Logo.png" alt="MDRRMO" className="w-12 h-12 object-contain flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="font-black text-white text-sm leading-tight">MDRRMO Main Office</p>
                  <p className="text-xs mt-0.5" style={{ color: '#60A5FA' }}>Santo Domingo, Nueva Ecija</p>
                </div>
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full flex-shrink-0"
                  style={{ backgroundColor: 'rgba(34,197,94,0.15)', border: '1px solid rgba(34,197,94,0.3)' }}>
                  <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse" />
                  <span className="text-xs font-bold" style={{ color: '#4ADE80' }}>Open</span>
                </div>
              </div>
            </div>

            {/* Detail items */}
            {details.map(({ icon: Icon, label, value, href, color, bg, border }, i) => (
              <motion.div key={label}
                initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }} transition={{ delay: 0.1 + i * 0.07 }}
                className="flex items-start gap-4 p-4 rounded-xl border transition-all hover:-translate-y-0.5"
                style={{ backgroundColor: '#FFFFFF', borderColor: '#F1F5F9', boxShadow: '0 1px 4px rgba(0,0,0,0.04)' }}
                onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.borderColor = border; (e.currentTarget as HTMLElement).style.backgroundColor = bg; }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.borderColor = '#F1F5F9'; (e.currentTarget as HTMLElement).style.backgroundColor = '#FFFFFF'; }}
              >
                <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                  style={{ backgroundColor: bg, border: `1px solid ${border}` }}>
                  <Icon size={17} style={{ color }} />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold uppercase tracking-wider mb-0.5" style={{ color: '#94A3B8' }}>{label}</p>
                  {href ? (
                    <a href={href} className="text-sm font-bold transition-colors hover:underline" style={{ color }}>
                      {value}
                    </a>
                  ) : (
                    <p className="text-sm font-semibold leading-snug" style={{ color: '#1E293B' }}>{value}</p>
                  )}
                </div>
              </motion.div>
            ))}

            {/* Emergency note */}
            <div className="p-4 rounded-xl border"
              style={{ backgroundColor: '#FFF5F5', borderColor: '#FECACA' }}>
              <p className="text-xs font-bold uppercase tracking-wider mb-1" style={{ color: '#DC2626' }}>Emergency?</p>
              <p className="text-sm" style={{ color: '#475569' }}>
                For life-threatening emergencies, call{' '}
                <a href="tel:911" className="font-black text-lg" style={{ color: '#DC2626' }}>911</a>
                {' '}immediately. Available 24/7, free from any network.
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

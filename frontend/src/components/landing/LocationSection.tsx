'use client';

import { motion } from 'framer-motion';
import { MapPin, Phone, Clock, Navigation } from 'lucide-react';
import dynamic from 'next/dynamic';

const OFFICE_LAT = 15.596392;
const OFFICE_LNG = 120.877410;

// Dynamically import map to avoid SSR issues
const OfficeMap = dynamic(() => import('./OfficeMap'), { ssr: false, loading: () => (
  <div className="w-full h-full bg-slate-100 animate-pulse rounded-2xl flex items-center justify-center">
    <p className="text-slate-400 text-sm">Loading map...</p>
  </div>
)});

const officeInfo = [
  {
    icon: MapPin,
    label: 'Address',
    value: 'Municipal Hall, Poblacion, Santo Domingo, Nueva Ecija',
    color: 'bg-blue-100 text-blue-600',
  },
  {
    icon: Phone,
    label: 'Hotline',
    value: '(044) 940-0000',
    color: 'bg-green-100 text-green-600',
    href: 'tel:0449400000',
  },
  {
    icon: Clock,
    label: 'Office Hours',
    value: 'Monday – Friday, 8:00 AM – 5:00 PM',
    color: 'bg-orange-100 text-orange-600',
  },
  {
    icon: Navigation,
    label: 'Coordinates',
    value: `${OFFICE_LAT}° N, ${OFFICE_LNG}° E`,
    color: 'bg-purple-100 text-purple-600',
  },
];

export function LocationSection() {
  const googleMapsUrl = `https://www.google.com/maps?q=${OFFICE_LAT},${OFFICE_LNG}`;

  return (
    <section id="location" className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-semibold mb-4"
            style={{ backgroundColor: '#EFF6FF', color: '#2563EB' }}>
            <MapPin size={14} /> Our Location
          </span>
          <h2 className="text-3xl sm:text-4xl font-black mb-4" style={{ color: '#0D1117' }}>
            Find the MDRRMO Office
          </h2>
          <p className="text-lg max-w-xl mx-auto" style={{ color: '#6B7280' }}>
            Visit us at the Municipal Hall or reach us through our emergency hotline anytime.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">

          {/* Map — 3 cols */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-3 h-[420px] rounded-2xl overflow-hidden border border-slate-100 shadow-lg"
          >
            <OfficeMap lat={OFFICE_LAT} lng={OFFICE_LNG} />
          </motion.div>

          {/* Info — 2 cols */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-2 space-y-4"
          >
            {/* Office card */}
            <div className="p-6 rounded-2xl border border-slate-100 shadow-sm"
              style={{ background: 'linear-gradient(135deg, #0D1B3E 0%, #1E3A8A 100%)' }}>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                  <MapPin size={18} className="text-white" />
                </div>
                <div>
                  <p className="font-black text-white">MDRRMO Main Office</p>
                  <p className="text-xs text-blue-200">Santo Domingo, Nueva Ecija</p>
                </div>
              </div>
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse inline-block mr-2" />
              <span className="text-xs text-green-300 font-semibold">Office is Open</span>
            </div>

            {/* Info items */}
            {officeInfo.map(({ icon: Icon, label, value, color, href }) => (
              <div key={label} className="flex items-start gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${color}`}>
                  <Icon size={18} />
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">{label}</p>
                  {href ? (
                    <a href={href} className="text-sm font-bold text-blue-600 hover:text-blue-700 transition-colors mt-0.5 block">
                      {value}
                    </a>
                  ) : (
                    <p className="text-sm font-semibold text-slate-800 mt-0.5">{value}</p>
                  )}
                </div>
              </div>
            ))}

            {/* Google Maps button */}
            <a
              href={googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 w-full py-3 bg-blue-600 text-white rounded-2xl font-semibold hover:bg-blue-700 transition-colors text-sm shadow-lg shadow-blue-600/30"
            >
              <Navigation size={16} />
              Open in Google Maps
            </a>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

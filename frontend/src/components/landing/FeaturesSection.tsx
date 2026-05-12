'use client';

import { motion } from 'framer-motion';
import { MapPin, Radio, Building, Users, AlertCircle, Shield } from 'lucide-react';

const features = [
  {
    icon: AlertCircle,
    title: 'One-Tap SOS',
    description: 'Instantly alert MDRRMO with your GPS location. Help arrives faster when every second counts.',
    iconBg: '#FEE2E2', iconColor: '#DC2626', accent: '#DC2626',
  },
  {
    icon: MapPin,
    title: 'Live GPS Tracking',
    description: 'Real-time location monitoring of citizens and rescue teams on an interactive map.',
    iconBg: '#DBEAFE', iconColor: '#2563EB', accent: '#2563EB',
  },
  {
    icon: Building,
    title: 'Evacuation Centers',
    description: 'Track capacity and occupancy of all evacuation centers in real-time during disasters.',
    iconBg: '#D1FAE5', iconColor: '#059669', accent: '#059669',
  },
  {
    icon: Radio,
    title: 'Emergency Broadcast',
    description: 'Receive critical alerts, weather warnings, and evacuation orders the moment they are issued.',
    iconBg: '#EDE9FE', iconColor: '#7C3AED', accent: '#7C3AED',
  },
  {
    icon: Users,
    title: 'Rescue Coordination',
    description: 'Efficient team dispatch and rescue operation management from a central command dashboard.',
    iconBg: '#FEF3C7', iconColor: '#D97706', accent: '#D97706',
  },
  {
    icon: Shield,
    title: 'Citizen Safety',
    description: 'Automated notifications for weather warnings, hazards, and safety advisories in your area.',
    iconBg: '#CFFAFE', iconColor: '#0891B2', accent: '#0891B2',
  },
];

export function FeaturesSection() {
  return (
    <section id="features" className="py-24" style={{ backgroundColor: '#F5F7FA' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          className="text-center mb-16">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-semibold mb-4"
            style={{ backgroundColor: '#EFF6FF', color: '#2563EB' }}>
            ⚡ Core Features
          </span>
          <h2 className="text-3xl sm:text-4xl font-black mb-4" style={{ color: '#0D1117' }}>
            Everything You Need in an Emergency
          </h2>
          <p className="text-lg max-w-2xl mx-auto" style={{ color: '#6B7280' }}>
            Built for modern emergency management with real-time coordination and instant communication.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f, idx) => (
            <motion.div key={f.title}
              initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }} transition={{ duration: 0.5, delay: idx * 0.08 }}
              className="group relative p-6 bg-white rounded-2xl border transition-all duration-300 hover:-translate-y-1 cursor-default overflow-hidden"
              style={{ borderColor: '#E5E7EB', boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.boxShadow = `0 12px 40px rgba(0,0,0,0.1), 0 0 0 1px ${f.accent}30`; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.boxShadow = '0 1px 3px rgba(0,0,0,0.06)'; }}
            >
              {/* Top accent line */}
              <div className="absolute top-0 left-0 right-0 h-0.5 rounded-t-2xl opacity-0 group-hover:opacity-100 transition-opacity"
                style={{ backgroundColor: f.accent }} />

              <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-4 transition-transform group-hover:scale-110"
                style={{ backgroundColor: f.iconBg }}>
                <f.icon size={24} style={{ color: f.iconColor }} />
              </div>
              <h3 className="text-lg font-bold mb-2" style={{ color: '#111827' }}>{f.title}</h3>
              <p className="text-sm leading-relaxed" style={{ color: '#6B7280' }}>{f.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

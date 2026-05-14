'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, Radio, Building, Users, AlertCircle, Shield, ArrowRight, X } from 'lucide-react';

const features = [
  {
    icon: AlertCircle,
    tag: '01',
    title: 'One-Tap SOS Alert',
    description: 'Instantly dispatch an emergency signal to MDRRMO with your precise GPS coordinates. Every second matters in a crisis.',
    detail: 'When you press the SOS button, your exact GPS coordinates are immediately transmitted to the MDRRMO operations center. Rescue teams are notified in real-time and dispatched to your location. The system also alerts nearby registered citizens and logs the incident for official records. No internet connection? The app queues the alert and sends it the moment connectivity is restored.',
    accent: '#DC2626',
    accentLight: 'rgba(220,38,38,0.08)',
    accentBorder: 'rgba(220,38,38,0.2)',
  },
  {
    icon: MapPin,
    tag: '02',
    title: 'Live GPS Tracking',
    description: 'Real-time location monitoring of citizens and rescue teams on an interactive command map.',
    detail: 'The live command map gives MDRRMO administrators a bird\'s-eye view of all active rescue operations, citizen locations, and team deployments across all 24 barangays. Location updates are pushed every few seconds, enabling precise coordination during multi-team rescue operations. The map also overlays evacuation center locations and hazard zones.',
    accent: '#2563EB',
    accentLight: 'rgba(37,99,235,0.08)',
    accentBorder: 'rgba(37,99,235,0.2)',
  },
  {
    icon: Building,
    tag: '03',
    title: 'Evacuation Centers',
    description: 'Monitor capacity, occupancy, and status of all evacuation centers across all 24 barangays in real-time.',
    detail: 'Administrators can manage all evacuation centers from a single dashboard — updating occupancy counts, changing status (open/closing/closed), and assigning contact persons. Citizens can view which centers are open and how much capacity remains. All center locations are pinned on the live map for easy navigation during emergencies.',
    accent: '#059669',
    accentLight: 'rgba(5,150,105,0.08)',
    accentBorder: 'rgba(5,150,105,0.2)',
  },
  {
    icon: Radio,
    tag: '04',
    title: 'Emergency Broadcast',
    description: 'Issue critical alerts, weather warnings, and evacuation orders instantly to all registered citizens.',
    detail: 'MDRRMO can broadcast emergency announcements to all registered citizens simultaneously. Messages are delivered as push notifications and appear in the citizen\'s notification feed. Broadcasts can be categorized as general, weather alert, evacuation order, emergency, or all-clear — each with distinct visual styling so citizens immediately understand the severity.',
    accent: '#7C3AED',
    accentLight: 'rgba(124,58,237,0.08)',
    accentBorder: 'rgba(124,58,237,0.2)',
  },
  {
    icon: Users,
    tag: '05',
    title: 'Rescue Coordination',
    description: 'Centralized command dashboard for team dispatch, assignment tracking, and rescue operation management.',
    detail: 'The rescue coordination module allows administrators to assign rescue teams to specific incidents with a single click. Team status (available, on-duty, standby) is tracked in real-time. Each rescue request shows the citizen\'s location, emergency type, and description. Completed operations are automatically logged for reporting and analytics.',
    accent: '#D97706',
    accentLight: 'rgba(217,119,6,0.08)',
    accentBorder: 'rgba(217,119,6,0.2)',
  },
  {
    icon: Shield,
    tag: '06',
    title: 'Citizen Safety Network',
    description: 'Automated push notifications for hazard warnings, safety advisories, and post-disaster updates.',
    detail: 'Every registered citizen is part of the MDRRMO safety network. When a rescue team is assigned to your request, you receive an instant notification. When MDRRMO issues a community-wide alert, it reaches your device within seconds. The notification system is built on WebSocket technology for near-zero latency delivery, even during high-traffic emergency situations.',
    accent: '#0891B2',
    accentLight: 'rgba(8,145,178,0.08)',
    accentBorder: 'rgba(8,145,178,0.2)',
  },
];

type Feature = typeof features[number];

function FeatureModal({ feature, onClose }: { feature: Feature; onClose: () => void }) {
  const Icon = feature.icon;

  // Close on Escape
  useState(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  });

  return (
    <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)' }}
      onClick={onClose}>
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 16 }}
        transition={{ duration: 0.2 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl"
        style={{ backgroundColor: '#FFFFFF' }}
      >
        {/* Accent bar */}
        <div className="h-1.5" style={{ backgroundColor: feature.accent }} />

        {/* Header */}
        <div className="flex items-start justify-between gap-4 px-8 pt-7 pb-5"
          style={{ borderBottom: '1px solid #F1F5F9' }}>
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0"
              style={{ backgroundColor: feature.accentLight, border: `1px solid ${feature.accentBorder}` }}>
              <Icon size={22} style={{ color: feature.accent }} />
            </div>
            <div>
              <p className="text-xs font-black tabular-nums mb-0.5" style={{ color: '#CBD5E1' }}>{feature.tag}</p>
              <h3 className="text-lg font-black leading-tight" style={{ color: '#0F172A' }}>{feature.title}</h3>
            </div>
          </div>
          <button onClick={onClose}
            className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 transition-colors hover:bg-slate-100"
            style={{ color: '#64748B' }}>
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="px-8 py-6 space-y-4">
          <p className="text-sm font-semibold leading-relaxed" style={{ color: '#475569' }}>
            {feature.description}
          </p>
          <div className="h-px" style={{ backgroundColor: '#F1F5F9' }} />
          <p className="text-sm leading-relaxed" style={{ color: '#64748B' }}>
            {feature.detail}
          </p>
        </div>

        {/* Footer */}
        <div className="px-8 pb-7">
          <button onClick={onClose}
            className="w-full py-3 rounded-xl font-bold text-sm text-white transition-all hover:-translate-y-0.5"
            style={{ backgroundColor: feature.accent, boxShadow: `0 4px 16px ${feature.accent}40` }}>
            Got it
          </button>
        </div>
      </motion.div>
    </div>
  );
}

export function FeaturesSection() {
  const [active, setActive] = useState<Feature | null>(null);

  return (
    <>
      <section id="features" className="py-28 relative overflow-hidden" style={{ backgroundColor: '#F8FAFC' }}>

        <div className="absolute top-0 left-0 right-0 h-px"
          style={{ background: 'linear-gradient(90deg, transparent, #E2E8F0, transparent)' }} />
        <div className="absolute -top-40 -right-40 w-96 h-96 rounded-full opacity-30 pointer-events-none"
          style={{ background: 'radial-gradient(circle, rgba(37,99,235,0.08) 0%, transparent 70%)' }} />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* Section header */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-end mb-16">
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
              <div className="flex items-center gap-3 mb-5">
                <div className="h-px w-8" style={{ backgroundColor: '#2563EB' }} />
                <span className="text-xs font-bold tracking-[0.2em] uppercase" style={{ color: '#2563EB' }}>
                  Core Capabilities
                </span>
              </div>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black leading-tight" style={{ color: '#0F172A' }}>
                Built for{' '}
                <span className="relative inline-block">
                  <span style={{ color: '#2563EB' }}>Emergency</span>
                  <span className="absolute -bottom-1 left-0 right-0 h-0.5 rounded-full"
                    style={{ backgroundColor: '#2563EB', opacity: 0.3 }} />
                </span>
                <br />Response
              </h2>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }} transition={{ delay: 0.15 }}>
              <p className="text-base leading-relaxed" style={{ color: '#64748B' }}>
                The MDRRMO Digital Platform integrates cutting-edge technology with government disaster response protocols,
                ensuring rapid coordination and citizen safety across all 24 barangays of Santo Domingo.
              </p>
            </motion.div>
          </div>

          {/* Features grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map((f, idx) => (
              <motion.div key={f.title}
                initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }} transition={{ duration: 0.5, delay: idx * 0.07 }}
                className="group relative rounded-2xl border p-6 flex flex-col transition-all duration-300 hover:-translate-y-1 cursor-pointer"
                style={{ backgroundColor: '#FFFFFF', borderColor: '#E2E8F0', boxShadow: '0 1px 4px rgba(0,0,0,0.04)' }}
                onClick={() => setActive(f)}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLElement).style.borderColor = f.accentBorder;
                  (e.currentTarget as HTMLElement).style.boxShadow = '0 16px 48px rgba(0,0,0,0.08)';
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLElement).style.borderColor = '#E2E8F0';
                  (e.currentTarget as HTMLElement).style.boxShadow = '0 1px 4px rgba(0,0,0,0.04)';
                }}
              >
                {/* Top accent bar on hover */}
                <div className="absolute top-0 left-6 right-6 h-0.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                  style={{ backgroundColor: f.accent }} />

                {/* Tag + icon */}
                <div className="flex items-start justify-between mb-5">
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center transition-transform duration-300 group-hover:scale-110"
                    style={{ backgroundColor: f.accentLight, border: `1px solid ${f.accentBorder}` }}>
                    <f.icon size={22} style={{ color: f.accent }} />
                  </div>
                  <span className="text-xs font-black tabular-nums" style={{ color: '#CBD5E1' }}>{f.tag}</span>
                </div>

                <h3 className="text-base font-bold mb-2 leading-tight" style={{ color: '#0F172A' }}>{f.title}</h3>
                <p className="text-sm leading-relaxed flex-1" style={{ color: '#64748B' }}>{f.description}</p>

                {/* Read more — always visible, accent on hover */}
                <div className="flex items-center gap-1.5 mt-5 pt-4 border-t text-xs font-bold transition-all duration-200"
                  style={{ borderColor: '#F1F5F9', color: '#CBD5E1' }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = f.accent)}
                  onMouseLeave={(e) => (e.currentTarget.style.color = '#CBD5E1')}>
                  Read more <ArrowRight size={12} />
                </div>
              </motion.div>
            ))}
          </div>

          {/* Bottom CTA */}
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }} transition={{ delay: 0.3 }}
            className="mt-14 rounded-2xl p-8 flex flex-col sm:flex-row items-center justify-between gap-6 border"
            style={{ background: 'linear-gradient(135deg, #0F172A 0%, #1E3A8A 100%)', borderColor: 'rgba(37,99,235,0.3)' }}>
            <div>
              <p className="text-white font-black text-xl mb-1">Ready to protect your community?</p>
              <p className="text-sm" style={{ color: '#94A3B8' }}>
                Join hundreds of citizens already registered in the MDRRMO system.
              </p>
            </div>
            <div className="flex gap-3 flex-shrink-0">
              <a href="/signup"
                className="px-6 py-3 rounded-xl font-bold text-sm text-white transition-all hover:-translate-y-0.5"
                style={{ background: 'linear-gradient(135deg, #2563EB, #1D4ED8)', boxShadow: '0 4px 16px rgba(37,99,235,0.4)' }}>
                Register Now
              </a>
              <a href="/login"
                className="px-6 py-3 rounded-xl font-bold text-sm transition-all hover:-translate-y-0.5 border"
                style={{ backgroundColor: 'rgba(255,255,255,0.06)', borderColor: 'rgba(255,255,255,0.15)', color: '#CBD5E1' }}>
                Admin Login
              </a>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Feature detail modal */}
      <AnimatePresence>
        {active && <FeatureModal feature={active} onClose={() => setActive(null)} />}
      </AnimatePresence>
    </>
  );
}

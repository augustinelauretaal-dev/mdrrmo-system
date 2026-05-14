'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { Shield, ChevronDown, Users, MapPin, Clock, AlertTriangle, Activity } from 'lucide-react';

const stats = [
  { value: '24/7', label: 'Emergency Response', icon: Clock,         color: '#60A5FA', bg: 'rgba(96,165,250,0.12)',  border: 'rgba(96,165,250,0.25)' },
  { value: '24',   label: 'Barangays Covered',  icon: MapPin,        color: '#34D399', bg: 'rgba(52,211,153,0.12)',  border: 'rgba(52,211,153,0.25)' },
  { value: '<2min',label: 'Alert Response',     icon: AlertTriangle, color: '#FBBF24', bg: 'rgba(251,191,36,0.12)',  border: 'rgba(251,191,36,0.25)' },
  { value: '500+', label: 'Registered Citizens',icon: Users,         color: '#F472B6', bg: 'rgba(244,114,182,0.12)', border: 'rgba(244,114,182,0.25)' },
];

export function HeroSection() {
  return (
    <section id="hero" className="relative min-h-screen flex flex-col overflow-hidden">

      {/* Background */}
      <div className="absolute inset-0">
        <img src="/images/Hero.jpg" alt="Santo Domingo" className="w-full h-full object-cover object-center" />
        <div className="absolute inset-0" style={{
          background: 'linear-gradient(180deg, rgba(3,7,18,0.92) 0%, rgba(7,15,45,0.88) 40%, rgba(3,7,18,0.95) 100%)'
        }} />
        <div className="absolute inset-0 opacity-[0.04]" style={{
          backgroundImage: 'linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)',
          backgroundSize: '60px 60px'
        }} />
      </div>

      {/* Main content */}
      <div className="relative z-10 flex-1 flex items-center">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full py-20">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">

            {/* Left — Text */}
            <div>
              <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }}
                className="inline-flex items-center gap-3 mb-8">
                <div className="flex items-center gap-2 px-4 py-2 rounded-full border text-xs font-bold tracking-widest uppercase"
                  style={{ backgroundColor: 'rgba(37,99,235,0.15)', borderColor: 'rgba(37,99,235,0.4)', color: '#93C5FD' }}>
                  <Shield size={12} />
                  Official Government System
                </div>
              </motion.div>

              <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.1 }}>
                <p className="text-blue-400 text-sm font-bold tracking-[0.2em] uppercase mb-3">
                  Municipal Disaster Risk Reduction & Management Office
                </p>
                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white leading-[1.05] tracking-tight mb-2">
                  Rescue &
                </h1>
                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black leading-[1.05] tracking-tight mb-6"
                  style={{ WebkitTextStroke: '2px rgba(96,165,250,0.8)', color: 'transparent' }}>
                  Tracking System
                </h1>
                <p className="text-slate-400 text-lg leading-relaxed max-w-lg">
                  Real-time disaster response coordination for the citizens of
                  <span className="text-white font-semibold"> Santo Domingo, Nueva Ecija</span>.
                  Instant SOS alerts, GPS tracking, and rapid rescue deployment.
                </p>
              </motion.div>

              <motion.div initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.8, delay: 0.4 }}
                className="my-8 h-px origin-left"
                style={{ background: 'linear-gradient(90deg, rgba(37,99,235,0.8), transparent)' }} />

              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.5 }}
                className="flex flex-col sm:flex-row gap-4">
                <Link href="/signup"
                  className="group inline-flex items-center justify-center gap-2.5 px-8 py-4 font-bold rounded-xl text-base text-white transition-all hover:-translate-y-0.5 hover:shadow-2xl"
                  style={{ background: 'linear-gradient(135deg, #1D4ED8, #2563EB)', boxShadow: '0 4px 24px rgba(37,99,235,0.4)' }}>
                  <Users size={18} />
                  Register as Citizen
                </Link>
                <Link href="/login"
                  className="inline-flex items-center justify-center gap-2.5 px-8 py-4 font-bold rounded-xl text-base transition-all hover:-translate-y-0.5 border"
                  style={{ backgroundColor: 'rgba(255,255,255,0.06)', borderColor: 'rgba(255,255,255,0.15)', color: '#CBD5E1', backdropFilter: 'blur(8px)' }}>
                  <Shield size={18} />
                  Admin Portal
                </Link>
              </motion.div>
            </div>

            {/* Right — Stats panel */}
            <motion.div initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.8, delay: 0.3 }}
              className="hidden lg:block">

              <div className="rounded-3xl overflow-hidden"
                style={{ backgroundColor: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', backdropFilter: 'blur(20px)' }}>

                {/* Card header */}
                <div className="px-6 py-5 flex items-center gap-4"
                  style={{ borderBottom: '1px solid rgba(255,255,255,0.06)', background: 'linear-gradient(135deg, rgba(37,99,235,0.2), rgba(37,99,235,0.08))' }}>
                  <img src="/icons/Logo.png" alt="MDRRMO" className="w-11 h-11 object-contain" />
                  <div className="flex-1">
                    <p className="font-black text-white text-sm leading-tight">MDRRMO</p>
                    <p className="text-xs mt-0.5" style={{ color: '#60A5FA' }}>Santo Domingo, Nueva Ecija</p>
                  </div>
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-full"
                    style={{ backgroundColor: 'rgba(34,197,94,0.12)', border: '1px solid rgba(34,197,94,0.25)' }}>
                    <Activity size={11} style={{ color: '#4ADE80' }} />
                    <span className="text-xs font-bold" style={{ color: '#4ADE80' }}>LIVE</span>
                  </div>
                </div>

                {/* Stats — 2x2 grid */}
                <div className="grid grid-cols-2">
                  {stats.map(({ value, label, icon: Icon, color, bg, border }, i) => (
                    <motion.div key={label}
                      initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.5 + i * 0.1 }}
                      className="p-5 group transition-colors"
                      style={{
                        borderRight: i % 2 === 0 ? '1px solid rgba(255,255,255,0.05)' : 'none',
                        borderBottom: i < 2 ? '1px solid rgba(255,255,255,0.05)' : 'none',
                      }}>
                      <div className="flex items-start justify-between mb-4">
                        <div className="w-9 h-9 rounded-xl flex items-center justify-center"
                          style={{ backgroundColor: bg, border: `1px solid ${border}` }}>
                          <Icon size={16} style={{ color }} />
                        </div>
                        <span className="text-xs font-bold px-2 py-0.5 rounded-full"
                          style={{ backgroundColor: bg, color, border: `1px solid ${border}` }}>
                          ↑
                        </span>
                      </div>
                      <p className="text-3xl font-black text-white leading-none mb-1">{value}</p>
                      <p className="text-xs" style={{ color: '#475569' }}>{label}</p>
                    </motion.div>
                  ))}
                </div>

                {/* Status bar */}
                <div className="px-5 py-3 flex items-center gap-2"
                  style={{ borderTop: '1px solid rgba(255,255,255,0.05)', backgroundColor: 'rgba(0,0,0,0.2)' }}>
                  <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse" />
                  <span className="text-xs" style={{ color: '#334155' }}>All systems operational</span>
                  <span className="ml-auto text-xs font-semibold" style={{ color: '#1E3A5F' }}>Santo Domingo DRRM</span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Mobile stats bar */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }}
        className="relative z-10 lg:hidden border-t"
        style={{ backgroundColor: 'rgba(0,0,0,0.5)', borderColor: 'rgba(255,255,255,0.08)', backdropFilter: 'blur(8px)' }}>
        <div className="max-w-7xl mx-auto px-4 py-4 grid grid-cols-4 gap-2">
          {stats.map(({ value, label, color }) => (
            <div key={label} className="text-center">
              <p className="text-lg font-black" style={{ color }}>{value}</p>
              <p className="text-[10px] leading-tight mt-0.5" style={{ color: '#475569' }}>{label}</p>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Scroll indicator */}
      <motion.div animate={{ y: [0, 8, 0] }} transition={{ repeat: Infinity, duration: 2 }}
        className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 cursor-pointer hidden lg:block"
        style={{ color: 'rgba(255,255,255,0.2)' }}
        onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}>
        <ChevronDown size={28} />
      </motion.div>
    </section>
  );
}

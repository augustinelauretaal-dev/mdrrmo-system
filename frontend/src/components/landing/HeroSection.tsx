'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { AlertCircle, MapPin, Shield, ChevronDown, Zap, Users } from 'lucide-react';

export function HeroSection() {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16">

      {/* Hero background image */}
      <div className="absolute inset-0">
        <img
          src="/images/Hero.jpg"
          alt="Hero Background"
          className="w-full h-full object-cover object-center"
        />
        {/* Dark overlay for readability */}
        <div className="absolute inset-0" style={{ background: 'linear-gradient(135deg, rgba(13,17,23,0.85) 0%, rgba(13,27,62,0.80) 50%, rgba(13,17,23,0.85) 100%)' }} />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center">

        {/* Badge */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold mb-8 border"
          style={{ backgroundColor: 'rgba(37,99,235,0.15)', borderColor: 'rgba(37,99,235,0.4)', color: '#93C5FD' }}>
          <span className="w-2 h-2 bg-green-400 rounded-full" style={{ animation: 'pulse 2s infinite' }} />
          System Operational — Santo Domingo, Nueva Ecija
        </motion.div>

        {/* Headline */}
        <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.1 }}
          className="text-5xl sm:text-6xl md:text-7xl font-black mb-6 leading-[1.05] tracking-tight text-white">
          Disaster Response,{' '}
          <span className="relative inline-block">
            <span className="text-transparent bg-clip-text"
              style={{ backgroundImage: 'linear-gradient(90deg, #60A5FA, #38BDF8, #818CF8)' }}>
              Reimagined
            </span>
            <span className="absolute -bottom-1 left-0 right-0 h-0.5 rounded-full"
              style={{ backgroundImage: 'linear-gradient(90deg, #60A5FA, #38BDF8)' }} />
          </span>
        </motion.h1>

        {/* Subtitle */}
        <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.2 }}
          className="text-lg sm:text-xl mb-10 max-w-2xl mx-auto leading-relaxed"
          style={{ color: '#94A3B8' }}>
          Real-time GPS tracking, instant SOS alerts, and coordinated rescue operations
          for the citizens of Santo Domingo, Nueva Ecija.
        </motion.p>

        {/* CTA */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.3 }}
          className="flex flex-col sm:flex-row gap-4 justify-center mb-20">
          <Link href="/signup"
            className="group inline-flex items-center gap-2 px-8 py-4 font-bold rounded-2xl text-lg text-white transition-all hover:-translate-y-0.5"
            style={{ background: 'linear-gradient(135deg, #2563EB, #1D4ED8)', boxShadow: '0 8px 32px rgba(37,99,235,0.4)' }}>
            <Users size={20} />
            Register as Citizen
          </Link>
          <Link href="/login"
            className="inline-flex items-center gap-2 px-8 py-4 font-bold rounded-2xl text-lg transition-all hover:-translate-y-0.5 border"
            style={{ backgroundColor: 'rgba(255,255,255,0.05)', borderColor: 'rgba(255,255,255,0.15)', color: '#E2E8F0', backdropFilter: 'blur(8px)' }}>
            <Shield size={20} />
            Admin Login
          </Link>
        </motion.div>

        {/* Stats row */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.5 }}
          className="grid grid-cols-3 gap-4 max-w-2xl mx-auto">
          {[
            { icon: Shield,       value: '24/7',  label: 'Monitoring' },
            { icon: Zap,          value: '<2min', label: 'Response Time' },
            { icon: MapPin,       value: '24',    label: 'Barangays' },
          ].map(({ icon: Icon, value, label }) => (
            <div key={label} className="p-4 rounded-2xl border text-center"
              style={{ backgroundColor: 'rgba(255,255,255,0.04)', borderColor: 'rgba(255,255,255,0.08)' }}>
              <Icon size={20} className="mx-auto mb-2" style={{ color: '#60A5FA' }} />
              <div className="text-2xl font-black text-white">{value}</div>
              <div className="text-xs mt-0.5" style={{ color: '#64748B' }}>{label}</div>
            </div>
          ))}
        </motion.div>
      </div>

      {/* Scroll indicator */}
      <motion.div animate={{ y: [0, 8, 0] }} transition={{ repeat: Infinity, duration: 2 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 cursor-pointer"
        style={{ color: 'rgba(255,255,255,0.3)' }}
        onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}>
        <ChevronDown size={28} />
      </motion.div>
    </section>
  );
}

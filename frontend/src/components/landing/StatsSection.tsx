'use client';

import { motion, useInView } from 'framer-motion';
import { useRef, useState, useEffect } from 'react';
import { MapPin, Users, Shield, Building, TrendingUp } from 'lucide-react';
import { api } from '@/lib/axios-instance';

function CountUp({ target, duration = 2000 }: { target: number; duration?: number }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true });

  useEffect(() => {
    if (!isInView || target === 0) return;
    const start = Date.now();
    const timer = setInterval(() => {
      const elapsed = Date.now() - start;
      const progress = Math.min(elapsed / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(ease * target));
      if (progress === 1) clearInterval(timer);
    }, 16);
    return () => clearInterval(timer);
  }, [isInView, target, duration]);

  return <span ref={ref}>{count.toLocaleString()}</span>;
}

interface Stats {
  barangays: number;
  citizens: number;
  rescue_teams: number;
  evacuation_centers: number;
}

export function StatsSection() {
  const [stats, setStats] = useState<Stats>({ barangays: 24, citizens: 0, rescue_teams: 0, evacuation_centers: 0 });

  useEffect(() => {
    api.get('/public/stats')
      .then(({ data }) => setStats(data.data))
      .catch(() => {
        // fallback to defaults already set in state
      });
  }, []);

  const items = [
    {
      icon: MapPin,
      value: stats.barangays,
      suffix: '',
      label: 'Barangays Covered',
      sub: 'Full municipal coverage',
      color: '#60A5FA',
      border: 'rgba(96,165,250,0.2)',
      bg: 'rgba(96,165,250,0.08)',
    },
    {
      icon: Users,
      value: stats.citizens,
      suffix: '+',
      label: 'Registered Citizens',
      sub: 'Active system users',
      color: '#34D399',
      border: 'rgba(52,211,153,0.2)',
      bg: 'rgba(52,211,153,0.08)',
    },
    {
      icon: Shield,
      value: stats.rescue_teams,
      suffix: '',
      label: 'Rescue Teams',
      sub: 'Always on standby',
      color: '#F472B6',
      border: 'rgba(244,114,182,0.2)',
      bg: 'rgba(244,114,182,0.08)',
    },
    {
      icon: Building,
      value: stats.evacuation_centers,
      suffix: '',
      label: 'Evacuation Centers',
      sub: 'Ready for deployment',
      color: '#FBBF24',
      border: 'rgba(251,191,36,0.2)',
      bg: 'rgba(251,191,36,0.08)',
    },
  ];

  return (
    <section id="stats" className="py-28 relative overflow-hidden"
      style={{ background: 'linear-gradient(160deg, #060B18 0%, #0A1628 50%, #060B18 100%)' }}>

      {/* Background decorations */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(37,99,235,0.06) 0%, transparent 65%)' }} />
        <div className="absolute top-0 left-0 right-0 h-px"
          style={{ background: 'linear-gradient(90deg, transparent, rgba(37,99,235,0.3), transparent)' }} />
        <div className="absolute bottom-0 left-0 right-0 h-px"
          style={{ background: 'linear-gradient(90deg, transparent, rgba(37,99,235,0.2), transparent)' }} />
        {/* Grid */}
        <div className="absolute inset-0 opacity-[0.03]" style={{
          backgroundImage: 'linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)',
          backgroundSize: '80px 80px',
        }} />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          className="text-center mb-16">
          <div className="flex items-center justify-center gap-3 mb-5">
            <div className="h-px w-8" style={{ backgroundColor: '#3B82F6' }} />
            <span className="text-xs font-bold tracking-[0.2em] uppercase" style={{ color: '#3B82F6' }}>
              By the Numbers
            </span>
            <div className="h-px w-8" style={{ backgroundColor: '#3B82F6' }} />
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white mb-4 leading-tight">
            Protecting Santo Domingo,{' '}
            <span style={{ color: '#60A5FA' }}>24/7</span>
          </h2>
          <p className="max-w-xl mx-auto text-base" style={{ color: '#475569' }}>
            Real-time data from the MDRRMO Digital Platform — actively monitoring and protecting
            every corner of the municipality.
          </p>
        </motion.div>

        {/* Stats grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
          {items.map((s, idx) => (
            <motion.div key={s.label}
              initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }} transition={{ duration: 0.5, delay: idx * 0.1 }}
              className="group relative rounded-2xl border overflow-hidden"
              style={{ backgroundColor: 'rgba(255,255,255,0.03)', borderColor: 'rgba(255,255,255,0.07)' }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLElement).style.borderColor = s.border;
                (e.currentTarget as HTMLElement).style.backgroundColor = s.bg;
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.borderColor = 'rgba(255,255,255,0.07)';
                (e.currentTarget as HTMLElement).style.backgroundColor = 'rgba(255,255,255,0.03)';
              }}
            >
              {/* Top glow line */}
              <div className="absolute top-0 left-0 right-0 h-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                style={{ backgroundColor: s.color }} />

              <div className="p-6">
                {/* Icon */}
                <div className="w-11 h-11 rounded-xl flex items-center justify-center mb-5 transition-transform group-hover:scale-110"
                  style={{ backgroundColor: `${s.color}15`, border: `1px solid ${s.border}` }}>
                  <s.icon size={20} style={{ color: s.color }} />
                </div>

                {/* Value */}
                <div className="text-4xl sm:text-5xl font-black mb-1 tabular-nums" style={{ color: s.color }}>
                  <CountUp target={s.value} />
                  <span>{s.suffix}</span>
                </div>

                {/* Label */}
                <p className="font-bold text-white text-sm mb-1">{s.label}</p>
                <p className="text-xs" style={{ color: '#475569' }}>{s.sub}</p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Bottom info bar */}
        <motion.div initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.4 }}
          className="rounded-2xl border px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-4"
          style={{ backgroundColor: 'rgba(255,255,255,0.03)', borderColor: 'rgba(255,255,255,0.07)' }}>
          <div className="flex items-center gap-2.5">
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
            <span className="text-sm font-semibold text-white">System Operational</span>
            <span className="text-xs" style={{ color: '#475569' }}>— Data updates every 60 seconds</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs font-semibold" style={{ color: '#3B82F6' }}>
            <TrendingUp size={13} />
            Live statistics from MDRRMO database
          </div>
        </motion.div>
      </div>
    </section>
  );
}

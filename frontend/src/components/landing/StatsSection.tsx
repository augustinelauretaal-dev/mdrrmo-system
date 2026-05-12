'use client';

import { motion, useInView } from 'framer-motion';
import { useRef, useState, useEffect } from 'react';
import { MapPin, Users, Shield, Building } from 'lucide-react';

function CountUp({ target, duration = 2000 }: { target: number; duration?: number }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true });

  useEffect(() => {
    if (!isInView) return;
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

const stats = [
  { icon: MapPin,    value: 24,  suffix: '',  label: 'Barangays Covered',    sub: 'All of Santo Domingo',       color: '#60A5FA' },
  { icon: Users,     value: 500, suffix: '+', label: 'Registered Citizens',  sub: 'Active system users',        color: '#34D399' },
  { icon: Shield,    value: 4,   suffix: '',  label: 'Rescue Teams',         sub: 'Always on standby',          color: '#F472B6' },
  { icon: Building,  value: 3,   suffix: '',  label: 'Evacuation Centers',   sub: 'Ready for deployment',       color: '#FBBF24' },
];

export function StatsSection() {
  return (
    <section id="stats" className="py-24 relative overflow-hidden"
      style={{ background: 'linear-gradient(135deg, #0D1117 0%, #0D1B3E 60%, #0D1117 100%)' }}>

      {/* Glow */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full opacity-10"
          style={{ background: 'radial-gradient(circle, #2563EB 0%, transparent 70%)' }} />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          className="text-center mb-16">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-semibold mb-4 border"
            style={{ backgroundColor: 'rgba(37,99,235,0.15)', borderColor: 'rgba(37,99,235,0.3)', color: '#93C5FD' }}>
            📊 By the Numbers
          </span>
          <h2 className="text-3xl sm:text-4xl font-black text-white mb-4">
            Protecting Santo Domingo, 24/7
          </h2>
          <p className="max-w-xl mx-auto" style={{ color: '#64748B' }}>
            Our system actively monitors and protects every corner of the municipality.
          </p>
        </motion.div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
          {stats.map((s, idx) => (
            <motion.div key={s.label}
              initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }} transition={{ duration: 0.5, delay: idx * 0.1 }}
              className="relative p-6 rounded-2xl border text-center overflow-hidden group"
              style={{ backgroundColor: 'rgba(255,255,255,0.04)', borderColor: 'rgba(255,255,255,0.08)' }}>

              {/* Glow on hover */}
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity rounded-2xl"
                style={{ background: `radial-gradient(circle at 50% 0%, ${s.color}15 0%, transparent 70%)` }} />

              <div className="relative z-10">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-4"
                  style={{ backgroundColor: `${s.color}20` }}>
                  <s.icon size={22} style={{ color: s.color }} />
                </div>
                <div className="text-4xl sm:text-5xl font-black mb-1" style={{ color: s.color }}>
                  <CountUp target={s.value} />{s.suffix}
                </div>
                <div className="font-bold text-white text-sm mb-1">{s.label}</div>
                <div className="text-xs" style={{ color: '#475569' }}>{s.sub}</div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

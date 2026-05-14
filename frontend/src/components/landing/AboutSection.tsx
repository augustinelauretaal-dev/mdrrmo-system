'use client';

import { motion } from 'framer-motion';
import { Shield, Target, Eye, CheckCircle2, Award, Users, BookOpen, ArrowRight } from 'lucide-react';

const mandates = [
  'Disaster preparedness and prevention',
  'Emergency response and rescue operations',
  'Evacuation center management',
  'Community early warning systems',
  'Post-disaster rehabilitation',
  'Capacity building and training',
];

const values = [
  { icon: Shield,   title: 'Integrity',   desc: 'Upholding the highest standards of public service and accountability.' },
  { icon: Users,    title: 'Community',   desc: 'Putting the safety and welfare of every citizen first.' },
  { icon: Award,    title: 'Excellence',  desc: 'Continuously improving our response capabilities and systems.' },
  { icon: BookOpen, title: 'Preparedness', desc: 'Equipping communities with knowledge and tools before disaster strikes.' },
];

export function AboutSection() {
  return (
    <section id="about" className="py-28 relative overflow-hidden" style={{ backgroundColor: '#F8FAFC' }}>

      {/* Background decorations */}
      <div className="absolute top-0 left-0 right-0 h-px"
        style={{ background: 'linear-gradient(90deg, transparent, #E2E8F0, transparent)' }} />
      <div className="absolute -bottom-20 -right-20 w-80 h-80 rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(37,99,235,0.05) 0%, transparent 70%)' }} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Section label */}
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          className="mb-14">
          <div className="flex items-center gap-3 mb-4">
            <div className="h-px w-8" style={{ backgroundColor: '#2563EB' }} />
            <span className="text-xs font-bold tracking-[0.2em] uppercase" style={{ color: '#2563EB' }}>
              About the Office
            </span>
          </div>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black leading-tight" style={{ color: '#0F172A' }}>
              Who We <span style={{ color: '#2563EB' }}>Are</span>
            </h2>
            <p className="text-sm max-w-md" style={{ color: '#64748B' }}>
              The frontline government agency dedicated to protecting the lives and properties
              of every citizen in Santo Domingo, Nueva Ecija.
            </p>
          </div>
        </motion.div>

        {/* Main 2-col */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 mb-14">

          {/* Left — About text */}
          <motion.div initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }} transition={{ duration: 0.6 }}>

            <div className="flex items-center gap-4 mb-6">
              <img src="/icons/Logo.png" alt="MDRRMO Logo" className="w-16 h-16 object-contain flex-shrink-0" />
              <div>
                <p className="font-black text-lg leading-tight" style={{ color: '#0F172A' }}>MDRRMO</p>
                <p className="text-sm font-medium" style={{ color: '#64748B' }}>Municipal Disaster Risk Reduction</p>
                <p className="text-sm font-medium" style={{ color: '#64748B' }}>& Management Office</p>
              </div>
            </div>

            <p className="text-base leading-relaxed mb-4" style={{ color: '#475569' }}>
              Established under Republic Act 10121, the MDRRMO of Santo Domingo, Nueva Ecija serves as
              the primary government body responsible for disaster risk reduction and management across
              all 24 barangays of the municipality.
            </p>
            <p className="text-base leading-relaxed mb-8" style={{ color: '#475569' }}>
              Through the MDRRMO Digital Platform, we leverage modern technology to ensure faster
              emergency response, real-time coordination, and proactive community protection.
            </p>

            {/* Mission & Vision */}
            <div className="space-y-3">
              {[
                {
                  icon: Target,
                  title: 'Mission',
                  text: 'To protect the lives and properties of citizens through proactive disaster risk reduction, efficient emergency response, and community resilience building.',
                  color: '#2563EB',
                  bg: '#EFF6FF',
                  border: '#BFDBFE',
                },
                {
                  icon: Eye,
                  title: 'Vision',
                  text: 'A resilient Santo Domingo community that is well-prepared, responsive, and able to recover swiftly from any disaster or emergency.',
                  color: '#059669',
                  bg: '#ECFDF5',
                  border: '#A7F3D0',
                },
              ].map(({ icon: Icon, title, text, color, bg, border }) => (
                <div key={title} className="flex gap-4 p-5 rounded-2xl border"
                  style={{ backgroundColor: bg, borderColor: border }}>
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{ backgroundColor: `${color}20`, border: `1px solid ${color}40` }}>
                    <Icon size={18} style={{ color }} />
                  </div>
                  <div>
                    <p className="font-bold text-sm mb-1" style={{ color: '#0F172A' }}>{title}</p>
                    <p className="text-sm leading-relaxed" style={{ color: '#475569' }}>{text}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Right — Mandate card */}
          <motion.div initial={{ opacity: 0, x: 20 }} whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }} transition={{ duration: 0.6, delay: 0.1 }}>

            <div className="rounded-3xl overflow-hidden h-full"
              style={{ background: 'linear-gradient(160deg, #0A1628 0%, #0F2044 50%, #0A1628 100%)', border: '1px solid rgba(37,99,235,0.2)' }}>

              {/* Card header */}
              <div className="px-7 py-6 border-b" style={{ borderColor: 'rgba(255,255,255,0.07)', background: 'rgba(37,99,235,0.12)' }}>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                    style={{ backgroundColor: 'rgba(37,99,235,0.2)', border: '1px solid rgba(37,99,235,0.3)' }}>
                    <Shield size={18} style={{ color: '#60A5FA' }} />
                  </div>
                  <div>
                    <p className="font-black text-white">Our Mandate</p>
                    <p className="text-xs" style={{ color: '#475569' }}>Under Republic Act 10121</p>
                  </div>
                </div>
              </div>

              <div className="px-7 py-6">
                <div className="space-y-3 mb-8">
                  {mandates.map((item, i) => (
                    <motion.div key={item}
                      initial={{ opacity: 0, x: 10 }} whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }} transition={{ delay: 0.1 + i * 0.07 }}
                      className="flex items-start gap-3 p-3 rounded-xl transition-colors"
                      style={{ backgroundColor: 'rgba(255,255,255,0.03)' }}>
                      <CheckCircle2 size={15} className="flex-shrink-0 mt-0.5" style={{ color: '#34D399' }} />
                      <span className="text-sm" style={{ color: '#94A3B8' }}>{item}</span>
                    </motion.div>
                  ))}
                </div>

                <div className="pt-5 border-t" style={{ borderColor: 'rgba(255,255,255,0.07)' }}>
                  <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: '#3B82F6' }}>
                    Legal Basis
                  </p>
                  <p className="text-sm font-semibold text-white mb-1">Republic Act No. 10121</p>
                  <p className="text-xs leading-relaxed" style={{ color: '#475569' }}>
                    Philippine Disaster Risk Reduction and Management Act of 2010 — the legal framework
                    governing all DRRM operations nationwide.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Core values */}
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.2 }}>
          <div className="flex items-center gap-3 mb-6">
            <div className="h-px w-6" style={{ backgroundColor: '#2563EB' }} />
            <p className="text-xs font-bold tracking-[0.2em] uppercase" style={{ color: '#2563EB' }}>Core Values</p>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {values.map((v, i) => (
              <motion.div key={v.title}
                initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }} transition={{ delay: i * 0.08 }}
                className="group p-5 rounded-2xl border transition-all hover:-translate-y-1"
                style={{ backgroundColor: '#FFFFFF', borderColor: '#E2E8F0', boxShadow: '0 1px 4px rgba(0,0,0,0.04)' }}
                onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.borderColor = '#BFDBFE'; (e.currentTarget as HTMLElement).style.boxShadow = '0 8px 24px rgba(37,99,235,0.08)'; }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.borderColor = '#E2E8F0'; (e.currentTarget as HTMLElement).style.boxShadow = '0 1px 4px rgba(0,0,0,0.04)'; }}
              >
                <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-4 transition-transform group-hover:scale-110"
                  style={{ backgroundColor: '#EFF6FF', border: '1px solid #BFDBFE' }}>
                  <v.icon size={18} style={{ color: '#2563EB' }} />
                </div>
                <p className="font-bold text-sm mb-1.5" style={{ color: '#0F172A' }}>{v.title}</p>
                <p className="text-xs leading-relaxed" style={{ color: '#64748B' }}>{v.desc}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>

      </div>
    </section>
  );
}

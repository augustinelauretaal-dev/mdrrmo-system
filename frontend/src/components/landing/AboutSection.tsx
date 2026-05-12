'use client';

import { motion } from 'framer-motion';
import { Shield, Target, Eye, CheckCircle2 } from 'lucide-react';

const mandates = [
  'Disaster preparedness and prevention',
  'Emergency response and rescue operations',
  'Evacuation center management',
  'Community early warning systems',
  'Post-disaster rehabilitation',
  'Capacity building and training',
];

export function AboutSection() {
  return (
    <section id="about" className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">

          {/* Left */}
          <motion.div initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }} transition={{ duration: 0.6 }}>

            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-semibold mb-6"
              style={{ backgroundColor: '#EFF6FF', color: '#2563EB' }}>
              <Shield size={14} /> About MDRRMO
            </span>

            <h2 className="text-3xl sm:text-4xl font-black mb-5 leading-tight" style={{ color: '#0D1117' }}>
              Municipal Disaster Risk Reduction and Management Office
            </h2>

            <p className="text-base leading-relaxed mb-4" style={{ color: '#6B7280' }}>
              The MDRRMO of Santo Domingo, Nueva Ecija is the frontline agency responsible for
              disaster preparedness, response, and recovery operations in the municipality.
            </p>
            <p className="text-base leading-relaxed mb-8" style={{ color: '#6B7280' }}>
              Our mission is to protect the lives and properties of citizens through proactive
              disaster risk reduction, efficient emergency response, and community resilience building.
            </p>

            <div className="space-y-3">
              {[
                { icon: Target, title: 'Mission', text: 'Protect lives through proactive disaster risk reduction and efficient emergency response.' },
                { icon: Eye,    title: 'Vision',  text: 'A resilient Santo Domingo community prepared for any disaster.' },
              ].map(({ icon: Icon, title, text }) => (
                <div key={title} className="flex gap-4 p-4 rounded-2xl border"
                  style={{ backgroundColor: '#F9FAFB', borderColor: '#E5E7EB' }}>
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{ backgroundColor: '#EFF6FF' }}>
                    <Icon size={18} style={{ color: '#2563EB' }} />
                  </div>
                  <div>
                    <p className="font-bold text-sm" style={{ color: '#111827' }}>{title}</p>
                    <p className="text-sm mt-0.5" style={{ color: '#6B7280' }}>{text}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Right */}
          <motion.div initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }} transition={{ duration: 0.6 }}>

            <div className="relative rounded-3xl overflow-hidden p-8 text-white"
              style={{ background: 'linear-gradient(135deg, #0D1B3E 0%, #1E3A8A 100%)' }}>

              {/* Subtle dot pattern */}
              <div className="absolute inset-0 opacity-10"
                style={{
                  backgroundImage: 'radial-gradient(circle, #ffffff 1px, transparent 1px)',
                  backgroundSize: '24px 24px',
                }} />

              <div className="relative z-10">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                    style={{ backgroundColor: 'rgba(255,255,255,0.15)' }}>
                    <Shield size={20} className="text-white" />
                  </div>
                  <h3 className="text-xl font-black">Our Mandate</h3>
                </div>

                <div className="space-y-3 mb-8">
                  {mandates.map((item) => (
                    <div key={item} className="flex items-center gap-3">
                      <CheckCircle2 size={16} style={{ color: '#60A5FA', flexShrink: 0 }} />
                      <span className="text-sm" style={{ color: '#BFDBFE' }}>{item}</span>
                    </div>
                  ))}
                </div>

                <div className="pt-6 border-t" style={{ borderColor: 'rgba(255,255,255,0.15)' }}>
                  <p className="text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: '#93C5FD' }}>
                    Office Location
                  </p>
                  <p className="font-bold text-white">Municipal Hall, Poblacion</p>
                  <p className="text-sm" style={{ color: '#93C5FD' }}>Santo Domingo, Nueva Ecija</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

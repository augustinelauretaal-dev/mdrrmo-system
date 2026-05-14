'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Phone, Flame, Stethoscope, Shield, AlertCircle, Heart, Send, MapPin, Clock, Mail } from 'lucide-react';
import { useHotlinesStore } from '@/store/hotlinesStore';
import toast from 'react-hot-toast';

const iconMap: Record<string, React.ComponentType<{ size?: number; className?: string }>> = {
  primary:  AlertCircle,
  fire:     Flame,
  police:   Shield,
  medical:  Stethoscope,
  national: Phone,
  redcross: Heart,
  other:    Phone,
};

const accentMap: Record<string, { bg: string; text: string; border: string }> = {
  primary:  { bg: '#EFF6FF', text: '#2563EB', border: '#BFDBFE' },
  fire:     { bg: '#FEF2F2', text: '#DC2626', border: '#FECACA' },
  police:   { bg: '#F1F5F9', text: '#475569', border: '#CBD5E1' },
  medical:  { bg: '#ECFDF5', text: '#059669', border: '#A7F3D0' },
  national: { bg: '#F5F3FF', text: '#7C3AED', border: '#DDD6FE' },
  redcross: { bg: '#FFF1F2', text: '#E11D48', border: '#FECDD3' },
  other:    { bg: '#F8FAFC', text: '#64748B', border: '#E2E8F0' },
};

const inputCls = 'w-full px-4 py-3 rounded-xl text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors';
const inputStyle = { backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0' };
const labelCls = 'block text-xs font-semibold mb-1.5';

export function HotlineSection() {
  const { hotlines } = useHotlinesStore();
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) { toast.error('Please fill in all required fields'); return; }
    setSending(true);
    await new Promise((r) => setTimeout(r, 1200));
    toast.success('Message sent! We will get back to you shortly.');
    setForm({ name: '', email: '', subject: '', message: '' });
    setSending(false);
  };

  return (
    <section id="hotlines" className="py-28 relative overflow-hidden" style={{ backgroundColor: '#F8FAFC' }}>

      {/* Decorations */}
      <div className="absolute top-0 left-0 right-0 h-px"
        style={{ background: 'linear-gradient(90deg, transparent, #E2E8F0, transparent)' }} />
      <div className="absolute bottom-0 left-0 right-0 h-px"
        style={{ background: 'linear-gradient(90deg, transparent, #E2E8F0, transparent)' }} />
      <div className="absolute -top-20 -left-20 w-80 h-80 rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(220,38,38,0.04) 0%, transparent 70%)' }} />
      <div className="absolute -bottom-20 -right-20 w-80 h-80 rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(37,99,235,0.04) 0%, transparent 70%)' }} />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          className="mb-14">
          <div className="flex items-center gap-3 mb-4">
            <div className="h-px w-8" style={{ backgroundColor: '#EF4444' }} />
            <span className="text-xs font-bold tracking-[0.2em] uppercase" style={{ color: '#EF4444' }}>
              Emergency & Contact
            </span>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black leading-tight" style={{ color: '#0F172A' }}>
              Reach Us <span style={{ color: '#DC2626' }}>Anytime</span>
            </h2>
            <p className="text-sm max-w-sm" style={{ color: '#64748B' }}>
              In an emergency, every second counts. Save these numbers and reach out to us directly.
            </p>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

          {/* Left — Hotlines */}
          <motion.div initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>

            {/* 911 banner */}
            <a href="tel:911"
              className="flex items-center justify-between p-5 rounded-2xl mb-5 transition-all hover:-translate-y-0.5"
              style={{ background: 'linear-gradient(135deg, #7F1D1D, #DC2626)', boxShadow: '0 8px 24px rgba(220,38,38,0.3)' }}>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
                  style={{ backgroundColor: 'rgba(255,255,255,0.15)' }}>
                  <Phone size={22} className="text-white" />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest mb-0.5 text-red-200">National Emergency Hotline</p>
                  <p className="text-3xl font-black text-white">911</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-xs font-semibold text-red-200">Available 24/7</p>
                <p className="text-xs text-red-300">Free from any network</p>
              </div>
            </a>

            {/* Hotline list */}
            <div className="space-y-2.5">
              {hotlines.filter(h => h.type !== 'national').map((hotline, idx) => {
                const Icon = iconMap[hotline.type] || Phone;
                const accent = accentMap[hotline.type] || accentMap.other;
                return (
                  <motion.a key={hotline.id} href={`tel:${hotline.number.replace(/\D/g, '')}`}
                    initial={{ opacity: 0, x: -10 }} whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }} transition={{ delay: idx * 0.06 }}
                    className="group flex items-center gap-4 p-4 rounded-xl border transition-all hover:-translate-y-0.5"
                    style={{ backgroundColor: '#FFFFFF', borderColor: '#E2E8F0', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}
                    onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.borderColor = accent.border; (e.currentTarget as HTMLElement).style.backgroundColor = accent.bg; }}
                    onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.borderColor = '#E2E8F0'; (e.currentTarget as HTMLElement).style.backgroundColor = '#FFFFFF'; }}
                  >
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 transition-transform group-hover:scale-110"
                      style={{ backgroundColor: accent.bg, border: `1px solid ${accent.border}` }}>
                      <Icon size={18} style={{ color: accent.text }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold truncate" style={{ color: '#0F172A' }}>{hotline.name}</p>
                    </div>
                    <p className="text-base font-black flex-shrink-0" style={{ color: accent.text }}>{hotline.number}</p>
                  </motion.a>
                );
              })}
            </div>

            {/* Office info */}
            <div className="mt-5 p-5 rounded-2xl border space-y-3"
              style={{ backgroundColor: '#FFFFFF', borderColor: '#E2E8F0' }}>
              <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: '#2563EB' }}>Office Information</p>
              {[
                { icon: MapPin, text: 'Municipal Hall, Poblacion, Santo Domingo, Nueva Ecija' },
                { icon: Clock,  text: 'Monday – Friday, 8:00 AM – 5:00 PM' },
                { icon: Mail,   text: 'mdrrmo@santodomingoNE.gov.ph' },
              ].map(({ icon: Icon, text }) => (
                <div key={text} className="flex items-start gap-3">
                  <Icon size={14} className="flex-shrink-0 mt-0.5" style={{ color: '#94A3B8' }} />
                  <p className="text-sm" style={{ color: '#475569' }}>{text}</p>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Right — Contact form */}
          <motion.div initial={{ opacity: 0, x: 20 }} whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }} transition={{ delay: 0.15 }}>
            <div className="rounded-2xl overflow-hidden border" style={{ backgroundColor: '#FFFFFF', borderColor: '#E2E8F0', boxShadow: '0 4px 24px rgba(0,0,0,0.06)' }}>

              {/* Form header */}
              <div className="px-6 py-5 border-b flex items-center gap-3"
                style={{ borderColor: '#F1F5F9', background: 'linear-gradient(135deg, #EFF6FF, #F0F9FF)' }}>
                <div className="w-9 h-9 rounded-xl flex items-center justify-center"
                  style={{ backgroundColor: '#DBEAFE', border: '1px solid #BFDBFE' }}>
                  <Send size={16} style={{ color: '#2563EB' }} />
                </div>
                <div>
                  <p className="font-bold text-sm" style={{ color: '#0F172A' }}>Send us a Message</p>
                  <p className="text-xs" style={{ color: '#64748B' }}>We typically respond within 24 hours</p>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className={labelCls} style={{ color: '#475569' }}>Full Name *</label>
                    <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="Juan dela Cruz" className={inputCls} style={inputStyle} />
                  </div>
                  <div>
                    <label className={labelCls} style={{ color: '#475569' }}>Email Address *</label>
                    <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="email@example.com" className={inputCls} style={inputStyle} />
                  </div>
                </div>

                <div>
                  <label className={labelCls} style={{ color: '#475569' }}>Subject</label>
                  <input value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })}
                    placeholder="How can we help you?" className={inputCls} style={inputStyle} />
                </div>

                <div>
                  <label className={labelCls} style={{ color: '#475569' }}>Message *</label>
                  <textarea value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder="Describe your concern or inquiry..."
                    rows={5} className={`${inputCls} resize-none`} style={inputStyle} />
                </div>

                <button type="submit" disabled={sending}
                  className="w-full py-3.5 rounded-xl font-bold text-sm text-white flex items-center justify-center gap-2 transition-all hover:-translate-y-0.5 disabled:opacity-60"
                  style={{ background: 'linear-gradient(135deg, #1D4ED8, #2563EB)', boxShadow: '0 4px 16px rgba(37,99,235,0.3)' }}>
                  {sending ? (
                    <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Sending...</>
                  ) : (
                    <><Send size={15} /> Send Message</>
                  )}
                </button>

                <p className="text-center text-xs" style={{ color: '#94A3B8' }}>
                  For emergencies, please call{' '}
                  <a href="tel:911" className="font-black" style={{ color: '#DC2626' }}>911</a> immediately.
                </p>
              </form>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

'use client';

import { motion } from 'framer-motion';
import { Phone, Flame, Stethoscope, Shield, AlertCircle, Heart } from 'lucide-react';
import { useHotlinesStore } from '@/store/hotlinesStore';

const iconMap: Record<string, React.ComponentType<{ size?: number; className?: string }>> = {
  primary:  AlertCircle,
  fire:     Flame,
  police:   Shield,
  medical:  Stethoscope,
  national: Phone,
  redcross: Heart,
  other:    Phone,
};

const colorMap: Record<string, string> = {
  primary:  'bg-blue-600',
  fire:     'bg-red-600',
  police:   'bg-slate-700',
  medical:  'bg-green-600',
  national: 'bg-purple-600',
  redcross: 'bg-red-500',
  other:    'bg-slate-500',
};

export function HotlineSection() {
  const { hotlines } = useHotlinesStore();

  return (
    <section id="hotlines" className="py-20 bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-red-100 text-red-700 rounded-full text-sm font-semibold mb-4">
            <Phone size={16} />
            Emergency Hotlines
          </div>
          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 mb-4">
            Emergency Contact Numbers
          </h2>
          <p className="text-slate-600 text-lg max-w-xl mx-auto">
            Save these numbers. In an emergency, every second counts.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {hotlines.map((hotline, idx) => {
            const Icon = iconMap[hotline.type] || Phone;
            const color = colorMap[hotline.type] || 'bg-blue-600';
            return (
              <motion.a
                key={hotline.id}
                href={`tel:${hotline.number.replace(/\D/g, '')}`}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                whileHover={{ scale: 1.02 }}
                className="flex items-center gap-4 p-5 bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all group"
              >
                <div className={`w-12 h-12 ${color} rounded-xl flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform`}>
                  <Icon size={22} className="text-white" />
                </div>
                <div>
                  <p className="font-bold text-slate-900 text-sm">{hotline.name}</p>
                  <p className="text-blue-600 font-black text-lg">{hotline.number}</p>
                </div>
              </motion.a>
            );
          })}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-12 p-6 bg-red-600 rounded-2xl text-white text-center"
        >
          <p className="text-2xl font-black mb-2">🚨 National Emergency Hotline</p>
          <a href="tel:911" className="text-5xl font-black hover:text-red-200 transition-colors">
            911
          </a>
          <p className="mt-2 text-red-200">Available 24/7 — Free of charge from any network</p>
        </motion.div>
      </div>
    </section>
  );
}

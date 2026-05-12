'use client';

import { LucideIcon } from 'lucide-react';
import { motion } from 'framer-motion';
import { useSettingsStore } from '@/store/settingsStore';

interface StatCardProps {
  icon: LucideIcon;
  title: string;
  value: number | string;
  change?: string;
  variant?: 'default' | 'warning' | 'alert' | 'success';
  loading?: boolean;
}

const lightVariants = {
  default: { bg: '#EFF6FF', border: '#BFDBFE', iconBg: '#DBEAFE', iconColor: '#2563EB' },
  warning: { bg: '#FFFBEB', border: '#FDE68A', iconBg: '#FEF3C7', iconColor: '#D97706' },
  alert:   { bg: '#FEF2F2', border: '#FECACA', iconBg: '#FEE2E2', iconColor: '#DC2626' },
  success: { bg: '#ECFDF5', border: '#A7F3D0', iconBg: '#D1FAE5', iconColor: '#059669' },
};

const darkVariants = {
  default: { bg: '#1E3A5F', border: '#1D4ED8', iconBg: '#1D4ED8', iconColor: '#93C5FD' },
  warning: { bg: '#2D2006', border: '#92400E', iconBg: '#78350F', iconColor: '#FCD34D' },
  alert:   { bg: '#2D0A0A', border: '#991B1B', iconBg: '#7F1D1D', iconColor: '#FCA5A5' },
  success: { bg: '#052E16', border: '#065F46', iconBg: '#064E3B', iconColor: '#6EE7B7' },
};

export function StatCard({ icon: Icon, title, value, change, variant = 'default', loading }: StatCardProps) {
  const { darkMode } = useSettingsStore();
  const v = darkMode ? darkVariants[variant] : lightVariants[variant];
  const titleColor = darkMode ? '#94A3B8' : '#64748B';
  const valueColor = darkMode ? '#F1F5F9' : '#0F172A';

  if (loading) {
    return <div className="h-32 rounded-2xl animate-pulse" style={{ backgroundColor: darkMode ? '#1E293B' : '#F1F5F9' }} />;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-6 rounded-2xl border shadow-sm hover:shadow-md transition-shadow"
      style={{ backgroundColor: v.bg, borderColor: v.border }}
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium" style={{ color: titleColor }}>{title}</p>
          <p className="text-3xl font-black mt-1" style={{ color: valueColor }}>
            {typeof value === 'number' ? value.toLocaleString() : value}
          </p>
          {change && <p className="text-sm mt-1 font-medium" style={{ color: v.iconColor }}>{change}</p>}
        </div>
        <div className="p-3 rounded-xl" style={{ backgroundColor: v.iconBg }}>
          <Icon size={24} style={{ color: v.iconColor }} />
        </div>
      </div>
    </motion.div>
  );
}

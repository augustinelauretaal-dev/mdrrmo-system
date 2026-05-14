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
  default: { bg: '#EFF6FF', border: '#BFDBFE', iconBg: '#DBEAFE', iconColor: '#1D4ED8', accent: '#1D4ED8' },
  warning: { bg: '#FFFBEB', border: '#FDE68A', iconBg: '#FEF3C7', iconColor: '#D97706', accent: '#B45309' },
  alert:   { bg: '#FEF2F2', border: '#FECACA', iconBg: '#FEE2E2', iconColor: '#DC2626', accent: '#B91C1C' },
  success: { bg: '#ECFDF5', border: '#A7F3D0', iconBg: '#D1FAE5', iconColor: '#059669', accent: '#047857' },
};

const darkVariants = {
  default: { bg: '#0F2040', border: '#1E2D45', iconBg: '#1a3560', iconColor: '#60A5FA', accent: '#93C5FD' },
  warning: { bg: '#1C1500', border: '#2A1F00', iconBg: '#2d2200', iconColor: '#FBBF24', accent: '#FDE68A' },
  alert:   { bg: '#200A0A', border: '#2A0A0A', iconBg: '#3b1010', iconColor: '#F87171', accent: '#FCA5A5' },
  success: { bg: '#071A10', border: '#0D2E1A', iconBg: '#0a2e18', iconColor: '#34D399', accent: '#6EE7B7' },
};

export function StatCard({ icon: Icon, title, value, change, variant = 'default', loading }: StatCardProps) {
  const { darkMode } = useSettingsStore();
  const v = darkMode ? darkVariants[variant] : lightVariants[variant];
  const titleColor = darkMode ? v.iconColor : v.iconColor;
  const valueColor = darkMode ? '#F1F5F9' : '#0F172A';

  if (loading) {
    return <div className="h-28 rounded-xl animate-pulse" style={{ backgroundColor: darkMode ? '#1A2235' : '#F1F5F9' }} />;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-5 rounded-xl border transition-shadow hover:shadow-md"
      style={{
        backgroundColor: v.bg,
        borderColor: v.border,
        boxShadow: darkMode
          ? '0 1px 4px rgba(0,0,0,0.4), 0 0 0 1px rgba(255,255,255,0.03)'
          : '0 1px 3px rgba(0,0,0,0.06), 0 1px 0 rgba(255,255,255,0.8) inset',
      }}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: titleColor }}>{title}</p>
          <p className="text-2xl font-black mt-1.5 tabular-nums" style={{ color: valueColor }}>
            {typeof value === 'number' ? value.toLocaleString() : value}
          </p>
          {change && (
            <p className="text-xs mt-1.5 font-semibold" style={{ color: v.accent }}>{change}</p>
          )}
        </div>
        <div className="p-2.5 rounded-lg flex-shrink-0" style={{ backgroundColor: v.iconBg }}>
          <Icon size={20} style={{ color: v.iconColor }} />
        </div>
      </div>
    </motion.div>
  );
}

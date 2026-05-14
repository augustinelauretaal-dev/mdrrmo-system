'use client';

import { LucideIcon } from 'lucide-react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { useSettingsStore } from '@/store/settingsStore';

interface StatCardProps {
  icon: LucideIcon;
  title: string;
  value: number | string;
  change?: string;
  color?: keyof typeof colorMap;
  href?: string;
  /** @deprecated use color instead */
  variant?: 'default' | 'warning' | 'alert' | 'success';
  loading?: boolean;
}

const colorMap = {
  blue:    { light: { bg: '#EFF6FF', border: '#BFDBFE', iconBg: '#DBEAFE', iconColor: '#1D4ED8', accent: '#1D4ED8' }, dark: { bg: '#0F2040', border: '#1E3A5F', iconBg: '#1a3560', iconColor: '#60A5FA', accent: '#93C5FD' } },
  violet:  { light: { bg: '#F5F3FF', border: '#DDD6FE', iconBg: '#EDE9FE', iconColor: '#7C3AED', accent: '#6D28D9' }, dark: { bg: '#1A0F40', border: '#2D1F5E', iconBg: '#251550', iconColor: '#A78BFA', accent: '#C4B5FD' } },
  cyan:    { light: { bg: '#ECFEFF', border: '#A5F3FC', iconBg: '#CFFAFE', iconColor: '#0891B2', accent: '#0E7490' }, dark: { bg: '#042030', border: '#0E3A4A', iconBg: '#0A2E3E', iconColor: '#22D3EE', accent: '#67E8F9' } },
  emerald: { light: { bg: '#ECFDF5', border: '#A7F3D0', iconBg: '#D1FAE5', iconColor: '#059669', accent: '#047857' }, dark: { bg: '#071A10', border: '#0D2E1A', iconBg: '#0a2e18', iconColor: '#34D399', accent: '#6EE7B7' } },
  red:     { light: { bg: '#FEF2F2', border: '#FECACA', iconBg: '#FEE2E2', iconColor: '#DC2626', accent: '#B91C1C' }, dark: { bg: '#200A0A', border: '#3B1010', iconBg: '#3b1010', iconColor: '#F87171', accent: '#FCA5A5' } },
  amber:   { light: { bg: '#FFFBEB', border: '#FDE68A', iconBg: '#FEF3C7', iconColor: '#D97706', accent: '#B45309' }, dark: { bg: '#1C1500', border: '#2A1F00', iconBg: '#2d2200', iconColor: '#FBBF24', accent: '#FDE68A' } },
  green:   { light: { bg: '#F0FDF4', border: '#BBF7D0', iconBg: '#DCFCE7', iconColor: '#16A34A', accent: '#15803D' }, dark: { bg: '#052010', border: '#0A3520', iconBg: '#083018', iconColor: '#4ADE80', accent: '#86EFAC' } },
  sky:     { light: { bg: '#F0F9FF', border: '#BAE6FD', iconBg: '#E0F2FE', iconColor: '#0284C7', accent: '#0369A1' }, dark: { bg: '#041828', border: '#0A2E48', iconBg: '#082438', iconColor: '#38BDF8', accent: '#7DD3FC' } },
};

// Legacy variant → color mapping
const variantToColor: Record<string, keyof typeof colorMap> = {
  default: 'blue',
  warning: 'amber',
  alert:   'red',
  success: 'emerald',
};

export function StatCard({ icon: Icon, title, value, change, color, href, variant = 'default', loading }: StatCardProps) {
  const { darkMode } = useSettingsStore();
  const key = color ?? variantToColor[variant];
  const v = darkMode ? colorMap[key].dark : colorMap[key].light;
  const valueColor = darkMode ? '#F1F5F9' : '#0F172A';

  if (loading) {
    return <div className="h-28 rounded-xl animate-pulse" style={{ backgroundColor: darkMode ? '#1A2235' : '#F1F5F9' }} />;
  }

  const content = (
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0 flex-1">
        <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: v.iconColor }}>{title}</p>
        <p className="text-2xl font-black mt-1.5 tabular-nums" style={{ color: valueColor }}>
          {typeof value === 'number' ? value.toLocaleString() : value}
        </p>
        {change && (
          <p className="text-xs mt-1.5 font-semibold" style={{ color: v.accent }}>{change}</p>
        )}
        {href && (
          <span className="inline-flex items-center gap-1 text-xs font-semibold mt-2" style={{ color: v.iconColor }}>
            View all <ArrowRight size={11} />
          </span>
        )}
      </div>
      <div className="p-2.5 rounded-lg flex-shrink-0" style={{ backgroundColor: v.iconBg }}>
        <Icon size={20} style={{ color: v.iconColor }} />
      </div>
    </div>
  );

  const cardStyle = {
    backgroundColor: v.bg,
    borderColor: v.border,
    boxShadow: darkMode
      ? '0 1px 4px rgba(0,0,0,0.4), 0 0 0 1px rgba(255,255,255,0.03)'
      : '0 1px 3px rgba(0,0,0,0.06), 0 1px 0 rgba(255,255,255,0.8) inset',
  };

  if (href) {
    return (
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
        <Link href={href}
          className="block p-5 rounded-xl border transition-all hover:shadow-md hover:-translate-y-0.5"
          style={cardStyle}>
          {content}
        </Link>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-5 rounded-xl border transition-shadow hover:shadow-md"
      style={cardStyle}
    >
      {content}
    </motion.div>
  );
}

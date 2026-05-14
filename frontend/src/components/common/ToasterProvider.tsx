'use client';

import { useEffect, useState } from 'react';
import { toast, useToaster } from 'react-hot-toast';
import { CheckCircle, XCircle, AlertCircle, Info, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSettingsStore } from '@/store/settingsStore';

const ICONS = {
  success: CheckCircle,
  error:   XCircle,
  loading: AlertCircle,
  blank:   Info,
  custom:  Info,
};

const COLORS = {
  success: {
    light: { icon: '#059669', iconBg: '#ECFDF5', iconBorder: '#A7F3D0', bar: '#059669' },
    dark:  { icon: '#34D399', iconBg: '#071A10', iconBorder: '#0D2E1A', bar: '#34D399' },
  },
  error: {
    light: { icon: '#DC2626', iconBg: '#FEF2F2', iconBorder: '#FECACA', bar: '#DC2626' },
    dark:  { icon: '#F87171', iconBg: '#200A0A', iconBorder: '#2A0A0A', bar: '#F87171' },
  },
  loading: {
    light: { icon: '#2563EB', iconBg: '#EFF6FF', iconBorder: '#BFDBFE', bar: '#2563EB' },
    dark:  { icon: '#60A5FA', iconBg: '#0F2040', iconBorder: '#1E2D45', bar: '#60A5FA' },
  },
  blank: {
    light: { icon: '#64748B', iconBg: '#F8FAFC', iconBorder: '#E2E8F0', bar: '#64748B' },
    dark:  { icon: '#94A3B8', iconBg: '#1A2235', iconBorder: '#1E2D45', bar: '#94A3B8' },
  },
  custom: {
    light: { icon: '#2563EB', iconBg: '#EFF6FF', iconBorder: '#BFDBFE', bar: '#2563EB' },
    dark:  { icon: '#60A5FA', iconBg: '#0F2040', iconBorder: '#1E2D45', bar: '#60A5FA' },
  },
};

export function ToasterProvider() {
  const { toasts, handlers } = useToaster();
  const { startPause, endPause } = handlers;
  const { darkMode } = useSettingsStore();

  return (
    <div
      className="fixed bottom-4 right-4 z-[9999] flex flex-col gap-2 items-end"
      onMouseEnter={startPause}
      onMouseLeave={endPause}
    >
      <AnimatePresence initial={false}>
        {toasts
          .filter((t) => t.visible)
          .slice(0, 5)
          .map((t) => {
            const type = t.type as keyof typeof COLORS;
            const palette = (COLORS[type] ?? COLORS.blank)[darkMode ? 'dark' : 'light'];
            const Icon = ICONS[type] ?? Info;

            const bg     = darkMode ? '#111827' : '#FFFFFF';
            const border = darkMode ? '#1E2D45' : '#E2E8F0';
            const textMain = darkMode ? '#F1F5F9' : '#0F172A';
            const textSub  = darkMode ? '#64748B'  : '#94A3B8';
            const closeBg  = darkMode ? '#1A2235'  : '#F1F5F9';
            const closeColor = darkMode ? '#64748B' : '#94A3B8';

            // Parse message — support "Title|Description" split
            const raw = typeof t.message === 'string' ? t.message : '';
            const [title, description] = raw.includes('|') ? raw.split('|') : [raw, undefined];

            return (
              <motion.div
                key={t.id}
                initial={{ opacity: 0, y: 16, scale: 0.95 }}
                animate={{ opacity: 1, y: 0,  scale: 1    }}
                exit={{    opacity: 0, y: 8,   scale: 0.95 }}
                transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                className="relative overflow-hidden flex items-start gap-3 px-4 py-3.5 rounded-2xl border min-w-[280px] max-w-[360px]"
                style={{
                  backgroundColor: bg,
                  borderColor: border,
                  boxShadow: darkMode
                    ? '0 8px 32px rgba(0,0,0,0.5), 0 2px 8px rgba(0,0,0,0.3), 0 0 0 1px rgba(255,255,255,0.04)'
                    : '0 8px 32px rgba(0,0,0,0.08), 0 2px 8px rgba(0,0,0,0.04)',
                }}
              >
                {/* Left accent bar */}
                <div className="absolute left-0 top-0 bottom-0 w-1 rounded-l-2xl"
                  style={{ backgroundColor: palette.bar }} />

                {/* Icon */}
                <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 border"
                  style={{ backgroundColor: palette.iconBg, borderColor: palette.iconBorder }}>
                  {t.type === 'loading' ? (
                    <span className="w-4 h-4 border-2 rounded-full animate-spin"
                      style={{ borderColor: `${palette.icon}33`, borderTopColor: palette.icon }} />
                  ) : (
                    <Icon size={16} style={{ color: palette.icon }} strokeWidth={2.5} />
                  )}
                </div>

                {/* Text */}
                <div className="flex-1 min-w-0 pt-0.5">
                  <p className="text-sm font-semibold leading-snug" style={{ color: textMain }}>
                    {title}
                  </p>
                  {description && (
                    <p className="text-xs mt-0.5 leading-relaxed" style={{ color: textSub }}>
                      {description}
                    </p>
                  )}
                </div>

                {/* Dismiss */}
                <button
                  onClick={() => toast.dismiss(t.id)}
                  className="w-6 h-6 flex items-center justify-center rounded-lg flex-shrink-0 mt-0.5 transition-colors"
                  style={{ backgroundColor: closeBg, color: closeColor }}
                >
                  <X size={11} />
                </button>
              </motion.div>
            );
          })}
      </AnimatePresence>
    </div>
  );
}

'use client';

import { useEffect } from 'react';
import { useSettingsStore } from '@/store/settingsStore';

export function AppearanceProvider({ children }: { children: React.ReactNode }) {
  const { theme, setDarkMode, compactMode, fontSize } = useSettingsStore();

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-compact', compactMode ? 'true' : 'false');
    root.setAttribute('data-font', fontSize);
  }, [compactMode, fontSize]);

  useEffect(() => {
    const apply = (isDark: boolean) => {
      setDarkMode(isDark);
    };

    if (theme === 'system') {
      const mq = window.matchMedia('(prefers-color-scheme: dark)');
      apply(mq.matches);
      const handler = (e: MediaQueryListEvent) => apply(e.matches);
      mq.addEventListener('change', handler);
      return () => mq.removeEventListener('change', handler);
    } else {
      apply(theme === 'dark');
    }
  }, [theme, setDarkMode]);

  return <>{children}</>;
}

'use client';

import { useEffect } from 'react';

export function ForceLight() {
  useEffect(() => {
    const root = document.documentElement;
    const prev = root.getAttribute('data-theme');
    root.setAttribute('data-theme', 'light');
    return () => {
      if (prev) root.setAttribute('data-theme', prev);
    };
  }, []);
  return null;
}

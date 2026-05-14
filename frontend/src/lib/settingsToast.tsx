'use client';

import toast from 'react-hot-toast';

type Variant = 'success' | 'error' | 'info';

export function showSettingsToast(title: string, description?: string, variant: Variant = 'success') {
  const message = description ? `${title}|${description}` : title;
  if (variant === 'error') {
    toast.error(message, { duration: 3500 });
  } else {
    toast.success(message, { duration: 3000 });
  }
}

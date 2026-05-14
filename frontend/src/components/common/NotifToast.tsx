'use client';

import toast from 'react-hot-toast';
import { UserAlert } from '@/types/common.types';

export function showNotifToast(alert: UserAlert) {
  const message = alert.message
    ? `${alert.title}|${alert.message}`
    : alert.title;

  const isError = alert.alert_type === 'rescue_cancelled';

  if (isError) {
    toast.error(message, { id: `alert-${alert.id}`, duration: 8000 });
  } else {
    toast.success(message, { id: `alert-${alert.id}`, duration: 8000 });
  }
}

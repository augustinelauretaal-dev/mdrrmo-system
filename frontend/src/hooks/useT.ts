'use client';

import { useSettingsStore } from '@/store/settingsStore';
import { translations, TranslationKey } from '@/lib/translations';

export function useT() {
  const { language } = useSettingsStore();
  return (key: TranslationKey): string => translations[language][key] ?? translations.en[key];
}

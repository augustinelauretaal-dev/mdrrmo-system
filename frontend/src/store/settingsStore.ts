import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface SettingsState {
  theme: 'system' | 'light' | 'dark';
  darkMode: boolean; // resolved value used by components
  compactMode: boolean;
  fontSize: 'small' | 'normal' | 'large';
  language: 'en' | 'fil';
  soundAlerts: boolean;
  autoRefresh: boolean;
  refreshInterval: number;
  militaryTime: boolean;
  setTheme: (v: 'system' | 'light' | 'dark') => void;
  setDarkMode: (v: boolean) => void;
  setCompactMode: (v: boolean) => void;
  setFontSize: (v: SettingsState['fontSize']) => void;
  setLanguage: (v: SettingsState['language']) => void;
  setSoundAlerts: (v: boolean) => void;
  setAutoRefresh: (v: boolean) => void;
  setRefreshInterval: (v: number) => void;
  setMilitaryTime: (v: boolean) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      theme: 'system',
      darkMode: false,
      compactMode: false,
      fontSize: 'normal',
      language: 'en',
      soundAlerts: true,
      autoRefresh: true,
      refreshInterval: 30,
      militaryTime: false,
      setTheme: (theme) => set({ theme }),
      setDarkMode: (darkMode) => set({ darkMode }),
      setCompactMode: (compactMode) => set({ compactMode }),
      setFontSize: (fontSize) => set({ fontSize }),
      setLanguage: (language) => set({ language }),
      setSoundAlerts: (soundAlerts) => set({ soundAlerts }),
      setAutoRefresh: (autoRefresh) => set({ autoRefresh }),
      setRefreshInterval: (refreshInterval) => set({ refreshInterval }),
      setMilitaryTime: (militaryTime) => set({ militaryTime }),
    }),
    { name: 'mdrrmo-settings' }
  )
);

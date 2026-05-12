import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { HOTLINES } from '@/lib/constants';

export interface Hotline {
  id: string;
  name: string;
  number: string;
  type: 'primary' | 'fire' | 'police' | 'medical' | 'national' | 'redcross' | 'other';
}

interface HotlinesState {
  hotlines: Hotline[];
  addHotline: (h: Omit<Hotline, 'id'>) => void;
  updateHotline: (id: string, h: Omit<Hotline, 'id'>) => void;
  deleteHotline: (id: string) => void;
}

// Seed from constants
const defaultHotlines: Hotline[] = HOTLINES.map((h, i) => ({
  id: `default-${i}`,
  name: h.name,
  number: h.number,
  type: h.type as Hotline['type'],
}));

export const useHotlinesStore = create<HotlinesState>()(
  persist(
    (set) => ({
      hotlines: defaultHotlines,
      addHotline: (h) =>
        set((state) => ({
          hotlines: [...state.hotlines, { ...h, id: `hotline-${Date.now()}` }],
        })),
      updateHotline: (id, h) =>
        set((state) => ({
          hotlines: state.hotlines.map((item) => (item.id === id ? { ...item, ...h } : item)),
        })),
      deleteHotline: (id) =>
        set((state) => ({
          hotlines: state.hotlines.filter((item) => item.id !== id),
        })),
    }),
    { name: 'mdrrmo-hotlines' }
  )
);

import { create } from 'zustand';
import { Announcement } from '@/types/common.types';

interface AnnouncementState {
  announcements: Announcement[];
  isLoading: boolean;
  setAnnouncements: (announcements: Announcement[]) => void;
  addAnnouncement: (announcement: Announcement) => void;
  setLoading: (loading: boolean) => void;
}

export const useAnnouncementStore = create<AnnouncementState>((set) => ({
  announcements: [],
  isLoading: false,
  setAnnouncements: (announcements) => set({ announcements }),
  addAnnouncement: (announcement) =>
    set((state) => ({ announcements: [announcement, ...state.announcements] })),
  setLoading: (isLoading) => set({ isLoading }),
}));

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { RescueRequest } from '@/types/rescue.types';

export interface AdminNotification {
  id: string;
  type: 'rescue_request' | 'rescue_assigned' | 'announcement';
  title: string;
  message: string;
  data?: RescueRequest;
  is_read: boolean;
  created_at: string;
}

interface NotificationState {
  notifications: AdminNotification[];
  unreadCount: number;
  addNotification: (notif: AdminNotification) => void;
  markRead: (id: string) => void;
  markAllRead: () => void;
  setNotifications: (notifs: AdminNotification[]) => void;
  clearAll: () => void;
}

export const useNotificationStore = create<NotificationState>()(
  persist(
    (set) => ({
      notifications: [],
      unreadCount: 0,

      addNotification: (notif) =>
        set((state) => {
          // Prevent duplicates
          if (state.notifications.some((n) => n.id === notif.id)) return state;
          return {
            notifications: [notif, ...state.notifications].slice(0, 200),
            unreadCount: state.unreadCount + 1,
          };
        }),

      markRead: (id) =>
        set((state) => ({
          notifications: state.notifications.map((n) =>
            n.id === id ? { ...n, is_read: true } : n
          ),
          unreadCount: Math.max(0, state.unreadCount - 1),
        })),

      markAllRead: () =>
        set((state) => ({
          notifications: state.notifications.map((n) => ({ ...n, is_read: true })),
          unreadCount: 0,
        })),

      setNotifications: (notifications) =>
        set({
          notifications,
          unreadCount: notifications.filter((n) => !n.is_read).length,
        }),

      clearAll: () => set({ notifications: [], unreadCount: 0 }),
    }),
    {
      name: 'mdrrmo-admin-notifications',
      // Only persist the notifications array and unreadCount, not the functions
      partialize: (state) => ({
        notifications: state.notifications,
        unreadCount: state.unreadCount,
      }),
    }
  )
);

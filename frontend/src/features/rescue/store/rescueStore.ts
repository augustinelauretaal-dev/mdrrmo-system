import { create } from 'zustand';
import { RescueRequest } from '@/types/rescue.types';

interface RescueState {
  requests: RescueRequest[];
  activeRequest: RescueRequest | null;
  isLoading: boolean;
  setRequests: (requests: RescueRequest[]) => void;
  setActiveRequest: (request: RescueRequest | null) => void;
  setLoading: (loading: boolean) => void;
  addRequest: (request: RescueRequest) => void;
  updateRequest: (id: number, updates: Partial<RescueRequest>) => void;
}

export const useRescueStore = create<RescueState>((set) => ({
  requests: [],
  activeRequest: null,
  isLoading: false,
  setRequests: (requests) => set({ requests }),
  setActiveRequest: (activeRequest) => set({ activeRequest }),
  setLoading: (isLoading) => set({ isLoading }),
  addRequest: (request) =>
    set((state) => ({ requests: [request, ...state.requests] })),
  updateRequest: (id, updates) =>
    set((state) => ({
      requests: state.requests.map((r) => (r.id === id ? { ...r, ...updates } : r)),
    })),
}));

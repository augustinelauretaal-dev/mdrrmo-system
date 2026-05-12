import { create } from 'zustand';
import { RescueRequest, RescueTeam } from '@/types/rescue.types';
import { EvacuationCenter } from '@/types/evacuation.types';

interface CitizenLocation {
  id: number;
  full_name: string;
  latitude: number;
  longitude: number;
  barangay: string;
  last_location_update: string;
}

interface TrackingState {
  citizens: CitizenLocation[];
  teams: RescueTeam[];
  rescueRequests: RescueRequest[];
  evacuationCenters: EvacuationCenter[];
  isConnected: boolean;
  latestRequest: RescueRequest | null;
  setCitizens: (citizens: CitizenLocation[]) => void;
  setTeams: (teams: RescueTeam[]) => void;
  setRescueRequests: (requests: RescueRequest[]) => void;
  setEvacuationCenters: (centers: EvacuationCenter[]) => void;
  setConnected: (connected: boolean) => void;
  setLatestRequest: (request: RescueRequest | null) => void;
  updateCitizenLocation: (userId: number, lat: number, lng: number) => void;
  addRescueRequest: (request: RescueRequest) => void;
  updateRescueRequest: (id: number, updates: Partial<RescueRequest>) => void;
}

export const useTrackingStore = create<TrackingState>((set) => ({
  citizens: [],
  teams: [],
  rescueRequests: [],
  evacuationCenters: [],
  isConnected: false,
  latestRequest: null,
  setCitizens: (citizens) => set({ citizens }),
  setTeams: (teams) => set({ teams }),
  setRescueRequests: (rescueRequests) => set({ rescueRequests }),
  setEvacuationCenters: (evacuationCenters) => set({ evacuationCenters }),
  setConnected: (isConnected) => set({ isConnected }),
  setLatestRequest: (latestRequest) => set({ latestRequest }),
  updateCitizenLocation: (userId, lat, lng) =>
    set((state) => ({
      citizens: state.citizens.map((c) =>
        c.id === userId ? { ...c, latitude: lat, longitude: lng } : c
      ),
    })),
  addRescueRequest: (request) =>
    set((state) => ({ rescueRequests: [request, ...state.rescueRequests], latestRequest: request })),
  updateRescueRequest: (id, updates) =>
    set((state) => ({
      rescueRequests: state.rescueRequests.map((r) =>
        r.id === id ? { ...r, ...updates } : r
      ),
    })),
}));

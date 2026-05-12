import { api } from '@/lib/axios-instance';
import { LiveMapData, LocationUpdate } from '@/types/location.types';
import { ApiResponse } from '@/types/api.types';
import { EvacuationCenter } from '@/types/evacuation.types';

export const trackingService = {
  async updateLocation(payload: LocationUpdate): Promise<void> {
    await api.post('/tracking/location', payload);
  },

  async getLiveMapData(): Promise<LiveMapData> {
    const { data } = await api.get<ApiResponse<LiveMapData>>('/map/live');
    return data.data;
  },

  async getEvacuationCenters(): Promise<EvacuationCenter[]> {
    const { data } = await api.get<ApiResponse<EvacuationCenter[]>>('/map/evacuation-centers');
    return data.data;
  },
};

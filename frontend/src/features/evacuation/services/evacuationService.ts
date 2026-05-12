import { api } from '@/lib/axios-instance';
import { EvacuationCenter } from '@/types/evacuation.types';
import { ApiResponse, PaginatedResponse } from '@/types/api.types';

export const evacuationService = {
  async getAll(): Promise<PaginatedResponse<EvacuationCenter>> {
    const { data } = await api.get<PaginatedResponse<EvacuationCenter>>('/admin/evacuation-centers');
    return data;
  },

  async create(payload: Partial<EvacuationCenter>): Promise<EvacuationCenter> {
    const { data } = await api.post<ApiResponse<EvacuationCenter>>('/admin/evacuation-centers', payload);
    return data.data;
  },

  async update(id: number, payload: Partial<EvacuationCenter>): Promise<EvacuationCenter> {
    const { data } = await api.put<ApiResponse<EvacuationCenter>>(`/admin/evacuation-centers/${id}`, payload);
    return data.data;
  },

  async updateOccupancy(id: number, occupancy: number): Promise<EvacuationCenter> {
    const { data } = await api.post<ApiResponse<EvacuationCenter>>(
      `/admin/evacuation-centers/${id}/update-occupancy`,
      { current_occupancy: occupancy }
    );
    return data.data;
  },

  async delete(id: number): Promise<void> {
    await api.delete(`/admin/evacuation-centers/${id}`);
  },
};

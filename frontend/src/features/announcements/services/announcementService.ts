import { api } from '@/lib/axios-instance';
import { Announcement } from '@/types/common.types';
import { ApiResponse, PaginatedResponse } from '@/types/api.types';

export interface CreateAnnouncementPayload {
  title: string;
  message: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  type: 'general' | 'weather_alert' | 'evacuation' | 'emergency' | 'all_clear';
}

export const announcementService = {
  async getAll(params?: { page?: number }): Promise<PaginatedResponse<Announcement>> {
    const { data } = await api.get<PaginatedResponse<Announcement>>('/admin/announcements', { params });
    return data;
  },

  async create(payload: CreateAnnouncementPayload): Promise<Announcement> {
    const { data } = await api.post<ApiResponse<Announcement>>('/admin/announcements', payload);
    return data.data;
  },

  async publish(id: number): Promise<Announcement> {
    const { data } = await api.post<ApiResponse<Announcement>>(`/admin/announcements/${id}/publish`);
    return data.data;
  },

  async broadcast(id: number): Promise<void> {
    await api.post(`/admin/announcements/${id}/broadcast`);
  },

  async delete(id: number): Promise<void> {
    await api.delete(`/admin/announcements/${id}`);
  },
};

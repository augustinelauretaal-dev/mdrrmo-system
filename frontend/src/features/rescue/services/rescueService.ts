import { api } from '@/lib/axios-instance';
import { RescueRequest, CreateRescueRequestPayload } from '@/types/rescue.types';
import { ApiResponse, PaginatedResponse } from '@/types/api.types';

export const rescueService = {
  async createRequest(payload: CreateRescueRequestPayload): Promise<RescueRequest> {
    const { data } = await api.post<ApiResponse<RescueRequest>>('/rescue/request', payload);
    return data.data;
  },

  async getMyRequests(): Promise<RescueRequest[]> {
    const { data } = await api.get<ApiResponse<RescueRequest[]>>('/rescue/my-requests');
    return data.data;
  },

  async getRequest(id: number): Promise<RescueRequest> {
    const { data } = await api.get<ApiResponse<RescueRequest>>(`/rescue/${id}`);
    return data.data;
  },

  // Admin
  async getAllRequests(params?: { status?: string; page?: number }): Promise<PaginatedResponse<RescueRequest>> {
    const { data } = await api.get<PaginatedResponse<RescueRequest>>('/admin/rescue-requests', { params });
    return data;
  },

  async assignTeam(requestId: number, teamId: number): Promise<RescueRequest> {
    const { data } = await api.post<ApiResponse<RescueRequest>>(
      `/admin/rescue-requests/${requestId}/assign`,
      { team_id: teamId }
    );
    return data.data;
  },

  async updateStatus(requestId: number, status: string): Promise<RescueRequest> {
    if (status === 'cancelled') {
      const { data } = await api.post<ApiResponse<RescueRequest>>(`/admin/rescue-requests/${requestId}/cancel`);
      return data.data;
    }
    const { data } = await api.put<ApiResponse<RescueRequest>>(
      `/admin/rescue-requests/${requestId}`,
      { status }
    );
    return data.data;
  },

  async completeRequest(requestId: number): Promise<RescueRequest> {
    const { data } = await api.post<ApiResponse<RescueRequest>>(
      `/admin/rescue-requests/${requestId}/complete`
    );
    return data.data;
  },
};

import { api } from '@/lib/axios-instance';
import { Highlight } from '@/types/highlight.types';

export const highlightService = {
  /** Public — landing page */
  getPublished: async (): Promise<Highlight[]> => {
    const { data } = await api.get('/highlights');
    return data.data || [];
  },

  /** Admin — all records */
  getAll: async (): Promise<Highlight[]> => {
    const { data } = await api.get('/admin/highlights');
    return data.data || [];
  },

  create: async (payload: Partial<Highlight>): Promise<Highlight> => {
    const { data } = await api.post('/admin/highlights', payload);
    return data.data;
  },

  update: async (id: number, payload: Partial<Highlight>): Promise<Highlight> => {
    const { data } = await api.put(`/admin/highlights/${id}`, payload);
    return data.data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/admin/highlights/${id}`);
  },

  toggleActive: async (id: number): Promise<Highlight> => {
    const { data } = await api.patch(`/admin/highlights/${id}/toggle-active`);
    return data.data;
  },
};

import { ApiError, apiClient } from './apiClient.js';
import { isDemoMode } from './dataMode.js';
import { demoServices } from './demoServices.js';

const apiNurseService = {
  async list(status = 'all', signal) {
    const { data } = await apiClient(`/nurses?status=${encodeURIComponent(status)}`, { signal });
    return data;
  },

  async get(id, signal) {
    const { data } = await apiClient(`/nurses/${id}`, { signal });
    return data;
  },

  async create(body) {
    const { data } = await apiClient('/nurses', { method: 'POST', body });
    return data;
  },

  async update(id, body) {
    const { data } = await apiClient(`/nurses/${id}`, { method: 'PUT', body });
    return data;
  },

  async remove(id) {
    const { status, data } = await apiClient(`/nurses/${id}`, { method: 'DELETE' });
    if (status === 204) return 'deleted';
    if (status === 200 && data?.action === 'deactivated') return 'deactivated';
    throw new ApiError('Silme işleminin sonucu doğrulanamadı. Listeyi yenileyip kaydı kontrol edin.', { status });
  },
};

export const nurseService = isDemoMode ? demoServices.nurses : apiNurseService;

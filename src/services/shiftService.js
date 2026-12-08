import { apiClient } from './apiClient.js';
import { isDemoMode } from './dataMode.js';
import { demoServices } from './demoServices.js';

const apiShiftService = {
  async list(signal) {
    return (await apiClient('/shifts', { signal })).data;
  },
  async listTypes(signal) {
    return (await apiClient('/shift-types', { signal })).data;
  },
  async get(id, signal) {
    return (await apiClient(`/shifts/${id}`, { signal })).data;
  },
  async create(body) {
    return (await apiClient('/shifts', { method: 'POST', body })).data;
  },
  async update(id, body) {
    return (await apiClient(`/shifts/${id}`, { method: 'PUT', body })).data;
  },
  async remove(id) {
    await apiClient(`/shifts/${id}`, { method: 'DELETE' });
  },
};

export const shiftService = isDemoMode ? demoServices.shifts : apiShiftService;

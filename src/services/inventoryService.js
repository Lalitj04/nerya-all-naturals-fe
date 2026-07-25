import apiClient from './apiClient';

export const getAllInventoryAdmin = (params = {}) =>
  apiClient.get('/api/inventory/admin/all', { params }).then((r) => r.data);

export const updateInventoryAdmin = (id, payload) =>
  apiClient.put(`/api/inventory/admin/${id}`, payload).then((r) => r.data);

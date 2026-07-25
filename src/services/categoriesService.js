import apiClient from './apiClient';

export const getCategories = () =>
  apiClient.get('/api/categories').then((r) => r.data);

export const getParentCategories = () =>
  apiClient.get('/api/categories/parents').then((r) => r.data);

// Admin
export const createCategory = (payload) =>
  apiClient.post('/api/categories/admin', payload).then((r) => r.data);

export const updateCategory = (id, payload) =>
  apiClient.put(`/api/categories/admin/${id}`, payload).then((r) => r.data);

export const deleteCategory = (id) =>
  apiClient.delete(`/api/categories/admin/${id}`);

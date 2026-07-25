import apiClient from './apiClient';

export const getUsers = (params = {}) =>
  apiClient.get('/api/users', { params }).then((r) => r.data);

export const createUser = (payload) =>
  apiClient.post('/api/users', payload).then((r) => r.data);

export const updateUser = (id, payload) =>
  apiClient.put(`/api/users/${id}`, payload).then((r) => r.data);

export const deleteUser = (id) =>
  apiClient.delete(`/api/users/${id}`);

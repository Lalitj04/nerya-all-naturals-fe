import apiClient from './apiClient';

export const getMe = () => apiClient.get('/api/customers/me').then((r) => r.data);

export const updateMe = (payload) =>
  apiClient.put('/api/customers/me', payload).then((r) => r.data);

// Addresses
export const getAddresses = () =>
  apiClient.get('/api/customers/me/addresses').then((r) => r.data);

export const createAddress = (payload) =>
  apiClient.post('/api/customers/me/addresses', payload).then((r) => r.data);

export const updateAddress = (addressId, payload) =>
  apiClient.put(`/api/customers/me/addresses/${addressId}`, payload).then((r) => r.data);

export const deleteAddress = (addressId) =>
  apiClient.delete(`/api/customers/me/addresses/${addressId}`);

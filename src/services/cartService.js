import apiClient from './apiClient';

export const getCart = () => apiClient.get('/api/cart').then((r) => r.data);

export const addItem = (productId, quantity) =>
  apiClient.post('/api/cart/items', { productId, quantity }).then((r) => r.data);

export const setItemQuantity = (productId, quantity) =>
  apiClient.put(`/api/cart/items/${productId}`, { quantity }).then((r) => r.data);

export const removeItem = (productId) =>
  apiClient.delete(`/api/cart/items/${productId}`).then((r) => r.data);

export const clearCart = () => apiClient.delete('/api/cart').then((r) => r.data);

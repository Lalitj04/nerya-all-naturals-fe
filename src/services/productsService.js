import apiClient from './apiClient';

// GET /api/products — paged listing with q/categoryId/minPrice/maxPrice/inStock/page/size/sort
export const getProducts = (params = {}) =>
  apiClient.get('/api/products', { params }).then((r) => r.data);

export const getProduct = (id) =>
  apiClient.get(`/api/products/${id}`).then((r) => r.data);

// Admin
export const getAllProductsAdmin = (params = {}) =>
  apiClient.get('/api/products/admin/all', { params }).then((r) => r.data);

export const createProduct = (payload) =>
  apiClient.post('/api/products/admin', payload).then((r) => r.data);

export const updateProduct = (id, payload) =>
  apiClient.put(`/api/products/admin/${id}`, payload).then((r) => r.data);

export const deleteProduct = (id) =>
  apiClient.delete(`/api/products/admin/${id}`);

import apiClient from './apiClient';

// POST /api/orders/checkout — optional Idempotency-Key header
export const checkout = (addressId, idempotencyKey) =>
  apiClient
    .post(
      '/api/orders/checkout',
      { addressId },
      idempotencyKey ? { headers: { 'Idempotency-Key': idempotencyKey } } : undefined
    )
    .then((r) => r.data);

export const getMyOrders = (params = {}) =>
  apiClient.get('/api/orders/me', { params }).then((r) => r.data);

export const getMyOrder = (orderNumber) =>
  apiClient.get(`/api/orders/me/${orderNumber}`).then((r) => r.data);

export const cancelOrder = (orderNumber) =>
  apiClient.post(`/api/orders/me/${orderNumber}/cancel`).then((r) => r.data);

// Admin
export const getOrdersAdmin = (params = {}) =>
  apiClient.get('/api/orders/admin', { params }).then((r) => r.data);

export const getOrderAdmin = (orderNumber) =>
  apiClient.get(`/api/orders/admin/${orderNumber}`).then((r) => r.data);

export const updateOrderStatus = (orderNumber, status) =>
  apiClient.put(`/api/orders/admin/${orderNumber}/status`, { status }).then((r) => r.data);

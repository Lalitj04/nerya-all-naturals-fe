import apiClient from './apiClient';

// POST /api/payments/create — provider: "COD" | "RAZORPAY"
export const createPayment = (orderNumber, provider) =>
  apiClient.post('/api/payments/create', { orderNumber, provider }).then((r) => r.data);

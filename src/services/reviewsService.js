import apiClient from './apiClient';

export const getReviews = (productId, params = {}) =>
  apiClient.get(`/api/products/${productId}/reviews`, { params }).then((r) => r.data);

export const createReview = (productId, payload) =>
  apiClient.post(`/api/products/${productId}/reviews/me`, payload).then((r) => r.data);

export const updateReview = (productId, payload) =>
  apiClient.put(`/api/products/${productId}/reviews/me`, payload).then((r) => r.data);

export const deleteReview = (productId) =>
  apiClient.delete(`/api/products/${productId}/reviews/me`);

// Admin moderation
export const deleteReviewAdmin = (reviewId) =>
  apiClient.delete(`/api/reviews/admin/${reviewId}`);

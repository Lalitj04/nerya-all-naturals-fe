import apiClient from './apiClient';

// POST /api/auth/* — authentication endpoints
export const login = (usernameOrEmail, password) =>
  apiClient.post('/api/auth/login', { usernameOrEmail, password }).then((r) => r.data);

export const register = (payload) =>
  apiClient.post('/api/auth/register', payload).then((r) => r.data);

export const refresh = (refreshToken) =>
  apiClient.post('/api/auth/refresh', { refreshToken }).then((r) => r.data);

export const logout = (refreshToken) =>
  apiClient.post('/api/auth/logout', { refreshToken });

export const validate = () => apiClient.get('/api/auth/validate').then((r) => r.data);

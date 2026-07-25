/**
 * Token storage strategy (T3)
 * ---------------------------
 * The backend issues a short-lived JWT access `token` and a long-lived
 * `refreshToken` (see API_REFERENCE.md "Quick auth flow"). We persist BOTH in
 * `localStorage` so the session survives full page reloads and new tabs
 * (the previous ad-hoc `sessionStorage` user object did not carry tokens at all).
 *
 * - `localStorage` (not `sessionStorage`): keeps the user logged in across tabs
 *   and browser restarts, matching typical e-commerce UX.
 * - Only tokens live here; the full `AuthResponse` (username, email, roles,
 *   customerId) is owned by `UserContext` (Phase 2, T8).
 * - This module is the single source of truth for reading/writing tokens so the
 *   axios interceptors (apiClient.js) and UserContext stay in sync.
 */

const TOKEN_KEY = 'nerya_token';
const REFRESH_TOKEN_KEY = 'nerya_refresh_token';

export const getToken = () => localStorage.getItem(TOKEN_KEY);

export const getRefreshToken = () => localStorage.getItem(REFRESH_TOKEN_KEY);

export const setTokens = ({ token, refreshToken }) => {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  if (refreshToken) localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
};

export const clearTokens = () => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
};

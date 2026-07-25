import axios from 'axios';
import { getToken, getRefreshToken, setTokens, clearTokens } from './tokenStorage';

/**
 * Configured axios instance (T4).
 * - Base URL from `import.meta.env.VITE_API_BASE_URL`.
 * - Attaches `Authorization: Bearer <token>` when a token is stored.
 * - Normalizes the backend's standard error shape (code/message/timestamp/
 *   path/fieldErrors) into `error.apiError` for consistent consumption.
 * - Automatic 401 -> POST /api/auth/refresh -> retry flow (T5).
 */

const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

const apiClient = axios.create({
  baseURL,
  headers: { 'Content-Type': 'application/json' },
});

apiClient.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

/**
 * Normalize any axios error into a predictable `{ code, message, status,
 * fieldErrors, path }` object attached as `error.apiError`. Handles the
 * non-standard cases too: plain-text 401 login body and the raw 429 rate-limit
 * JSON body.
 */
const normalizeError = (error) => {
  const status = error.response?.status;
  const data = error.response?.data;

  let apiError = {
    status,
    code: 'UNKNOWN_ERROR',
    message: error.message || 'Something went wrong',
    fieldErrors: null,
    path: error.config?.url,
  };

  if (data && typeof data === 'object') {
    apiError = {
      status,
      code: data.code || apiError.code,
      message: data.message || apiError.message,
      fieldErrors: data.fieldErrors || null,
      path: data.path || apiError.path,
    };
  } else if (typeof data === 'string' && data.trim()) {
    // e.g. login 401 plain-text: "Invalid username/email or password"
    apiError.message = data;
    if (status === 401) apiError.code = 'UNAUTHORIZED';
  } else if (!error.response) {
    apiError.code = 'NETWORK_ERROR';
    apiError.message = 'Unable to reach the server. Check your connection.';
  }

  error.apiError = apiError;
  return error;
};

// --- 401 -> refresh -> retry (T5) ---
// Endpoints where a 401 must NOT trigger a refresh attempt (would loop/fail).
const AUTH_ENDPOINTS = ['/api/auth/login', '/api/auth/refresh', '/api/auth/register'];

let isRefreshing = false;
let refreshQueue = [];

const processQueue = (error, token = null) => {
  refreshQueue.forEach(({ resolve, reject }) => {
    if (error) reject(error);
    else resolve(token);
  });
  refreshQueue = [];
};

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const status = error.response?.status;
    const isAuthCall = AUTH_ENDPOINTS.some((url) => originalRequest?.url?.includes(url));

    if (status === 401 && originalRequest && !originalRequest._retry && !isAuthCall) {
      const refreshToken = getRefreshToken();
      if (!refreshToken) {
        clearTokens();
        return Promise.reject(normalizeError(error));
      }

      if (isRefreshing) {
        // Queue requests that arrive while a refresh is already in flight.
        return new Promise((resolve, reject) => {
          refreshQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            return apiClient(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        // Use a bare axios call to avoid recursive interceptors.
        const { data } = await axios.post(`${baseURL}/api/auth/refresh`, { refreshToken });
        setTokens({ token: data.token, refreshToken: data.refreshToken });
        processQueue(null, data.token);
        originalRequest.headers.Authorization = `Bearer ${data.token}`;
        return apiClient(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        clearTokens();
        // Signal the app to send the user back to login.
        window.dispatchEvent(new CustomEvent('auth:logout'));
        return Promise.reject(normalizeError(refreshError));
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(normalizeError(error));
  }
);

export default apiClient;

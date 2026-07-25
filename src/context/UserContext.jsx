import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import PropTypes from 'prop-types';
import * as authService from '../services/authService';
import { getToken, getRefreshToken, setTokens, clearTokens } from '../services/tokenStorage';

const UserContext = createContext();

export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUser must be used within UserProvider');
  }
  return context;
};

const AUTH_KEY = 'nerya_auth';

// AuthResponse shape from the backend: token, refreshToken, username, email, roles, customerId
const loadAuth = () => {
  const saved = localStorage.getItem(AUTH_KEY);
  if (!saved) return null;
  try {
    return JSON.parse(saved);
  } catch {
    localStorage.removeItem(AUTH_KEY);
    return null;
  }
};

export const UserProvider = ({ children }) => {
  const [auth, setAuth] = useState(loadAuth);
  const [loading, setLoading] = useState(true);

  const persistAuth = (authData) => {
    setAuth(authData);
    if (authData) {
      localStorage.setItem(AUTH_KEY, JSON.stringify(authData));
    } else {
      localStorage.removeItem(AUTH_KEY);
    }
  };

  const login = (authResponse) => {
    setTokens({ token: authResponse.token, refreshToken: authResponse.refreshToken });
    persistAuth(authResponse);
  };

  const logout = useCallback(async () => {
    const refreshToken = getRefreshToken();
    if (refreshToken) {
      try {
        await authService.logout(refreshToken);
      } catch {
        // best-effort; clear local state regardless
      }
    }
    clearTokens();
    persistAuth(null);
  }, []);

  const updateUser = (userData) => {
    setAuth((prev) => {
      const next = prev ? { ...prev, ...userData } : userData;
      localStorage.setItem(AUTH_KEY, JSON.stringify(next));
      return next;
    });
  };

  // Validate any existing token on app load; force logout if invalid.
  useEffect(() => {
    const token = getToken();
    if (!token || !auth) {
      setLoading(false);
      return;
    }
    authService
      .validate()
      .catch(() => {
        clearTokens();
        persistAuth(null);
      })
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // React to forced logout dispatched by the apiClient refresh-failure path.
  useEffect(() => {
    const handleForcedLogout = () => {
      clearTokens();
      persistAuth(null);
    };
    window.addEventListener('auth:logout', handleForcedLogout);
    return () => window.removeEventListener('auth:logout', handleForcedLogout);
  }, []);

  const roles = auth?.roles || [];

  const value = {
    user: auth,
    loading,
    login,
    logout,
    updateUser,
    isAuthenticated: !!auth,
    isAdmin: roles.includes('ROLE_ADMIN'),
    roles,
  };

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
};

UserProvider.propTypes = {
  children: PropTypes.node.isRequired,
};

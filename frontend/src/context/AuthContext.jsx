import { createContext, useContext, useEffect, useState } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);
  const [hasAdmin, setHasAdmin] = useState(true);

  const checkAuth = async () => {
    setLoading(true);
    try {
      const setupRes = await api.get('/auth/setup-status');
      setHasAdmin(setupRes.data.hasAdmin);

      const token = localStorage.getItem('geosentinel_token');
      if (token) {
        const meRes = await api.get('/auth/me');
        setAdmin(meRes.data.admin);
      } else {
        setAdmin(null);
      }
    } catch {
      localStorage.removeItem('geosentinel_token');
      setAdmin(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkAuth();
  }, []);

  const login = async (identifier, password) => {
    const res = await api.post('/auth/login', { identifier, password });
    localStorage.setItem('geosentinel_token', res.data.token);
    setAdmin(res.data.admin);
    return res.data;
  };

  const registerInitial = async (username, email, password) => {
    const res = await api.post('/auth/register', { username, email, password });
    localStorage.setItem('geosentinel_token', res.data.token);
    setAdmin(res.data.admin);
    setHasAdmin(true);
    return res.data;
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // Ignore network errors on logout
    }
    localStorage.removeItem('geosentinel_token');
    setAdmin(null);
  };

  return (
    <AuthContext.Provider
      value={{
        admin,
        loading,
        hasAdmin,
        login,
        registerInitial,
        logout,
        refreshAuth: checkAuth,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}

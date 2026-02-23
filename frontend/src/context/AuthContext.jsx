import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authApi } from '../services/api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);

  const loadUser = useCallback(async () => {
    const t = localStorage.getItem('token');
    if (!t) {
      setUser(null);
      setToken(null);
      setLoading(false);
      return;
    }
    try {
      const { data } = await authApi.getMe();
      setUser(data.data?.user || null);
      setToken(t);
    } catch {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      setUser(null);
      setToken(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  useEffect(() => {
    const handleStorage = () => {
      const t = localStorage.getItem('token');
      if (!t) {
        setUser(null);
        setToken(null);
      } else {
        loadUser();
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, [loadUser]);

  // Login: store JWT in localStorage and state; Axios interceptor attaches it to requests.
  const login = async (email, password, role) => {
    const { data } = await authApi.login({ email, password, role });
    const t = data.data?.token;
    const u = data.data?.user;
    if (t && u) {
      localStorage.setItem('token', t);
      setToken(t);
      setUser(u);
      return { success: true, user: u };
    }
    return { success: false };
  };

  const register = async (payload) => {
    const { data } = await authApi.register(payload);
    const t = data.data?.token;
    const u = data.data?.user;
    if (t && u) {
      localStorage.setItem('token', t);
      setToken(t);
      setUser(u);
      return { success: true, user: u };
    }
    return { success: false };
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
  };

  const value = {
    user,
    token,
    loading,
    isAuthenticated: !!token,
    login,
    register,
    logout,
    loadUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

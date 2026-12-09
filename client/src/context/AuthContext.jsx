import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import api from '../api/axios';
import { useToast } from './ToastContext';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('quickbite_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('quickbite_token'));
  const [authLoading, setAuthLoading] = useState(Boolean(localStorage.getItem('quickbite_token')));

  const persistSession = useCallback((nextToken, nextUser) => {
    if (nextToken && nextUser) {
      localStorage.setItem('quickbite_token', nextToken);
      localStorage.setItem('quickbite_user', JSON.stringify(nextUser));
      api.defaults.headers.common['Authorization'] = `Bearer ${nextToken}`;
      axios.defaults.headers.common['Authorization'] = `Bearer ${nextToken}`;
      setToken(nextToken);
      setUser(nextUser);
    } else {
      localStorage.removeItem('quickbite_token');
      localStorage.removeItem('quickbite_user');
      delete api.defaults.headers.common['Authorization'];
      delete axios.defaults.headers.common['Authorization'];
      setToken(null);
      setUser(null);
    }
  }, []);

  const refreshUser = useCallback(async () => {
    const activeToken = localStorage.getItem('quickbite_token');
    try {
      if (!activeToken) {
        delete api.defaults.headers.common['Authorization'];
        delete axios.defaults.headers.common['Authorization'];
        return null;
      }
      api.defaults.headers.common['Authorization'] = `Bearer ${activeToken}`;
      axios.defaults.headers.common['Authorization'] = `Bearer ${activeToken}`;
      const { data } = await api.get('/auth/me');
      persistSession(activeToken, data.user);
      return data.user;
    } catch {
      persistSession(null, null);
      return null;
    } finally {
      setAuthLoading(false);
    }
  }, [persistSession]);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    persistSession(data.token, data.user);
    return data.user;
  };

  const register = async ({ name, email, password, phone }) => {
    const { data } = await api.post('/auth/register', { name, email, password, phone });
    persistSession(data.token, data.user);
    return data.user;
  };

  const logout = useCallback(() => {
    const currentPath = location.pathname;
    persistSession(null, null);
    window.dispatchEvent(new Event('quickbite:logout'));
    showToast('Signed out successfully', 'info');

    if (currentPath.startsWith('/admin') || currentPath.startsWith('/my-orders')) {
      navigate('/signin', { replace: true });
    } else {
      navigate('/', { replace: true });
    }
  }, [location.pathname, navigate, persistSession, showToast]);

  const saveAddress = async (addressPayload) => {
    const { data } = await api.post('/auth/addresses', addressPayload);
    if (user) {
      const updatedUser = { ...user, savedAddresses: data.savedAddresses };
      persistSession(token, updatedUser);
    }
    return data.savedAddresses;
  };

  const deleteAddress = async (addressId) => {
    const { data } = await api.delete(`/auth/addresses/${addressId}`);
    if (user) {
      const updatedUser = { ...user, savedAddresses: data.savedAddresses };
      persistSession(token, updatedUser);
    }
    return data.savedAddresses;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading: authLoading,
        authLoading,
        isAdmin: user?.role === 'admin',
        login,
        register,
        logout,
        saveAddress,
        deleteAddress,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

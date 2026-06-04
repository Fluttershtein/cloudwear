import React, { createContext, useState, useContext, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

// Exported preconfigured Axios instance
export const api = axios.create({
  baseURL: '', // Relative baseURL lets Vite's server proxy reroute requests
});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('auth_token') || null);
  const [loading, setLoading] = useState(true);

  // Synchronize headers and user state on token change
  useEffect(() => {
    if (token) {
      localStorage.setItem('auth_token', token);
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      
      const savedUser = localStorage.getItem('auth_user');
      if (savedUser) {
        try {
          setUser(JSON.parse(savedUser));
        } catch (e) {
          console.error('Failed to parse saved user credentials', e);
          setUser(null);
        }
      }
    } else {
      localStorage.removeItem('auth_token');
      localStorage.removeItem('auth_user');
      delete api.defaults.headers.common['Authorization'];
      setUser(null);
    }
    setLoading(false);
  }, [token]);

  // Handle automatic session expiration (401 response interceptor)
  useEffect(() => {
    const responseInterceptor = api.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response && error.response.status === 401) {
          console.warn('Token expired or invalidated. Logging out...');
          setToken(null);
          setUser(null);
        }
        return Promise.reject(error);
      }
    );

    return () => {
      api.interceptors.response.eject(responseInterceptor);
    };
  }, []);

  /**
   * Log user into system
   */
  const login = async (email, password) => {
    try {
      const response = await api.post('/api/auth/login', { email, password });
      if (response.data && response.data.success) {
        const { token: apiToken, user: apiUser } = response.data;
        localStorage.setItem('auth_user', JSON.stringify(apiUser));
        localStorage.setItem('auth_token', apiToken);
        api.defaults.headers.common['Authorization'] = `Bearer ${apiToken}`;
        setToken(apiToken);
        setUser(apiUser);
        return apiUser;
      } else {
        throw new Error(response.data.error || 'Authentication failed.');
      }
    } catch (error) {
      const msg = error.response?.data?.error || error.message || 'Login failed.';
      throw new Error(msg);
    }
  };

  /**
   * Register a new account
   */
  const register = async (fullname, email, password, role) => {
    try {
      const response = await api.post('/api/auth/register', { fullname, email, password, role });
      if (response.data && response.data.success) {
        const { token: apiToken, user: apiUser } = response.data;
        localStorage.setItem('auth_user', JSON.stringify(apiUser));
        localStorage.setItem('auth_token', apiToken);
        api.defaults.headers.common['Authorization'] = `Bearer ${apiToken}`;
        setToken(apiToken);
        setUser(apiUser);
        return apiUser;
      } else {
        throw new Error(response.data.error || 'Registration failed.');
      }
    } catch (error) {
      const msg = error.response?.data?.error || error.message || 'Registration failed.';
      throw new Error(msg);
    }
  };

  /**
   * Log user out
   */
  const logout = async () => {
    try {
      await api.post('/api/auth/logout');
    } catch (error) {
      console.warn('API logout endpoint error:', error.message);
    } finally {
      setToken(null);
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        register,
        logout,
        isAuthenticated: !!token,
        setUser // exposed for settings edits
      }}
    >
      {!loading && children}
    </AuthContext.Provider>
  );
};

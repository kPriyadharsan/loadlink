import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authApi } from '../services/api';

const AuthContext = createContext();

const STORAGE_KEYS = {
  token: 'loadlink_token',
  user:  'loadlink_user'
};

export const AuthProvider = ({ children }) => {
  const [user, setUser]     = useState(null);
  const [loading, setLoading] = useState(true);

  // ── Logout ─────────────────────────────────────────────────────────────
  const logout = useCallback(() => {
    localStorage.removeItem(STORAGE_KEYS.token);
    localStorage.removeItem(STORAGE_KEYS.user);
    setUser(null);
  }, []);

  // ── Token verification on startup ──────────────────────────────────────
  useEffect(() => {
    const checkToken = async () => {
      const token = localStorage.getItem(STORAGE_KEYS.token);
      if (token) {
        try {
          const profile = await authApi.getProfile();
          setUser(profile);
          localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(profile));
        } catch (err) {
          console.error("Token validation failed on startup:", err);
          logout();
        }
      }
      setLoading(false);
    };
    checkToken();
  }, [logout]);

  // ── Login ──────────────────────────────────────────────────────────────
  const login = useCallback(async (email, password) => {
    const data = await authApi.login(email, password);
    
    localStorage.setItem(STORAGE_KEYS.token, data.access_token);
    localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(data.user));
    setUser(data.user);

    return { success: true, user: data.user, access_token: data.access_token };
  }, []);

  // ── Register ───────────────────────────────────────────────────────────
  const register = useCallback(async (name, email, phone, password, role) => {
    await authApi.register(name, email, phone, password, role);
    
    // Automatically log in after registration
    const loginResult = await login(email, password);
    return loginResult;
  }, [login]);

  // ── Update Profile ─────────────────────────────────────────────────────
  const updateProfile = useCallback(async (updatedFields) => {
    const updatedUser = await authApi.updateProfile(updatedFields);
    localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(updatedUser));
    setUser(updatedUser);
    return { success: true, user: updatedUser };
  }, []);

  // ── Refresh Profile ────────────────────────────────────────────────────
  const refreshProfile = useCallback(async () => {
    try {
      const profile = await authApi.getProfile();
      setUser(profile);
      localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(profile));
    } catch (err) {
      console.error("Failed to refresh profile:", err);
    }
  }, []);

  const isAuthenticated = Boolean(user);
  const isDriver   = user?.role === 'driver';
  const isCustomer = user?.role === 'customer';

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated,
        isDriver,
        isCustomer,
        login,
        register,
        logout,
        updateProfile,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
};

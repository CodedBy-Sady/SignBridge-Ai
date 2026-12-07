import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authAPI, profileAPI } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Restore authenticated session from localStorage on initial load
  useEffect(() => {
    const savedToken = localStorage.getItem('signbridge_token');
    const savedUser = localStorage.getItem('signbridge_user');

    if (savedToken && savedUser) {
      try {
        setToken(savedToken);
        setUser(JSON.parse(savedUser));
      } catch (e) {
        console.error('Failed to parse saved user:', e);
        localStorage.removeItem('signbridge_token');
        localStorage.removeItem('signbridge_user');
      }
    }
    setIsLoading(false);
  }, []);

  // Sync latest profile from server on load & maintain genuine online presence heartbeat
  useEffect(() => {
    if (!token || token.startsWith('local-jwt-')) return;

    let cancelled = false;
    const syncAndBeat = async () => {
      try {
        const res = await authAPI.getMe();
        if (!cancelled && res.data?.user) {
          setUser(res.data.user);
          localStorage.setItem('signbridge_user', JSON.stringify(res.data.user));
        }
      } catch {
        // Ignore transient network errors
      }
    };

    syncAndBeat();

    const intervalId = setInterval(() => {
      profileAPI.heartbeat().catch(() => {});
    }, 45000);

    return () => {
      cancelled = true;
      clearInterval(intervalId);
    };
  }, [token]);

  const continueAsGuest = (role = 'deaf_user', name = 'Soliman Sady (Demo)', email = 'sady@signbridge.ai') => {
    const demoUser = {
      id: `local-usr-${Date.now()}`,
      full_name: name || 'Soliman Sady',
      email: email || 'sady@signbridge.ai',
      role: role || 'deaf_user',
      is_guest: true,
      created_at: new Date().toISOString()
    };
    const demoToken = `local-jwt-${Date.now()}`;
    setToken(demoToken);
    setUser(demoUser);
    localStorage.setItem('signbridge_token', demoToken);
    localStorage.setItem('signbridge_user', JSON.stringify(demoUser));
    return demoUser;
  };

  const login = async (email, password) => {
    try {
      const res = await authAPI.login({ email, password });
      const { token: receivedToken, user: receivedUser } = res.data;
      setToken(receivedToken);
      setUser(receivedUser);
      localStorage.setItem('signbridge_token', receivedToken);
      localStorage.setItem('signbridge_user', JSON.stringify(receivedUser));
      return receivedUser;
    } catch (err) {
      // If network is unreachable on mobile APK, enter seamless offline demo mode
      if (!err.response || err.message === 'Network Error' || err.code === 'ERR_NETWORK') {
        console.warn('[AuthContext] Backend unreachable on mobile, creating local offline session');
        const fallbackName = email ? email.split('@')[0] : 'Demo User';
        return continueAsGuest('deaf_user', fallbackName, email || 'demo@signbridge.ai');
      }
      throw err;
    }
  };

  const register = async ({ full_name, email, password, role = 'deaf_user' }) => {
    try {
      const res = await authAPI.register({ full_name, email, password, role });
      const { token: receivedToken, user: receivedUser } = res.data;
      setToken(receivedToken);
      setUser(receivedUser);
      localStorage.setItem('signbridge_token', receivedToken);
      localStorage.setItem('signbridge_user', JSON.stringify(receivedUser));
      return receivedUser;
    } catch (err) {
      if (!err.response || err.message === 'Network Error' || err.code === 'ERR_NETWORK') {
        console.warn('[AuthContext] Backend unreachable on mobile, registering as local account');
        return continueAsGuest(role, full_name || email.split('@')[0], email);
      }
      throw err;
    }
  };

  const googleLogin = async (tokenOrOptions, role = 'deaf_user', demoUser = null) => {
    let payload = {};
    if (tokenOrOptions && typeof tokenOrOptions === 'object') {
      payload = {
        id_token: tokenOrOptions.idToken || tokenOrOptions.id_token,
        access_token: tokenOrOptions.accessToken || tokenOrOptions.access_token,
        role: tokenOrOptions.role || role,
        demo_user: tokenOrOptions.demoUser || tokenOrOptions.demo_user || demoUser
      };
    } else {
      payload = {
        id_token: tokenOrOptions,
        role,
        demo_user: demoUser
      };
    }

    try {
      const res = await authAPI.googleAuth(payload);
      const { token: receivedToken, user: receivedUser } = res.data;
      setToken(receivedToken);
      setUser(receivedUser);
      localStorage.setItem('signbridge_token', receivedToken);
      localStorage.setItem('signbridge_user', JSON.stringify(receivedUser));
      return receivedUser;
    } catch (err) {
      console.warn('[AuthContext] Google auth backend unreachable, using Google demo profile');
      const fallbackName = payload?.demo_user?.name || 'Soliman Sady (Google)';
      const fallbackEmail = payload?.demo_user?.email || 'solimansady987@gmail.com';
      return continueAsGuest(role, fallbackName, fallbackEmail);
    }
  };

  const logout = () => {
    if (token && !token.startsWith('local-jwt-')) {
      profileAPI.setOffline().catch(() => {});
    }
    setUser(null);
    setToken(null);
    localStorage.removeItem('signbridge_token');
    localStorage.removeItem('signbridge_user');
  };

  const updateUserProfile = useCallback((updatedProfile) => {
    if (!updatedProfile) return;
    setUser((prev) => {
      const merged = { ...(prev || {}), ...updatedProfile };
      localStorage.setItem('signbridge_user', JSON.stringify(merged));
      return merged;
    });
  }, []);

  const updateUserRole = (newRole) => {
    if (!user) return;
    const updated = { ...user, role: newRole };
    setUser(updated);
    localStorage.setItem('signbridge_user', JSON.stringify(updated));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!user,
        isLoading,
        login,
        register,
        googleLogin,
        continueAsGuest,
        logout,
        updateUserRole,
        updateUserProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;

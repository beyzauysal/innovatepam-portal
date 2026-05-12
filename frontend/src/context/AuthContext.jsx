import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

import { getMeRequest } from '../api/authApi';

import {
  clearPersistedAuth,
  getPersistedAuth,
  persistAuth,
} from '../utils/tokenStorage';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const persisted = getPersistedAuth();
  const [token, setToken] = useState(persisted.token);
  const [user, setUser] = useState(persisted.user);
  const [isInitializing, setIsInitializing] = useState(Boolean(persisted.token));

  useEffect(() => {
    const initialize = async () => {
      if (!token) {
        setIsInitializing(false);
        return;
      }

      try {
        const data = await getMeRequest();
        if (data?.user) {
          setUser(data.user);
          persistAuth({ token, user: data.user });
        }
      } catch {
        setToken(null);
        setUser(null);
        clearPersistedAuth();
      } finally {
        setIsInitializing(false);
      }
    };

    initialize();
  }, [token]);

  const login = ({ token: nextToken, user: nextUser }) => {
    setToken(nextToken);
    setUser(nextUser);
    persistAuth({ token: nextToken, user: nextUser });
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    clearPersistedAuth();
  };

  const value = useMemo(
    () => ({
      token,
      user,
      role: user?.role || null,
      isAuthenticated: Boolean(token),
      isInitializing,
      login,
      logout,
    }),
    [token, user, isInitializing]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }

  return context;
}

import { createContext, useContext, useMemo, useState } from 'react';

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
      login,
      logout,
    }),
    [token, user]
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

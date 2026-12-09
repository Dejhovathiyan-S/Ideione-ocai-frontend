import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authApi } from '../services/api';
import type { User } from '../types';

export type LoginOutcome =
  | { requires2FA: true; tempToken: string }
  | { requires2FA: false; user: User };

interface AuthContextValue {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  isAdmin: boolean;
  login: (email: string, password: string) => Promise<LoginOutcome>;
  complete2faLogin: (tempToken: string, code: string) => Promise<User>;
  recover2faLogin: (tempToken: string, password: string, mobile: string) => Promise<User>;
  register: (payload: {
    name: string;
    email: string;
    password: string;
    mobile: string;
    organization?: string;
  }) => Promise<User>;
  logout: () => void;
  refreshUser: () => Promise<void>;
  updateLocalUser: (nextUser: User) => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('ocai_user');
    if (!saved) return null;
    try {
      return JSON.parse(saved) as User;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('ocai_token'));
  const [isLoading, setIsLoading] = useState<boolean>(Boolean(localStorage.getItem('ocai_token')));

  const persistSession = useCallback((nextToken: string, nextUser: User) => {
    localStorage.setItem('ocai_token', nextToken);
    localStorage.setItem('ocai_user', JSON.stringify(nextUser));
    setToken(nextToken);
    setUser(nextUser);
  }, []);

  const updateLocalUser = useCallback((nextUser: User) => {
    localStorage.setItem('ocai_user', JSON.stringify(nextUser));
    setUser(nextUser);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('ocai_token');
    localStorage.removeItem('ocai_user');
    setToken(null);
    setUser(null);
  }, []);

  const refreshUser = useCallback(async () => {
    const currentToken = localStorage.getItem('ocai_token');
    if (!currentToken) {
      setIsLoading(false);
      return;
    }
    try {
      const res = await authApi.getMe();
      setUser(res.data.user);
      localStorage.setItem('ocai_user', JSON.stringify(res.data.user));
    } catch {
      logout();
    } finally {
      setIsLoading(false);
    }
  }, [logout]);

  useEffect(() => {
    void refreshUser();
  }, [refreshUser]);

  const login = useCallback(
    async (email: string, password: string): Promise<LoginOutcome> => {
      const res = await authApi.login({ email, password });
      if ('requires2FA' in res.data && res.data.requires2FA) {
        return { requires2FA: true, tempToken: res.data.tempToken };
      }
      persistSession(res.data.token, res.data.user);
      return { requires2FA: false, user: res.data.user };
    },
    [persistSession]
  );

  const complete2faLogin = useCallback(
    async (tempToken: string, code: string): Promise<User> => {
      const res = await authApi.verify2faLogin({ tempToken, code });
      persistSession(res.data.token, res.data.user);
      return res.data.user;
    },
    [persistSession]
  );

  const recover2faLogin = useCallback(
    async (tempToken: string, password: string, mobile: string): Promise<User> => {
      const res = await authApi.recover2fa({ tempToken, password, mobile });
      persistSession(res.data.token, res.data.user);
      return res.data.user;
    },
    [persistSession]
  );

  const register = useCallback(
    async (payload: {
      name: string;
      email: string;
      password: string;
      mobile: string;
      organization?: string;
    }): Promise<User> => {
      const res = await authApi.register(payload);
      persistSession(res.data.token, res.data.user);
      return res.data.user;
    },
    [persistSession]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        isAuthenticated: Boolean(user && token),
        isAdmin: Boolean(user && user.role === 'admin'),
        login,
        complete2faLogin,
        recover2faLogin,
        register,
        logout,
        refreshUser,
        updateLocalUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextValue => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
};

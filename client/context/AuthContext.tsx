'use client';

/**
 * AuthContext – Provides authentication state and actions throughout the app.
 */
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { authApi } from '@/lib/api';
import type { User } from '@/lib/types';
import { AppInitSkeleton } from '@/components/Skeleton';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isInitialising: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isInitialising, setIsInitialising] = useState(true);

  // Attempt to restore auth state on mount
  useEffect(() => {
    authApi
      .me()
      .then((res) => setUser(res.data.data?.user ?? null))
      .catch(() => setUser(null))
      .finally(() => setIsInitialising(false));
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const res = await authApi.me();
      setUser(res.data.data?.user ?? null);
    } catch {
      setUser(null);
    }
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const res = await authApi.login({ email, password });
      setUser(res.data.data?.user ?? null);
      toast.success('Welcome back!');
      router.push('/dashboard');
    } finally {
      setIsLoading(false);
    }
  }, [router]);

  const register = useCallback(async (name: string, email: string, password: string) => {
    setIsLoading(true);
    try {
      const res = await authApi.register({ name, email, password });
      setUser(res.data.data?.user ?? null);
      toast.success('Account created! Welcome to Myraid.');
      router.push('/dashboard');
    } finally {
      setIsLoading(false);
    }
  }, [router]);

  const logout = useCallback(async () => {
    setIsLoading(true);
    try {
      await authApi.logout();
    } catch {
      // Logout regardless of server error
    }
    setUser(null);
    toast.success('Signed out.');
    // Hard redirect so the proxy re-evaluates with the cleared cookie,
    // rather than router.push which can be intercepted by cached state.
    window.location.href = '/login';
  }, []);

  if (isInitialising) {
    return <AppInitSkeleton />;
  }

  return (
    <AuthContext.Provider
      value={{ user, isLoading, isInitialising, isAuthenticated: !!user, login, register, logout, refreshUser }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};

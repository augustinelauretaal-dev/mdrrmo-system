'use client';

import { useCallback } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { useAuthStore } from '@/features/auth/store/authStore';
import { authService, LoginPayload, RegisterPayload } from '@/features/auth/services/authService';
import { initializeEcho, disconnectEcho } from '@/services/websocket';

export function useAuth() {
  const router = useRouter();
  const { setUser, setToken, logout: storeLogout, setLoading, setError, user, isAuthenticated, token } = useAuthStore();

  const login = useCallback(async (payload: LoginPayload) => {
    setLoading(true);
    setError(null);
    try {
      const { user, token } = await authService.login(payload);
      setUser(user);
      setToken(token);
      initializeEcho(token);
      document.cookie = `auth-token=${token}; path=/`;
      document.cookie = `user-role=${user.role}; path=/`;
      toast.success(`Welcome back, ${user.full_name}!`);
      router.push(user.role === 'admin' ? '/admin' : '/user');
    } catch (err: unknown) {
      const message = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Login failed';
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, [setUser, setToken, setLoading, setError, router]);

  const register = useCallback(async (payload: RegisterPayload) => {
    setLoading(true);
    setError(null);
    try {
      const { user, token } = await authService.register(payload);
      setUser(user);
      setToken(token);
      initializeEcho(token);
      document.cookie = `auth-token=${token}; path=/`;
      document.cookie = `user-role=${user.role}; path=/`;
      toast.success('Account created successfully!');
      router.push('/user');
    } catch (err: unknown) {
      const message = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Registration failed';
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, [setUser, setToken, setLoading, setError, router]);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } catch {
      // ignore
    } finally {
      disconnectEcho();
      storeLogout();
      document.cookie = 'auth-token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
      document.cookie = 'user-role=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
      router.push('/login');
      toast.success('Logged out successfully');
    }
  }, [storeLogout, router]);

  return { login, register, logout, user, isAuthenticated, token };
}

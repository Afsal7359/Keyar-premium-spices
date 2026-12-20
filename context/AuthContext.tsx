'use client';

/**
 * Customer session. Sign-in and registration both use a one-time code sent to
 * the customer's email; the backend returns a session token that is kept in
 * localStorage. A first-time shopper is also signed in automatically after a
 * successful order (see app/checkout).
 */
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { CustomerUser } from '@/types';
import { apiRequest, tokens, errorMessage } from '@/lib/api';
import { updateMyProfile } from '@/lib/db';

interface AuthContextType {
  user: CustomerUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  requestOtp: (email: string) => Promise<{ success: boolean; message: string }>;
  verifyOtp: (input: {
    email: string;
    code: string;
    name?: string;
    phone?: string;
  }) => Promise<{ success: boolean; error?: string; isNew?: boolean }>;
  /** Adopts the session the backend issued after checkout. */
  adoptSession: (token: string) => Promise<void>;
  logout: () => void;
  updateProfile: (updates: Partial<CustomerUser>) => Promise<CustomerUser | null>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);
const AUTH_EVENT = 'keyaar_auth_change';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<CustomerUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadSession = useCallback(async () => {
    if (!tokens.customer()) {
      setUser(null);
      setIsLoading(false);
      return;
    }
    try {
      const res = await apiRequest<{ user: CustomerUser }>('/customer/me', { auth: 'customer' });
      setUser(res.user);
    } catch (err) {
      // Expired / revoked session: drop it. Network errors keep the token.
      if ((err as { status?: number }).status === 401) tokens.setCustomer(null);
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    // Initial session restore; state is set once the request resolves.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadSession();
    const onChange = () => loadSession();
    window.addEventListener(AUTH_EVENT, onChange);
    window.addEventListener('storage', onChange);
    return () => {
      window.removeEventListener(AUTH_EVENT, onChange);
      window.removeEventListener('storage', onChange);
    };
  }, [loadSession]);

  const setToken = useCallback(async (token: string | null) => {
    tokens.setCustomer(token);
    window.dispatchEvent(new Event(AUTH_EVENT));
  }, []);

  const requestOtp = useCallback(async (email: string) => {
    try {
      const res = await apiRequest<{ message: string }>('/customer/otp/request', { method: 'POST', body: { email } });
      return { success: true, message: res.message };
    } catch (err) {
      return { success: false, message: errorMessage(err) };
    }
  }, []);

  const verifyOtp = useCallback(
    async (input: { email: string; code: string; name?: string; phone?: string }) => {
      try {
        const res = await apiRequest<{ token: string; user: CustomerUser; is_new: boolean }>('/customer/otp/verify', {
          method: 'POST',
          body: input,
        });
        tokens.setCustomer(res.token);
        setUser(res.user);
        window.dispatchEvent(new Event(AUTH_EVENT));
        return { success: true, isNew: res.is_new };
      } catch (err) {
        return { success: false, error: errorMessage(err) };
      }
    },
    []
  );

  const adoptSession = useCallback(async (token: string) => setToken(token), [setToken]);

  const logout = useCallback(() => {
    setUser(null);
    setToken(null);
  }, [setToken]);

  const updateProfile = useCallback(
    async (updates: Partial<CustomerUser>) => {
      if (!user) return null;
      const updated = await updateMyProfile({
        name: updates.name,
        phone: updates.phone,
        shipping_address: updates.shipping_address,
      });
      setUser(updated);
      return updated;
    },
    [user]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user?.email),
        isLoading,
        requestOtp,
        verifyOtp,
        adoptSession,
        logout,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};

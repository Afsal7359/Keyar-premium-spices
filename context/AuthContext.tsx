'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { CustomerUser, ShippingAddress } from '@/types';
import { createOrUpdateCustomer, getCustomerByEmail } from '@/lib/db';

interface AuthContextType {
  user: CustomerUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  autoLoginAfterOrder: (customerData: {
    name: string;
    email: string;
    phone?: string;
    shipping_address?: ShippingAddress;
  }) => Promise<CustomerUser>;
  login: (email: string, name?: string) => Promise<{ success: boolean; user?: CustomerUser; error?: string }>;
  logout: () => void;
  updateProfile: (updates: Partial<CustomerUser>) => Promise<CustomerUser | null>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const CURRENT_USER_KEY = 'keyaar_current_user';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<CustomerUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Sync state from localStorage on mount and on 'keyaar_auth_change' events
  const syncUserFromStorage = useCallback(() => {
    if (typeof window === 'undefined') return;
    try {
      const raw = localStorage.getItem(CURRENT_USER_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        setUser(parsed);
      } else {
        setUser(null);
      }
    } catch (e) {
      console.warn('Error reading current user session:', e);
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    syncUserFromStorage();

    const handleAuthEvent = () => syncUserFromStorage();
    window.addEventListener('keyaar_auth_change', handleAuthEvent);
    window.addEventListener('storage', handleAuthEvent);

    return () => {
      window.removeEventListener('keyaar_auth_change', handleAuthEvent);
      window.removeEventListener('storage', handleAuthEvent);
    };
  }, [syncUserFromStorage]);

  // Auto-login or create user after successful order
  const autoLoginAfterOrder = useCallback(
    async (customerData: {
      name: string;
      email: string;
      phone?: string;
      shipping_address?: ShippingAddress;
    }): Promise<CustomerUser> => {
      const customer = await createOrUpdateCustomer(customerData);
      setUser(customer);
      if (typeof window !== 'undefined') {
        try {
          localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(customer));
          window.dispatchEvent(new Event('keyaar_auth_change'));
        } catch (e) {
          console.warn('Failed to persist session:', e);
        }
      }
      return customer;
    },
    []
  );

  // Direct login by email (frictionless OTP/Direct access for customers)
  const login = useCallback(
    async (email: string, name?: string): Promise<{ success: boolean; user?: CustomerUser; error?: string }> => {
      const cleanEmail = email.toLowerCase().trim();
      if (!cleanEmail || !cleanEmail.includes('@')) {
        return { success: false, error: 'Please enter a valid email address.' };
      }

      try {
        let customer = await getCustomerByEmail(cleanEmail);
        if (!customer) {
          customer = await createOrUpdateCustomer({
            name: name || cleanEmail.split('@')[0],
            email: cleanEmail,
          });
        }

        setUser(customer);
        if (typeof window !== 'undefined') {
          localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(customer));
          window.dispatchEvent(new Event('keyaar_auth_change'));
        }
        return { success: true, user: customer };
      } catch (err) {
        console.error('Login error:', err);
        return { success: false, error: 'Failed to authenticate user.' };
      }
    },
    []
  );

  const logout = useCallback(() => {
    setUser(null);
    if (typeof window !== 'undefined') {
      try {
        localStorage.removeItem(CURRENT_USER_KEY);
        window.dispatchEvent(new Event('keyaar_auth_change'));
      } catch (e) {
        console.warn('Logout cleanup error:', e);
      }
    }
  }, []);

  const updateProfile = useCallback(
    async (updates: Partial<CustomerUser>): Promise<CustomerUser | null> => {
      if (!user) return null;
      const updated = await createOrUpdateCustomer({
        name: updates.name || user.name,
        email: user.email,
        phone: updates.phone ?? user.phone,
        shipping_address: updates.shipping_address ?? user.shipping_address,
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
        isAuthenticated: Boolean(user && user.email),
        isLoading,
        autoLoginAfterOrder,
        login,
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
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

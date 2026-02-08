'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { apiClient, LoginResponse } from '@/lib/api';

interface AuthUser {
  id: string;
  email: string;
  fullName?: string;
  user_metadata?: {
    full_name?: string;
  };
  profile?: {
    full_name?: string;
    avatar_url?: string;
    role?: 'super_admin' | 'business_admin' | 'user';
  };
}

interface AuthSession {
  access_token: string;
  refresh_token: string;
  expires_at: number;
}

interface AuthContextType {
  user: AuthUser | null;
  session: AuthSession | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error?: string }>;
  signUp: (email: string, password: string, metadata?: { full_name?: string }) => Promise<{ error?: string; needsConfirmation?: boolean }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Storage keys
const STORAGE_KEYS = {
  USER: 'altiora_user',
  SESSION: 'altiora_session',
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [session, setSession] = useState<AuthSession | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  // Load session from localStorage on mount
  useEffect(() => {
    const loadSession = () => {
      try {
        const storedUser = localStorage.getItem(STORAGE_KEYS.USER);
        const storedSession = localStorage.getItem(STORAGE_KEYS.SESSION);

        if (storedUser && storedSession) {
          const parsedUser = JSON.parse(storedUser);
          const parsedSession = JSON.parse(storedSession);

          // Check if token is expired
          if (parsedSession.expires_at && Date.now() < parsedSession.expires_at * 1000) {
            setUser(parsedUser);
            setSession(parsedSession);
          } else {
            // Token expired, clear storage
            localStorage.removeItem(STORAGE_KEYS.USER);
            localStorage.removeItem(STORAGE_KEYS.SESSION);
          }
        }
      } catch (err) {
        console.error('Failed to load session:', err);
      } finally {
        setLoading(false);
      }
    };

    loadSession();
  }, []);

  // Save session to localStorage
  const saveSession = (userData: AuthUser, sessionData: AuthSession) => {
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(userData));
    localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(sessionData));
    setUser(userData);
    setSession(sessionData);
  };

  // Clear session from localStorage
  const clearSession = () => {
    localStorage.removeItem(STORAGE_KEYS.USER);
    localStorage.removeItem(STORAGE_KEYS.SESSION);
    setUser(null);
    setSession(null);
  };

  const signIn = async (email: string, password: string) => {
    try {
      const response = await apiClient.login(email, password);

      if (response.success && response.data) {
        const userData: AuthUser = {
          id: response.data.user.id,
          email: response.data.user.email,
          fullName: response.data.user.fullName || response.data.user.profile?.full_name,
          user_metadata: {
            full_name: response.data.user.fullName || response.data.user.profile?.full_name,
          },
          profile: {
            full_name: response.data.user.profile?.full_name || response.data.user.fullName,
            avatar_url: response.data.user.profile?.avatar_url,
            role: response.data.user.profile?.role || 'user',
          },
        };

        const sessionData: AuthSession = {
          access_token: response.data.session.access_token,
          refresh_token: response.data.session.refresh_token,
          expires_at: response.data.session.expires_at,
        };

        saveSession(userData, sessionData);
        return {};
      }

      return { error: 'Login failed' };
    } catch (err) {
      const error = err instanceof Error ? err.message : 'Login failed';
      return { error };
    }
  };

  const signUp = async (email: string, password: string, metadata?: { full_name?: string }) => {
    try {
      const response = await apiClient.signup(email, password, metadata?.full_name);

      if (response.success) {
        // Signup successful - user might need to login
        return { needsConfirmation: false };
      }

      return { error: 'Signup failed' };
    } catch (err) {
      const error = err instanceof Error ? err.message : 'Signup failed';
      return { error };
    }
  };

  const signOut = async () => {
    try {
      if (session?.access_token) {
        await apiClient.logout(session.access_token);
      }
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      clearSession();
      router.push('/login');
    }
  };

  return (
    <AuthContext.Provider value={{ user, session, loading, signIn, signUp, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

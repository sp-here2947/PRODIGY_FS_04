import { createContext, useContext } from 'react';
import type { Profile, SignUpResult } from '../lib/types';

export interface AuthContextValue {
  user: Profile | null;
  loading: boolean;
  configured: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (name: string, email: string, password: string) => Promise<SignUpResult>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

/**
 * Kept in its own module (separate from the AuthProvider component) so React
 * Fast Refresh can hot-reload the provider and its consumers cleanly.
 */
export const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
}

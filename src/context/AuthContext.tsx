import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { User as SupabaseUser } from '@supabase/supabase-js';
import { AuthContext, type AuthContextValue } from './auth-context';
import { CONFIG_ERROR_MESSAGE, isSupabaseConfigured, supabase } from '../lib/supabase';
import type { AvatarKey, DataProfileRow, Profile, SignUpResult } from '../lib/types';
import { AVATAR_KEYS, isAvatarKey } from '../lib/utils';

function toProfile(row: DataProfileRow): Profile {
  return {
    ...row,
    avatar_key: isAvatarKey(row.avatar_key) ? row.avatar_key : 'luna',
  };
}

function pickAvatarKey(seed: string): AvatarKey {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  return AVATAR_KEYS[hash % AVATAR_KEYS.length];
}

function nameFromUser(authUser: SupabaseUser): string {
  const metaName = authUser.user_metadata?.display_name ?? authUser.user_metadata?.name;
  const trimmedMeta = typeof metaName === 'string' ? metaName.trim() : '';
  if (trimmedMeta.length >= 2) return trimmedMeta.slice(0, 40);
  const emailName = (authUser.email?.split('@')[0] ?? '').trim();
  if (emailName.length >= 2) return emailName.slice(0, 40);
  return 'New friend';
}

async function ensureProfile(authUser: SupabaseUser): Promise<Profile | null> {
  const { data: existing, error: selectError } = await supabase
    .from('profiles')
    .select('id, display_name, avatar_key, avatar_url, status_text, last_seen_at, created_at')
    .eq('id', authUser.id)
    .maybeSingle();

  if (selectError) throw selectError;
  if (existing) return toProfile(existing as DataProfileRow);

  // Safety net: if the database trigger was not installed, create the signed-in
  // user's own profile row. RLS only permits inserting a row with id = auth.uid().
  const displayName = nameFromUser(authUser);
  const metaAvatar = authUser.user_metadata?.avatar_key;
  const avatarKey = isAvatarKey(metaAvatar) ? metaAvatar : pickAvatarKey(authUser.email ?? displayName);
  const { error: insertError } = await supabase.from('profiles').upsert(
    {
      id: authUser.id,
      display_name: displayName,
      avatar_key: avatarKey,
      status_text: 'New here — say hi!',
      last_seen_at: new Date().toISOString(),
    },
    { onConflict: 'id', ignoreDuplicates: true },
  );
  if (insertError) throw insertError;

  const { data: created, error: createdError } = await supabase
    .from('profiles')
    .select('id, display_name, avatar_key, avatar_url, status_text, last_seen_at, created_at')
    .eq('id', authUser.id)
    .maybeSingle();
  if (createdError) throw createdError;
  return created ? toProfile(created as DataProfileRow) : null;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const activeRef = useRef(true);
  const lastAuthIdRef = useRef<string | null>(null);

  const applyAuthUser = useCallback(async (authUser: SupabaseUser | null) => {
    if (!activeRef.current) return;
    if (!authUser) {
      lastAuthIdRef.current = null;
      setUser(null);
      return;
    }
    try {
      const profile = await ensureProfile(authUser);
      if (!activeRef.current) return;
      lastAuthIdRef.current = authUser.id;
      setUser(profile);
    } catch (error) {
      console.error('Could not load Petalie profile:', error);
      if (activeRef.current) {
        lastAuthIdRef.current = authUser.id;
        setUser((prev) =>
          prev && prev.id === authUser.id
            ? prev
            : {
                id: authUser.id,
                display_name: nameFromUser(authUser),
                avatar_key: 'luna',
                avatar_url: null,
                status_text: 'New here — say hi!',
                last_seen_at: new Date().toISOString(),
                created_at: new Date().toISOString(),
              },
        );
      }
    }
  }, []);

  useEffect(() => {
    activeRef.current = true;

    if (!isSupabaseConfigured) {
      setLoading(false);
      return () => {
        activeRef.current = false;
      };
    }

    let subscription: { unsubscribe: () => void } | null = null;

    const init = async () => {
      try {
        const { data } = await supabase.auth.getSession();
        if (!activeRef.current) return;
        if (data.session?.user) {
          lastAuthIdRef.current = data.session.user.id;
          await applyAuthUser(data.session.user);
        }
      } catch (error) {
        console.error('Could not restore session:', error);
      } finally {
        if (activeRef.current) setLoading(false);
      }
    };

    void init();

    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      // Defer Supabase calls made by applyAuthUser so we never deadlock the auth callback.
      if (event === 'SIGNED_OUT' || !session?.user) {
        lastAuthIdRef.current = null;
        setUser(null);
        return;
      }
      if (event === 'INITIAL_SESSION' && loading) return;
      const nextId = session.user.id;
      if (event === 'TOKEN_REFRESHED' && lastAuthIdRef.current === nextId) return;
      window.setTimeout(() => {
        void applyAuthUser(session.user);
      }, 0);
    });
    subscription = listener.subscription;

    return () => {
      activeRef.current = false;
      subscription?.unsubscribe();
    };
    // `loading` is intentionally read only at subscription time.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [applyAuthUser]);

  const login = useCallback(async (email: string, password: string) => {
    if (!isSupabaseConfigured) throw new Error(CONFIG_ERROR_MESSAGE);
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });
    if (error) throw error;
    if (data.user) {
      const profile = await ensureProfile(data.user);
      lastAuthIdRef.current = data.user.id;
      if (activeRef.current) setUser(profile);
    }
  }, []);

  const signup = useCallback(async (name: string, email: string, password: string): Promise<SignUpResult> => {
    if (!isSupabaseConfigured) throw new Error(CONFIG_ERROR_MESSAGE);
    const cleanName = name.trim().replace(/\s+/g, ' ').slice(0, 40);
    const cleanEmail = email.trim().toLowerCase();
    const avatarKey = pickAvatarKey(cleanEmail || cleanName);
    const { data, error } = await supabase.auth.signUp({
      email: cleanEmail,
      password,
      options: {
        data: { display_name: cleanName, avatar_key: avatarKey },
      },
    });
    if (error) throw error;
    if (data.session?.user && data.user) {
      const profile = await ensureProfile(data.user);
      lastAuthIdRef.current = data.user.id;
      if (activeRef.current) setUser(profile);
      return { needsEmailConfirmation: false };
    }
    return { needsEmailConfirmation: true };
  }, []);

  const logout = useCallback(async () => {
    if (isSupabaseConfigured) {
      const { error } = await supabase.auth.signOut();
      if (error) console.warn('Sign out warning:', error.message);
    }
    lastAuthIdRef.current = null;
    if (activeRef.current) setUser(null);
  }, []);

  const refreshUser = useCallback(async () => {
    if (!isSupabaseConfigured) return;
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) return;
    const profile = await ensureProfile(data.user);
    if (activeRef.current) setUser(profile);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      configured: isSupabaseConfigured,
      login,
      signup,
      logout,
      refreshUser,
    }),
    [user, loading, login, signup, logout, refreshUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

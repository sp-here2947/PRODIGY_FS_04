import { createClient } from '@supabase/supabase-js';

const rawUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() ?? '';
const rawKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() ?? '';

/** True only when both public Supabase environment variables are present. */
export const isSupabaseConfigured = Boolean(rawUrl && rawKey);

// A syntactically valid placeholder keeps the app bootable (so the landing page and
// clearly-labelled demo mode still work) before Supabase is connected. All live
// authentication and data helpers check `isSupabaseConfigured` first and show a
// helpful setup message instead of attempting a network call.
const supabaseUrl = isSupabaseConfigured ? rawUrl : 'https://placeholder.supabase.co';
const supabaseAnonKey = isSupabaseConfigured ? rawKey : 'placeholder-anon-key';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
    flowType: 'pkce',
  },
  realtime: {
    params: { eventsPerSecond: 10 },
  },
});

export const PHOTO_BUCKET = 'chat-images';
export const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
export const MAX_MESSAGE_LENGTH = 2000;
export const ALLOWED_PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'] as const;

export const CONFIG_ERROR_MESSAGE =
  'Petalie is not connected to Supabase yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file, then restart the dev server. You can still explore Demo mode.';

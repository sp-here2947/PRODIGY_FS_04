export type AppMode = 'live' | 'demo';

export type AvatarKey = 'luna' | 'maya' | 'jun' | 'elodie' | 'sora' | 'nina';

export interface Profile {
  id: string;
  display_name: string;
  avatar_key: AvatarKey;
  avatar_url: string | null;
  status_text: string;
  last_seen_at: string;
  created_at: string;
}

export interface Message {
  id: string;
  conversation_id: string;
  sender_id: string;
  content: string;
  image_path: string | null;
  /** Resolved display URL: a signed Storage URL in live mode, or a local URL in demo mode. */
  image_url: string | null;
  created_at: string;
}

export interface Conversation {
  id: string;
  created_at: string;
  updated_at: string;
  participants: Profile[];
  other: Profile | null;
  last_message: Message | null;
  last_read_at: string | null;
  unread_count: number;
  is_group: boolean;
  title: string | null;
}

export interface DataMessageRow {
  id: string;
  conversation_id: string;
  sender_id: string;
  content: string;
  image_path: string | null;
  created_at: string;
}

export interface DataProfileRow {
  id: string;
  display_name: string;
  avatar_key: string;
  avatar_url: string | null;
  status_text: string;
  last_seen_at: string;
  created_at: string;
}

export type ConnectionStatus = 'connecting' | 'connected' | 'reconnecting' | 'offline';

export interface NotificationItem {
  id: string;
  conversation_id: string;
  sender: Profile | null;
  preview: string;
  created_at: string;
  count: number;
}

export interface SignUpResult {
  needsEmailConfirmation: boolean;
}

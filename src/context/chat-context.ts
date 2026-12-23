import { createContext, useContext } from 'react';
import type { NotificationPermissionState } from '../hooks/useNotifications';
import type { buildConversations } from '../lib/chat';
import type {
  AppMode,
  AvatarKey,
  ConnectionStatus,
  Message,
  NotificationItem,
  Profile,
} from '../lib/types';

export type ConversationView = ReturnType<typeof buildConversations>[number];

export interface ChatContextValue {
  mode: AppMode;
  configured: boolean;
  currentUser: Profile | null;
  users: Profile[];
  conversations: ConversationView[];
  messagesByConversation: Record<string, Message[]>;
  activeConversationId: string | null;
  setActiveConversationId: (id: string | null) => void;
  loading: boolean;
  error: string | null;
  connection: ConnectionStatus;
  onlineIds: Set<string>;
  unreadTotal: number;
  notifications: NotificationItem[];
  notificationSupported: boolean;
  notificationPermission: NotificationPermissionState;
  requestBrowserNotifications: () => Promise<NotificationPermissionState>;
  startConversation: (otherUserId: string) => Promise<string>;
  sendMessage: (conversationId: string, content: string, file?: File | null) => Promise<void>;
  markRead: (conversationId: string) => Promise<void>;
  markAllRead: () => Promise<void>;
  updateProfile: (patch: { display_name: string; status_text: string; avatar_key: AvatarKey }) => Promise<void>;
  resetDemo: () => Promise<void>;
  reload: () => Promise<void>;
}

/**
 * Kept in its own module (separate from the ChatProvider component) so React
 * Fast Refresh can hot-reload the provider and its consumers cleanly.
 */
export const ChatContext = createContext<ChatContextValue | null>(null);

export function useChat() {
  const context = useContext(ChatContext);
  if (!context) throw new Error('useChat must be used within a ChatProvider');
  return context;
}

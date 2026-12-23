import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { RealtimeChannel } from '@supabase/supabase-js';
import { useAuth } from './auth-context';
import { ChatContext, type ChatContextValue } from './chat-context';
import { useNotifications } from '../hooks/useNotifications';
import {
  CONFIG_ERROR_MESSAGE,
  isSupabaseConfigured,
  MAX_MESSAGE_LENGTH,
  PHOTO_BUCKET,
  supabase,
} from '../lib/supabase';
import {
  buildConversations,
  EMPTY_ROOM,
  groupMessagesByConversation,
  type ConversationRow,
  type ParticipantRow,
  type ReadRow,
  type RoomData,
} from '../lib/chat';
import {
  DEMO_CHANNEL_NAME,
  DEMO_CURRENT_USER_ID,
  DEMO_ONLINE_IDS,
  presentDemoMessages,
  presentDemoProfiles,
  type DemoConversationRow,
  type DemoState,
} from '../lib/demoData';
import { cloneDemoState, loadDemoState, resetDemoState, saveDemoState } from '../lib/demoStore';
import type {
  AppMode,
  AvatarKey,
  ConnectionStatus,
  DataMessageRow,
  DataProfileRow,
  Message,
  NotificationItem,
  Profile,
} from '../lib/types';
import {
  errorMessage,
  isAvatarKey,
  messagePreview,
  photoExtension,
  readFileAsDataURL,
  validatePhoto,
} from '../lib/utils';

const PROFILE_COLUMNS = 'id, display_name, avatar_key, avatar_url, status_text, last_seen_at, created_at';
const MESSAGE_COLUMNS = 'id, conversation_id, sender_id, content, image_path, created_at';
const SIGNED_URL_TTL_SECONDS = 60 * 60 * 6;
// Presence is scoped to a channel (topic), so every signed-in member joins the
// same shared lobby and is identified inside it by their own user id.
const PRESENCE_CHANNEL = 'petalie-presence:lobby';

function toProfile(row: DataProfileRow): Profile {
  return {
    ...row,
    avatar_key: isAvatarKey(row.avatar_key) ? row.avatar_key : 'luna',
  };
}

function toMessage(row: DataMessageRow): Message {
  return {
    id: row.id,
    conversation_id: row.conversation_id,
    sender_id: row.sender_id,
    content: row.content,
    image_path: row.image_path,
    image_url: null,
    created_at: row.created_at,
  };
}

async function createSignedUrl(path: string): Promise<string> {
  const { data, error } = await supabase.storage.from(PHOTO_BUCKET).createSignedUrl(path, SIGNED_URL_TTL_SECONDS);
  if (error || !data?.signedUrl) return '';
  return data.signedUrl;
}

async function hydrateLiveMessages(messages: Message[]): Promise<Message[]> {
  const paths = Array.from(
    new Set(messages.map((message) => message.image_path).filter((path): path is string => Boolean(path))),
  );
  if (paths.length === 0) return messages;
  let byPath = new Map<string, string>();
  try {
    const { data, error } = await supabase.storage.from(PHOTO_BUCKET).createSignedUrls(paths, SIGNED_URL_TTL_SECONDS);
    if (!error && data) {
      const entries: Array<[string, string]> = [];
      for (const item of data) {
        if (item.signedUrl && item.path) entries.push([item.path, item.signedUrl]);
      }
      byPath = new Map(entries);
    }
  } catch (error) {
    console.warn('Could not sign photo URLs:', error);
  }
  return messages.map((message) =>
    message.image_path ? { ...message, image_url: byPath.get(message.image_path) ?? '' } : message,
  );
}

function upsertRead(reads: ReadRow[], conversationId: string, userId: string, lastReadAt: string): ReadRow[] {
  const index = reads.findIndex((row) => row.conversation_id === conversationId && row.user_id === userId);
  if (index === -1) return [...reads, { conversation_id: conversationId, user_id: userId, last_read_at: lastReadAt }];
  const next = reads.slice();
  next[index] = { ...next[index], last_read_at: lastReadAt };
  return next;
}

function demoStateToRoom(state: DemoState): RoomData {
  return {
    currentUserId: state.currentUserId,
    profiles: presentDemoProfiles(state),
    conversations: state.conversations.map((conversation) => ({
      id: conversation.id,
      created_at: conversation.created_at,
      updated_at: conversation.updated_at,
    })),
    participants: state.conversations.flatMap((conversation) =>
      conversation.participant_ids.map((userId) => ({ conversation_id: conversation.id, user_id: userId })),
    ),
    reads: state.conversations
      .filter((conversation) => Boolean(conversation.last_read_at))
      .map((conversation) => ({
        conversation_id: conversation.id,
        user_id: state.currentUserId,
        last_read_at: conversation.last_read_at as string,
      })),
    messages: presentDemoMessages(state.messages),
  };
}

function makeId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  return `id-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function friendlySendError(error: unknown) {
  const message = errorMessage(error, 'We could not send that message. Please try again.');
  const lower = message.toLowerCase();
  if (lower.includes('row-level security') || lower.includes('policy')) {
    return 'We could not send that just now. Please make sure you are part of this conversation and try again.';
  }
  if (lower.includes('bucket') || lower.includes('not found')) {
    return 'Photo storage is not set up yet. Run the Supabase migration to create the chat-images bucket.';
  }
  if (lower.includes('payload too large') || lower.includes('exceeded the maximum allowed size')) {
    return 'That photo is a little too big. Please keep it under 5 MB.';
  }
  return message;
}

export function ChatProvider({ mode, children }: { mode: AppMode; children: ReactNode }) {
  const auth = useAuth();
  const liveUserId = mode === 'live' ? auth.user?.id ?? null : null;
  const configured = isSupabaseConfigured;

  const [liveData, setLiveData] = useState<RoomData>(EMPTY_ROOM);
  const [demoState, setDemoState] = useState<DemoState | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [connection, setConnection] = useState<ConnectionStatus>(mode === 'demo' ? 'connected' : 'connecting');
  const [onlineIds, setOnlineIds] = useState<Set<string>>(
    new Set(mode === 'demo' ? [...DEMO_ONLINE_IDS] : []),
  );
  const [activeConversationId, setActiveConversationIdState] = useState<string | null>(null);
  const activeIdRef = useRef<string | null>(null);
  const liveRequestRef = useRef(0);
  const demoRef = useRef<DemoState | null>(null);
  const demoChannelRef = useRef<BroadcastChannel | null>(null);

  const notificationsApi = useNotifications();
  const { notify, permission, requestPermission, supported } = notificationsApi;

  const data = useMemo<RoomData>(() => {
    if (mode === 'live') return liveData;
    if (!demoState) return { ...EMPTY_ROOM, currentUserId: DEMO_CURRENT_USER_ID };
    return demoStateToRoom(demoState);
  }, [mode, liveData, demoState]);

  const dataRef = useRef(data);
  useEffect(() => {
    dataRef.current = data;
  }, [data]);

  const conversations = useMemo(() => buildConversations(data), [data]);
  const messagesByConversation = useMemo(() => groupMessagesByConversation(data.messages), [data.messages]);

  const currentUser = useMemo(
    () => data.profiles.find((profile) => profile.id === data.currentUserId) ?? (mode === 'live' ? auth.user : null),
    [data.profiles, data.currentUserId, mode, auth.user],
  );
  const users = useMemo(
    () => data.profiles.filter((profile) => profile.id !== data.currentUserId),
    [data.profiles, data.currentUserId],
  );

  const setActiveConversationId = useCallback((id: string | null) => {
    activeIdRef.current = id;
    setActiveConversationIdState(id);
  }, []);

  /* ------------------------------------------------------------------ */
  /*  Demo backend                                                       */
  /* ------------------------------------------------------------------ */

  useEffect(() => {
    if (mode !== 'demo') return;
    let cancelled = false;
    setLoading(true);
    loadDemoState()
      .then((state) => {
        if (cancelled) return;
        demoRef.current = state;
        setDemoState(state);
        setError(null);
      })
      .catch((err) => {
        if (!cancelled) setError(errorMessage(err, 'The demo room could not be opened.'));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [mode]);

  useEffect(() => {
    if (mode !== 'demo') return;
    if (typeof BroadcastChannel === 'undefined') return;
    const channel = new BroadcastChannel(DEMO_CHANNEL_NAME);
    channel.onmessage = (event: MessageEvent<DemoState>) => {
      const next = event.data;
      if (next && next.version === demoRef.current?.version && Array.isArray(next.messages)) {
        demoRef.current = next;
        setDemoState(next);
      }
    };
    demoChannelRef.current = channel;
    return () => {
      channel.close();
      if (demoChannelRef.current === channel) demoChannelRef.current = null;
    };
  }, [mode]);

  const applyDemoState = useCallback((next: DemoState) => {
    const copy = cloneDemoState(next);
    demoRef.current = copy;
    setDemoState(copy);
    void saveDemoState(copy).catch((err) => console.warn('Demo state could not be saved:', err));
    try {
      demoChannelRef.current?.postMessage(copy);
    } catch {
      // Broadcasting across tabs is an enhancement; the current tab still works.
    }
  }, []);

  const resetDemo = useCallback(async () => {
    const seeded = await resetDemoState();
    demoRef.current = seeded;
    setDemoState(seeded);
    try {
      demoChannelRef.current?.postMessage(seeded);
    } catch {
      // ignore
    }
  }, []);

  /* ------------------------------------------------------------------ */
  /*  Live backend: initial load                                         */
  /* ------------------------------------------------------------------ */

  const loadLiveWorkspace = useCallback(async () => {
    if (mode !== 'live' || !configured || !liveUserId) return;
    const requestId = ++liveRequestRef.current;
    try {
      const [profilesRes, membershipsRes] = await Promise.all([
        supabase.from('profiles').select(PROFILE_COLUMNS).order('display_name', { ascending: true }).limit(500),
        supabase
          .from('conversation_participants')
          .select('conversation_id, user_id')
          .eq('user_id', liveUserId),
      ]);
      if (profilesRes.error) throw profilesRes.error;
      if (membershipsRes.error) throw membershipsRes.error;

      const profiles = ((profilesRes.data ?? []) as DataProfileRow[]).map(toProfile);
      const convIds = Array.from(new Set((membershipsRes.data ?? []).map((row) => row.conversation_id as string)));

      if (convIds.length === 0) {
        if (requestId !== liveRequestRef.current) return;
        setLiveData({ currentUserId: liveUserId, profiles, conversations: [], participants: [], reads: [], messages: [] });
        setError(null);
        return;
      }

      const [convsRes, partsRes, msgsRes, readsRes] = await Promise.all([
        supabase
          .from('conversations')
          .select('id, created_at, updated_at')
          .in('id', convIds)
          .order('updated_at', { ascending: false }),
        supabase
          .from('conversation_participants')
          .select('conversation_id, user_id')
          .in('conversation_id', convIds),
        supabase
          .from('messages')
          .select(MESSAGE_COLUMNS)
          .in('conversation_id', convIds)
          .order('created_at', { ascending: true })
          .limit(2000),
        supabase
          .from('conversation_reads')
          .select('conversation_id, user_id, last_read_at')
          .in('conversation_id', convIds)
          .eq('user_id', liveUserId),
      ]);
      if (convsRes.error) throw convsRes.error;
      if (partsRes.error) throw partsRes.error;
      if (msgsRes.error) throw msgsRes.error;
      if (readsRes.error) throw readsRes.error;

      const rawMessages = ((msgsRes.data ?? []) as DataMessageRow[]).map(toMessage);
      const messages = await hydrateLiveMessages(rawMessages);
      if (requestId !== liveRequestRef.current) return;

      setLiveData({
        currentUserId: liveUserId,
        profiles,
        conversations: (convsRes.data ?? []) as ConversationRow[],
        participants: (partsRes.data ?? []) as ParticipantRow[],
        reads: (readsRes.data ?? []) as ReadRow[],
        messages,
      });
      setError(null);
    } catch (err) {
      if (requestId !== liveRequestRef.current) return;
      console.error('Failed to load workspace:', err);
      setError('We could not load your conversations just now. Check your connection and try again.');
    }
  }, [mode, configured, liveUserId]);

  useEffect(() => {
    if (mode !== 'live') return;
    if (!configured) {
      setError(CONFIG_ERROR_MESSAGE);
      setConnection('offline');
      setLoading(false);
      return;
    }
    if (!liveUserId) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    loadLiveWorkspace().finally(() => {
      if (!cancelled) setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [mode, configured, liveUserId, loadLiveWorkspace]);

  const reload = useCallback(async () => {
    if (mode === 'live') await loadLiveWorkspace();
  }, [mode, loadLiveWorkspace]);

  /* ------------------------------------------------------------------ */
  /*  Live backend: realtime workspace subscription                      */
  /* ------------------------------------------------------------------ */

  const onIncomingLiveMessage = useCallback(
    (row: DataMessageRow) => {
      const current = dataRef.current;
      if (!current.conversations.some((conversation) => conversation.id === row.conversation_id)) {
        void loadLiveWorkspace();
        return;
      }
      if (current.messages.some((message) => message.id === row.id)) return;

      const incoming = toMessage(row);
      const isFromOther = row.sender_id !== current.currentUserId;
      const isActiveAndVisible = activeIdRef.current === row.conversation_id && document.visibilityState === 'visible';
      const shouldAutoRead = isFromOther && isActiveAndVisible;
      const now = new Date().toISOString();

      setLiveData((prev) => {
        if (prev.messages.some((message) => message.id === incoming.id)) return prev;
        return {
          ...prev,
          messages: [...prev.messages, incoming],
          reads: shouldAutoRead
            ? upsertRead(prev.reads, incoming.conversation_id, prev.currentUserId, now)
            : prev.reads,
        };
      });

      if (incoming.image_path) {
        const path = incoming.image_path;
        void createSignedUrl(path).then((url) => {
          setLiveData((prev) => ({
            ...prev,
            messages: prev.messages.map((message) =>
              message.id === incoming.id ? { ...message, image_url: url } : message,
            ),
          }));
        });
      }

      if (shouldAutoRead) {
        void supabase.rpc('mark_conversation_read', { p_conversation_id: row.conversation_id }).then(({ error }) => {
          if (error) console.warn('Auto mark-read failed:', error.message);
        });
      } else if (isFromOther) {
        const sender = current.profiles.find((profile) => profile.id === row.sender_id);
        notify(`${sender?.display_name ?? 'Someone'} on Petalie`, {
          body: messagePreview(incoming),
          tag: `petalie-${row.conversation_id}`,
        });
      }
    },
    [loadLiveWorkspace, notify],
  );

  const onLiveProfileChange = useCallback((row: DataProfileRow) => {
    const profile = toProfile(row);
    setLiveData((prev) => {
      const exists = prev.profiles.some((item) => item.id === profile.id);
      return {
        ...prev,
        profiles: exists
          ? prev.profiles.map((item) => (item.id === profile.id ? profile : item))
          : [...prev.profiles, profile],
      };
    });
  }, []);

  useEffect(() => {
    if (mode !== 'live' || !configured || !liveUserId) return;

    let disposed = false;
    let channel: RealtimeChannel | null = null;
    let retryTimer: number | undefined;
    let retryCount = 0;
    let hasSubscribedOnce = false;

    const detach = () => {
      if (channel) {
        const old = channel;
        channel = null;
        void supabase.removeChannel(old);
      }
    };

    const attach = () => {
      if (disposed) return;
      setConnection(retryCount > 0 ? 'reconnecting' : 'connecting');
      const ch = supabase.channel(
        `petalie-workspace:${liveUserId}:${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      );

      ch.on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, (payload) => {
        onIncomingLiveMessage(payload.new as unknown as DataMessageRow);
      })
        .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'profiles' }, (payload) => {
          onLiveProfileChange(payload.new as unknown as DataProfileRow);
        })
        .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'profiles' }, (payload) => {
          onLiveProfileChange(payload.new as unknown as DataProfileRow);
        })
        .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'conversation_participants' }, (payload) => {
          const row = payload.new as unknown as ParticipantRow;
          if (row.user_id === liveUserId) void loadLiveWorkspace();
        })
        .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'conversations' }, () => {
          void loadLiveWorkspace();
        })
        .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'conversations' }, (payload) => {
          const row = payload.new as unknown as ConversationRow;
          setLiveData((prev) => ({
            ...prev,
            conversations: prev.conversations.map((conversation) =>
              conversation.id === row.id ? { ...conversation, updated_at: row.updated_at } : conversation,
            ),
          }));
        })
        .subscribe((status) => {
          if (disposed || channel !== ch) return;
          if (status === 'SUBSCRIBED') {
            retryCount = 0;
            setConnection('connected');
            if (hasSubscribedOnce) void loadLiveWorkspace();
            hasSubscribedOnce = true;
          } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
            setConnection('reconnecting');
            scheduleReconnect();
          } else if (status === 'CLOSED') {
            setConnection('reconnecting');
            scheduleReconnect();
          }
        });
      channel = ch;
    };

    const scheduleReconnect = () => {
      if (disposed) return;
      window.clearTimeout(retryTimer);
      const delay = Math.min(15000, 1500 * 2 ** retryCount);
      retryCount += 1;
      retryTimer = window.setTimeout(() => {
        if (disposed) return;
        detach();
        attach();
      }, delay);
    };

    const onOnline = () => {
      if (disposed) return;
      window.clearTimeout(retryTimer);
      retryCount = 0;
      detach();
      attach();
      void loadLiveWorkspace();
    };
    const onOffline = () => {
      if (!disposed) setConnection('offline');
    };

    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    attach();

    return () => {
      disposed = true;
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      window.clearTimeout(retryTimer);
      detach();
    };
  }, [
    mode,
    configured,
    liveUserId,
    loadLiveWorkspace,
    onIncomingLiveMessage,
    onLiveProfileChange,
  ]);

  /* ------------------------------------------------------------------ */
  /*  Live backend: presence + last seen heartbeat                       */
  /* ------------------------------------------------------------------ */

  useEffect(() => {
    if (mode === 'demo') {
      setOnlineIds(new Set(DEMO_ONLINE_IDS));
      setConnection('connected');
      return;
    }
    if (!configured || !liveUserId) return;

    let disposed = false;
    const channel = supabase.channel(PRESENCE_CHANNEL, {
      config: { presence: { key: liveUserId, enabled: true } },
    });

    const applyPresence = () => {
      if (disposed) return;
      const state = channel.presenceState<{ user_id?: string }>();
      const ids = new Set<string>();
      for (const [key, presences] of Object.entries(state)) {
        if (Array.isArray(presences) && presences.length > 0) ids.add(key);
      }
      ids.add(liveUserId);
      setOnlineIds(ids);
    };

    channel
      .on('presence', { event: 'sync' }, applyPresence)
      .on('presence', { event: 'join' }, applyPresence)
      .on('presence', { event: 'leave' }, applyPresence);

    channel.subscribe((status) => {
      if (disposed) return;
      if (status === 'SUBSCRIBED') {
        void channel.track({
          user_id: liveUserId,
          online_at: new Date().toISOString(),
        });
      }
    });

    return () => {
      disposed = true;
      void supabase.removeChannel(channel);
    };
  }, [mode, configured, liveUserId]);

  useEffect(() => {
    if (mode !== 'live' || !configured || !liveUserId) return;
    let lastTouch = 0;
    const touch = () => {
      if (Date.now() - lastTouch < 8000) return;
      lastTouch = Date.now();
      void supabase
        .from('profiles')
        .update({ last_seen_at: new Date().toISOString() })
        .eq('id', liveUserId);
    };
    touch();
    const interval = window.setInterval(() => {
      if (document.visibilityState === 'visible') touch();
    }, 60000);
    const onVisibility = () => touch();
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [mode, configured, liveUserId]);

  /* ------------------------------------------------------------------ */
  /*  Reading state                                                      */
  /* ------------------------------------------------------------------ */

  const markRead = useCallback(
    async (conversationId: string) => {
      const now = new Date().toISOString();
      if (mode === 'demo') {
        const current = demoRef.current;
        if (!current) return;
        const target = current.conversations.find((conversation) => conversation.id === conversationId);
        if (!target) return;
        const hasUnread = current.messages.some(
          (message) =>
            message.conversation_id === conversationId &&
            message.sender_id !== current.currentUserId &&
            (!target.last_read_at || new Date(message.created_at).getTime() > new Date(target.last_read_at).getTime()),
        );
        if (!hasUnread) return;
        applyDemoState({
          ...current,
          conversations: current.conversations.map((conversation) =>
            conversation.id === conversationId ? { ...conversation, last_read_at: now } : conversation,
          ),
        });
        return;
      }
      if (!configured || !liveUserId) return;

      setLiveData((prev) => ({
        ...prev,
        reads: upsertRead(prev.reads, conversationId, prev.currentUserId, now),
      }));
      const { error: rpcError } = await supabase.rpc('mark_conversation_read', {
        p_conversation_id: conversationId,
      });
      if (rpcError) {
        console.warn('Could not save read state:', rpcError.message);
      }
    },
    [mode, configured, liveUserId, applyDemoState],
  );

  // Mark the open conversation as read when it is visible, and again whenever
  // the tab comes back into focus with unread messages waiting.
  const activeConversation = useMemo(
    () => conversations.find((conversation) => conversation.id === activeConversationId) ?? null,
    [conversations, activeConversationId],
  );
  const activeUnreadCount = activeConversation?.unread_count ?? 0;

  useEffect(() => {
    if (!activeConversationId || loading) return;
    const markIfVisible = () => {
      if (document.visibilityState !== 'visible') return;
      const latest = dataRef.current;
      const target = buildConversations(latest).find((conversation) => conversation.id === activeConversationId);
      if (target && target.unread_count > 0) void markRead(activeConversationId);
    };
    markIfVisible();
    document.addEventListener('visibilitychange', markIfVisible);
    return () => document.removeEventListener('visibilitychange', markIfVisible);
  }, [activeConversationId, activeUnreadCount, loading, markRead]);

  const markAllRead = useCallback(async () => {
    const unread = conversations.filter((conversation) => conversation.unread_count > 0);
    await Promise.all(unread.map((conversation) => markRead(conversation.id)));
  }, [conversations, markRead]);

  /* ------------------------------------------------------------------ */
  /*  Sending, starting conversations, profile updates                   */
  /* ------------------------------------------------------------------ */

  const startConversation = useCallback(
    async (otherUserId: string): Promise<string> => {
      const current = dataRef.current;
      if (!current.currentUserId || otherUserId === current.currentUserId) {
        throw new Error('Please choose someone else to write to.');
      }
      if (mode === 'demo') {
        const state = demoRef.current;
        if (!state) throw new Error('The demo room is still waking up. Try again in a moment.');
        const existing = state.conversations.find(
          (conversation) =>
            conversation.participant_ids.length === 2 &&
            conversation.participant_ids.includes(state.currentUserId) &&
            conversation.participant_ids.includes(otherUserId),
        );
        if (existing) return existing.id;
        const now = new Date().toISOString();
        const id = `demo-conv-${makeId()}`;
        const conversation: DemoConversationRow = {
          id,
          created_at: now,
          updated_at: now,
          last_read_at: now,
          participant_ids: [state.currentUserId, otherUserId],
        };
        applyDemoState({ ...state, conversations: [conversation, ...state.conversations] });
        return id;
      }
      if (!configured) throw new Error(CONFIG_ERROR_MESSAGE);

      const { data: conversationId, error: rpcError } = await supabase.rpc('start_conversation', {
        p_other_user_id: otherUserId,
      });
      if (rpcError) throw new Error(friendlySendError(rpcError));
      if (!conversationId) throw new Error('The conversation could not be started. Please try again.');
      await loadLiveWorkspace();
      return conversationId as string;
    },
    [mode, configured, applyDemoState, loadLiveWorkspace],
  );

  const sendMessage = useCallback(
    async (conversationId: string, content: string, file?: File | null): Promise<void> => {
      const text = content.trim();
      if (!text && !file) throw new Error('Write a little something or add a photo first.');
      if (text.length > MAX_MESSAGE_LENGTH) {
        throw new Error(`Messages can be up to ${MAX_MESSAGE_LENGTH.toLocaleString()} characters.`);
      }
      if (file) {
        const validation = validatePhoto(file);
        if (validation) throw new Error(validation);
      }

      if (mode === 'demo') {
        const state = demoRef.current;
        if (!state) throw new Error('The demo room is still waking up. Try again in a moment.');
        if (!state.conversations.some((conversation) => conversation.id === conversationId)) {
          throw new Error('That conversation is not available in the demo room.');
        }
        let imagePath: string | null = null;
        if (file) {
          try {
            imagePath = await readFileAsDataURL(file);
          } catch (err) {
            throw new Error(errorMessage(err, 'We could not read that photo. Please try another one.'));
          }
        }
        const now = new Date().toISOString();
        const row: DataMessageRow = {
          id: `demo-msg-${makeId()}`,
          conversation_id: conversationId,
          sender_id: state.currentUserId,
          content: text,
          image_path: imagePath,
          created_at: now,
        };
        applyDemoState({
          ...state,
          messages: [...state.messages, row],
          conversations: state.conversations.map((conversation) =>
            conversation.id === conversationId ? { ...conversation, updated_at: now } : conversation,
          ),
        });
        return;
      }

      if (!configured || !liveUserId) throw new Error(CONFIG_ERROR_MESSAGE);

      let uploadedPath: string | null = null;
      if (file) {
        const extension = photoExtension(file);
        uploadedPath = `${liveUserId}/${conversationId}/${makeId()}.${extension}`;
        const { error: uploadError } = await supabase.storage.from(PHOTO_BUCKET).upload(uploadedPath, file, {
          contentType: file.type,
          upsert: false,
          cacheControl: '3600',
        });
        if (uploadError) throw new Error(friendlySendError(uploadError));
      }

      let row: DataMessageRow;
      try {
        const { data: inserted, error: insertError } = await supabase
          .from('messages')
          .insert({
            conversation_id: conversationId,
            sender_id: liveUserId,
            content: text,
            image_path: uploadedPath,
          })
          .select(MESSAGE_COLUMNS)
          .single();
        if (insertError) throw insertError;
        row = inserted as DataMessageRow;
      } catch (err) {
        if (uploadedPath) {
          void supabase.storage.from(PHOTO_BUCKET).remove([uploadedPath]);
        }
        throw new Error(friendlySendError(err));
      }

      const message = toMessage(row);
      if (message.image_path) {
        message.image_url = await createSignedUrl(message.image_path);
      }

      // Append immediately, then let the realtime event dedupe by message id.
      setLiveData((prev) => {
        const exists = prev.messages.some((item) => item.id === message.id);
        return {
          ...prev,
          conversations: prev.conversations.some((conversation) => conversation.id === conversationId)
            ? prev.conversations
            : [
                ...prev.conversations,
                {
                  id: conversationId,
                  created_at: message.created_at,
                  updated_at: message.created_at,
                },
              ],
          messages: exists
            ? prev.messages.map((item) => (item.id === message.id ? { ...item, ...message } : item))
            : [...prev.messages, message],
          reads: upsertRead(prev.reads, conversationId, prev.currentUserId, new Date().toISOString()),
        };
      });
    },
    [mode, configured, liveUserId, applyDemoState],
  );

  const updateProfile = useCallback(
    async (patch: { display_name: string; status_text: string; avatar_key: AvatarKey }) => {
      const displayName = patch.display_name.trim().replace(/\s+/g, ' ');
      const statusText = patch.status_text.trim().replace(/\s+/g, ' ');
      if (displayName.length < 2) throw new Error('Your name needs at least 2 characters.');
      if (displayName.length > 40) throw new Error('Please keep your name under 40 characters.');
      if (statusText.length > 90) throw new Error('Please keep your note under 90 characters.');
      if (!isAvatarKey(patch.avatar_key)) throw new Error('Please choose one of the illustrated avatars.');

      if (mode === 'demo') {
        const current = demoRef.current;
        if (!current) throw new Error('The demo room is still waking up.');
        applyDemoState({
          ...current,
          profiles: current.profiles.map((profile) =>
            profile.id === current.currentUserId
              ? { ...profile, display_name: displayName, status_text: statusText, avatar_key: patch.avatar_key }
              : profile,
          ),
        });
        return;
      }
      if (!configured || !liveUserId) throw new Error(CONFIG_ERROR_MESSAGE);

      const { data: updated, error: updateError } = await supabase
        .from('profiles')
        .update({
          display_name: displayName,
          status_text: statusText,
          avatar_key: patch.avatar_key,
          updated_at: new Date().toISOString(),
        })
        .eq('id', liveUserId)
        .select(PROFILE_COLUMNS)
        .single();
      if (updateError) throw new Error(friendlySendError(updateError));
      const profile = toProfile(updated as DataProfileRow);
      setLiveData((prev) => ({
        ...prev,
        profiles: prev.profiles.map((item) => (item.id === profile.id ? profile : item)),
      }));
      await auth.refreshUser();
    },
    [mode, configured, liveUserId, applyDemoState, auth],
  );

  /* ------------------------------------------------------------------ */
  /*  Derived notification state                                         */
  /* ------------------------------------------------------------------ */

  const notifications = useMemo<NotificationItem[]>(() => {
    return conversations
      .filter((conversation) => conversation.unread_count > 0)
      .map((conversation) => ({
        id: conversation.id,
        conversation_id: conversation.id,
        sender: conversation.other,
        preview: messagePreview(conversation.last_message),
        created_at: conversation.last_message?.created_at ?? conversation.updated_at,
        count: conversation.unread_count,
      }));
  }, [conversations]);

  const unreadTotal = useMemo(
    () => conversations.reduce((total, conversation) => total + conversation.unread_count, 0),
    [conversations],
  );

  const requestBrowserNotifications = useCallback(async () => {
    const result = await requestPermission();
    if (result === 'granted') {
      notify('Petalie notifications are on', { body: 'We will wave at you when a new message arrives.' });
    }
    return result;
  }, [requestPermission, notify]);

  const value = useMemo<ChatContextValue>(
    () => ({
      mode,
      configured,
      currentUser,
      users,
      conversations,
      messagesByConversation,
      activeConversationId,
      setActiveConversationId,
      loading,
      error,
      connection,
      onlineIds,
      unreadTotal,
      notifications,
      notificationSupported: supported,
      notificationPermission: permission,
      requestBrowserNotifications,
      startConversation,
      sendMessage,
      markRead,
      markAllRead,
      updateProfile,
      resetDemo,
      reload,
    }),
    [
      mode,
      configured,
      currentUser,
      users,
      conversations,
      messagesByConversation,
      activeConversationId,
      setActiveConversationId,
      loading,
      error,
      connection,
      onlineIds,
      unreadTotal,
      notifications,
      supported,
      permission,
      requestBrowserNotifications,
      startConversation,
      sendMessage,
      markRead,
      markAllRead,
      updateProfile,
      resetDemo,
      reload,
    ],
  );

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
}

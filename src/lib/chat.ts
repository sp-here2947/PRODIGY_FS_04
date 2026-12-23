import type { Conversation, Message, Profile } from './types';

export interface ConversationRow {
  id: string;
  created_at: string;
  updated_at: string;
}

export interface ParticipantRow {
  conversation_id: string;
  user_id: string;
}

export interface ReadRow {
  conversation_id: string;
  user_id: string;
  last_read_at: string;
}

/** Normalised room data shared by the live Supabase backend and the local demo backend. */
export interface RoomData {
  currentUserId: string;
  profiles: Profile[];
  conversations: ConversationRow[];
  participants: ParticipantRow[];
  reads: ReadRow[];
  messages: Message[];
}

export const EMPTY_ROOM: RoomData = {
  currentUserId: '',
  profiles: [],
  conversations: [],
  participants: [],
  reads: [],
  messages: [],
};

export function byCreatedAt(a: { created_at: string }, b: { created_at: string }) {
  return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
}

export function buildConversations(data: RoomData): Conversation[] {
  const profileById = new Map(data.profiles.map((profile) => [profile.id, profile]));
  const participantsByConversation = new Map<string, string[]>();
  for (const row of data.participants) {
    const list = participantsByConversation.get(row.conversation_id) ?? [];
    list.push(row.user_id);
    participantsByConversation.set(row.conversation_id, list);
  }

  const messagesByConversation = new Map<string, Message[]>();
  for (const msg of data.messages) {
    const list = messagesByConversation.get(msg.conversation_id) ?? [];
    list.push(msg);
    messagesByConversation.set(msg.conversation_id, list);
  }

  const readByConversation = new Map<string, string>();
  for (const read of data.reads) {
    if (read.user_id === data.currentUserId) readByConversation.set(read.conversation_id, read.last_read_at);
  }

  const result: Conversation[] = data.conversations.map((conv) => {
    const participantIds = participantsByConversation.get(conv.id) ?? [];
    const participants = participantIds
      .map((id) => profileById.get(id))
      .filter((profile): profile is Profile => Boolean(profile));
    const others = participants.filter((profile) => profile.id !== data.currentUserId);
    const messages = messagesByConversation.get(conv.id) ?? [];
    const lastMessage = messages.length > 0 ? messages[messages.length - 1] : null;
    const lastReadAt = readByConversation.get(conv.id) ?? null;
    const readTime = lastReadAt ? new Date(lastReadAt).getTime() : 0;
    const unreadCount = messages.filter(
      (msg) => msg.sender_id !== data.currentUserId && new Date(msg.created_at).getTime() > readTime,
    ).length;

    let maxActivity = new Date(conv.updated_at || conv.created_at).getTime();
    for (const msg of messages) {
      const t = new Date(msg.created_at).getTime();
      if (t > maxActivity) maxActivity = t;
    }

    return {
      id: conv.id,
      created_at: conv.created_at,
      updated_at: new Date(maxActivity).toISOString(),
      participants,
      other: others.length === 1 ? others[0] : null,
      last_message: lastMessage,
      last_read_at: lastReadAt,
      unread_count: unreadCount,
      is_group: others.length > 1,
      title: null,
    } satisfies Conversation;
  });

  return result.sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime());
}

export function groupMessagesByConversation(messages: Message[]): Record<string, Message[]> {
  const grouped: Record<string, Message[]> = {};
  for (const msg of messages) {
    if (!grouped[msg.conversation_id]) grouped[msg.conversation_id] = [];
    grouped[msg.conversation_id].push(msg);
  }
  for (const key of Object.keys(grouped)) grouped[key].sort(byCreatedAt);
  return grouped;
}

export function displayNameFor(conversation: Conversation, fallback = 'Conversation'): string {
  return conversation.other?.display_name ?? conversation.title ?? fallback;
}

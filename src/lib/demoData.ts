import type { DataMessageRow, DataProfileRow, Message, Profile } from './types';

export const DEMO_STATE_VERSION = 3;
export const DEMO_CURRENT_USER_ID = 'demo-user-luna';
export const DEMO_CHANNEL_NAME = 'petalie-demo-room-v3';

export const DEMO_ONLINE_IDS = [
  'demo-user-luna',
  'demo-user-maya',
  'demo-user-jun',
  'demo-user-sora',
] as const;

export interface DemoConversationRow {
  id: string;
  created_at: string;
  updated_at: string;
  last_read_at: string | null;
  participant_ids: string[];
}

export interface DemoState {
  version: number;
  currentUserId: string;
  profiles: DataProfileRow[];
  conversations: DemoConversationRow[];
  messages: DataMessageRow[];
}

/** Fixed clock time on a previous day — always in the past. */
function daysAgoIso(daysAgo: number, hour: number, minute = 0): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

/**
 * A moment earlier today, expressed as "N minutes ago".
 * Using relative offsets for today's messages keeps the demo feeling live
 * whenever it is opened (morning or late night) without ever seeding a
 * message in the future or breaking chronological order inside a chat.
 */
function minutesAgoIso(minutesAgo: number): string {
  return new Date(Date.now() - minutesAgo * 60_000).toISOString();
}

function message(
  id: string,
  conversationId: string,
  senderId: string,
  content: string,
  createdAt: string,
  imagePath: string | null = null,
): DataMessageRow {
  return {
    id,
    conversation_id: conversationId,
    sender_id: senderId,
    content,
    image_path: imagePath,
    created_at: createdAt,
  };
}

export function buildSeedDemoState(): DemoState {
  const luna = DEMO_CURRENT_USER_ID;

  const profiles: DataProfileRow[] = [
    {
      id: luna,
      display_name: 'Luna Hart',
      avatar_key: 'luna',
      avatar_url: null,
      status_text: 'Collecting tiny moments & warm cups of tea.',
      last_seen_at: new Date().toISOString(),
      created_at: daysAgoIso(40, 10),
    },
    {
      id: 'demo-user-maya',
      display_name: 'Maya Chen',
      avatar_key: 'maya',
      avatar_url: null,
      status_text: 'Probably sketching in a café somewhere.',
      last_seen_at: new Date().toISOString(),
      created_at: daysAgoIso(38, 12),
    },
    {
      id: 'demo-user-jun',
      display_name: 'Jun Park',
      avatar_key: 'jun',
      avatar_url: null,
      status_text: 'Movie night curator. Bring snacks.',
      last_seen_at: new Date().toISOString(),
      created_at: daysAgoIso(36, 15),
    },
    {
      id: 'demo-user-elodie',
      display_name: 'Elodie Laurent',
      avatar_key: 'elodie',
      avatar_url: null,
      status_text: 'Pressed flowers, slow mornings, soft playlists.',
      last_seen_at: minutesAgoIso(120),
      created_at: daysAgoIso(35, 9),
    },
    {
      id: 'demo-user-sora',
      display_name: 'Sora Takahashi',
      avatar_key: 'sora',
      avatar_url: null,
      status_text: 'Doodling my way through the week.',
      last_seen_at: new Date().toISOString(),
      created_at: daysAgoIso(31, 18),
    },
    {
      id: 'demo-user-nina',
      display_name: 'Nina Okafor',
      avatar_key: 'nina',
      avatar_url: null,
      status_text: 'Will trade baked goods for cat photos.',
      last_seen_at: daysAgoIso(1, 20, 15),
      created_at: daysAgoIso(29, 11),
    },
  ];

  const d = daysAgoIso;
  const t = minutesAgoIso;
  const messages: DataMessageRow[] = [
    // ── Maya · the rainy-day bookshop (2 unread, newest overall) ──────
    message('demo-m-101', 'demo-conv-maya', 'demo-user-maya', 'okay so I found the tiniest bookshop on my walk home today', d(1, 18, 42)),
    message('demo-m-102', 'demo-conv-maya', luna, 'stop. was there a window seat?', d(1, 18, 44)),
    message('demo-m-103', 'demo-conv-maya', 'demo-user-maya', 'obviously. AND a cat named Biscuit who guards the poetry shelf', d(1, 18, 45)),
    message('demo-m-104', 'demo-conv-maya', luna, 'Biscuit has my whole heart already', d(1, 18, 47)),
    message('demo-m-105', 'demo-conv-maya', 'demo-user-maya', 'sending you a little piece of my afternoon', t(38), '/images/photo-cafe.svg'),
    message('demo-m-106', 'demo-conv-maya', luna, 'oh that latte looks like a cloud. I am so jealous', t(36)),
    message('demo-m-107', 'demo-conv-maya', 'demo-user-maya', 'next rainy Saturday, you are coming with me. non-negotiable', t(34)),
    message('demo-m-108', 'demo-conv-maya', luna, 'deal. I will bring my sketchbook', t(32)),
    message('demo-m-109', 'demo-conv-maya', 'demo-user-maya', 'also!! they have a shelf of letters people wrote to future visitors', t(12)),
    message('demo-m-110', 'demo-conv-maya', 'demo-user-maya', 'we are definitely writing one', t(8)),

    // ── Jun · movie night (all caught up) ─────────────────────────────
    message('demo-m-201', 'demo-conv-jun', 'demo-user-jun', 'critical question: studio ghibli marathon this friday?', d(1, 21, 10)),
    message('demo-m-202', 'demo-conv-jun', luna, 'critical answer: yes. which one first?', d(1, 21, 12)),
    message('demo-m-203', 'demo-conv-jun', 'demo-user-jun', 'we start with Kiki, obviously. then Spirited Away after snacks', d(1, 21, 13)),
    message('demo-m-204', 'demo-conv-jun', luna, 'I will make the honey toast. you handle the blanket fort', d(1, 21, 15)),
    message('demo-m-205', 'demo-conv-jun', 'demo-user-jun', 'blanket fort engineering has begun', t(100)),
    message('demo-m-206', 'demo-conv-jun', luna, 'proud of you. please reinforce the pillow arch this time', t(98)),
    message('demo-m-207', 'demo-conv-jun', 'demo-user-jun', 'ma’am yes ma’am. I will send the snack shortlist after class', t(95)),

    // ── Elodie · pressed flowers (1 unread) ───────────────────────────
    message('demo-m-301', 'demo-conv-elodie', 'demo-user-elodie', 'I pressed the little pansies from Sunday and they actually turned out so sweet', d(1, 16, 20)),
    message('demo-m-302', 'demo-conv-elodie', luna, 'you have to show me. also I still owe you for the tea', d(1, 16, 24)),
    message('demo-m-303', 'demo-conv-elodie', 'demo-user-elodie', 'put them in the scrapbook with the polaroid from your birthday', d(1, 16, 25), '/images/photo-scrapbook.svg'),
    message('demo-m-304', 'demo-conv-elodie', luna, 'okay this is my favorite page of anything ever', d(1, 16, 27)),
    message('demo-m-305', 'demo-conv-elodie', luna, 'I will bring my sticker box next time so we can add the stars', d(1, 16, 30)),
    message('demo-m-306', 'demo-conv-elodie', 'demo-user-elodie', 'also I found the washi tape we were looking for!!', t(55)),

    // ── Sora · lavender before nine (all caught up) ───────────────────
    message('demo-m-401', 'demo-conv-sora', 'demo-user-sora', 'I made you a playlist for when you are getting ready in the morning', d(1, 13, 2)),
    message('demo-m-402', 'demo-conv-sora', luna, 'wait this is so thoughtful. what is it called?', d(1, 13, 3)),
    message('demo-m-403', 'demo-conv-sora', 'demo-user-sora', 'lavender before nine', d(1, 13, 5)),
    message('demo-m-404', 'demo-conv-sora', luna, 'perfect. track one is already on repeat', d(1, 13, 6)),
    message('demo-m-405', 'demo-conv-sora', luna, 'update: I have listened to it three times while working on the zine', t(40)),
    message('demo-m-406', 'demo-conv-sora', 'demo-user-sora', 'that is exactly what it was made for', t(20)),
    message('demo-m-407', 'demo-conv-sora', luna, 'can I doodle a cover for it? I have an idea with a little moon and a cup of tea', t(16)),
    message('demo-m-408', 'demo-conv-sora', 'demo-user-sora', 'please do. I will put it as the cover on the playlist', t(13)),

    // ── Nina · Clementine the cat (3 unread) ──────────────────────────
    message('demo-m-501', 'demo-conv-nina', 'demo-user-nina', 'you will not believe what I just found', d(1, 17, 50)),
    message('demo-m-502', 'demo-conv-nina', luna, 'tell me everything', d(1, 17, 52)),
    message('demo-m-503', 'demo-conv-nina', 'demo-user-nina', 'a cat café two stops from the station. this is Clementine. she has opinions', d(1, 17, 54), '/images/photo-cat.svg'),
    message('demo-m-504', 'demo-conv-nina', luna, 'CLEMENTINE. I would do anything for her', d(1, 17, 56)),
    message('demo-m-505', 'demo-conv-nina', 'demo-user-nina', 'I already planned our whole Saturday around it', d(1, 17, 58)),
    message('demo-m-506', 'demo-conv-nina', 'demo-user-nina', 'they have lavender honey lattes and a little shelf of board games', t(70)),
    message('demo-m-507', 'demo-conv-nina', 'demo-user-nina', 'and the owner said the cats are all rescues looking for quiet reading buddies', t(69)),
    message('demo-m-508', 'demo-conv-nina', 'demo-user-nina', 'so... Saturday at eleven? I will book us the window nook', t(66)),
  ];

  const conversations: DemoConversationRow[] = [
    {
      id: 'demo-conv-maya',
      created_at: d(5, 12, 0),
      updated_at: t(8),
      last_read_at: t(25),
      participant_ids: [luna, 'demo-user-maya'],
    },
    {
      id: 'demo-conv-jun',
      created_at: d(8, 19, 0),
      updated_at: t(95),
      last_read_at: t(93),
      participant_ids: [luna, 'demo-user-jun'],
    },
    {
      id: 'demo-conv-elodie',
      created_at: d(12, 15, 0),
      updated_at: t(55),
      last_read_at: d(1, 16, 35),
      participant_ids: [luna, 'demo-user-elodie'],
    },
    {
      id: 'demo-conv-sora',
      created_at: d(14, 9, 0),
      updated_at: t(13),
      last_read_at: t(10),
      participant_ids: [luna, 'demo-user-sora'],
    },
    {
      id: 'demo-conv-nina',
      created_at: d(6, 17, 0),
      updated_at: t(66),
      last_read_at: d(1, 18, 10),
      participant_ids: [luna, 'demo-user-nina'],
    },
  ];

  return {
    version: DEMO_STATE_VERSION,
    currentUserId: luna,
    profiles,
    conversations,
    messages,
  };
}

/** Convert stored rows into the view models consumed by the shared chat UI. */
export function presentDemoProfiles(state: DemoState): Profile[] {
  return state.profiles.map((row) => ({
    id: row.id,
    display_name: row.display_name,
    avatar_key: (row.avatar_key || 'luna') as Profile['avatar_key'],
    avatar_url: row.avatar_url,
    status_text: row.status_text,
    last_seen_at: row.last_seen_at,
    created_at: row.created_at,
  }));
}

export function presentDemoMessages(rows: DataMessageRow[]): Message[] {
  return rows.map((row) => ({
    ...row,
    image_url: row.image_path,
  }));
}

import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bell,
  BellRing,
  CheckCheck,
  Flower2,
  ImagePlus,
  LoaderCircle,
  LogOut,
  Search,
  Settings,
  Sparkles,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/auth-context';
import { useChat } from '../../context/chat-context';
import { displayNameFor } from '../../lib/chat';
import type { Conversation, Profile } from '../../lib/types';
import {
  cn,
  errorMessage,
  formatListTime,
  formatRelative,
  messagePreview,
  truncate,
} from '../../lib/utils';
import { Logo, TinyCat, WashiTape } from '../illustrations';
import { IconButton, UserAvatar } from '../ui';

type SidebarTab = 'chats' | 'people';

export function Sidebar({ className }: { className?: string }) {
  const navigate = useNavigate();
  const auth = useAuth();
  const chat = useChat();
  const {
    mode,
    currentUser,
    users,
    conversations,
    loading,
    connection,
    onlineIds,
    unreadTotal,
    activeConversationId,
    startConversation,
    markAllRead,
  } = chat;

  const base = mode === 'demo' ? '/demo' : '/app';
  const [tab, setTab] = useState<SidebarTab>('chats');
  const [query, setQuery] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const [startingId, setStartingId] = useState<string | null>(null);
  const [peopleError, setPeopleError] = useState<string | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);
  const notifWrapRef = useRef<HTMLDivElement>(null);

  const cleanQuery = query.trim().toLowerCase();

  const filteredConversations = useMemo(() => {
    if (!cleanQuery) return conversations;
    return conversations.filter((conversation) => {
      const name = displayNameFor(conversation).toLowerCase();
      const preview = messagePreview(conversation.last_message).toLowerCase();
      return name.includes(cleanQuery) || preview.includes(cleanQuery);
    });
  }, [conversations, cleanQuery]);

  const sortedUsers = useMemo(() => {
    return [...users].sort((a, b) => {
      const aOnline = onlineIds.has(a.id) ? 0 : 1;
      const bOnline = onlineIds.has(b.id) ? 0 : 1;
      if (aOnline !== bOnline) return aOnline - bOnline;
      return a.display_name.localeCompare(b.display_name);
    });
  }, [users, onlineIds]);

  const filteredUsers = useMemo(() => {
    if (!cleanQuery) return sortedUsers;
    return sortedUsers.filter(
      (user) =>
        user.display_name.toLowerCase().includes(cleanQuery) ||
        user.status_text.toLowerCase().includes(cleanQuery),
    );
  }, [sortedUsers, cleanQuery]);

  useEffect(() => {
    if (!notifOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setNotifOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [notifOpen]);

  useEffect(() => {
    setPeopleError(null);
  }, [tab]);

  const handleStart = async (profile: Profile) => {
    if (startingId) return;
    setStartingId(profile.id);
    setPeopleError(null);
    try {
      const conversationId = await startConversation(profile.id);
      navigate(`${base}/c/${conversationId}`);
    } catch (err) {
      setPeopleError(errorMessage(err, 'We could not start that chat just now.'));
    } finally {
      setStartingId(null);
    }
  };

  const handleLogout = async () => {
    if (mode === 'demo') {
      navigate('/');
      return;
    }
    setLoggingOut(true);
    try {
      await auth.logout();
      navigate('/', { replace: true });
    } finally {
      setLoggingOut(false);
    }
  };

  const openConversation = (id: string) => {
    setNotifOpen(false);
    navigate(`${base}/c/${id}`);
  };

  const connectionLabel =
    connection === 'connected'
      ? 'Connected'
      : connection === 'connecting'
        ? 'Connecting'
        : connection === 'reconnecting'
          ? 'Reconnecting'
          : 'Offline';

  return (
    <aside
      className={cn(
        'relative h-full w-full shrink-0 flex-col border-r border-lavender/50 bg-[linear-gradient(178deg,#f2eafb_0%,#fbf6ff_42%,#fff9f3_100%)] lg:flex lg:w-[332px] xl:w-[350px]',
        className,
      )}
    >
      {/* top */}
      <div className="relative z-10 shrink-0 px-4 pb-2 pt-4 sm:px-5 sm:pt-5">
        <div className="flex items-center justify-between gap-2">
          <Logo compact onClick={() => navigate(base)} />
          {mode === 'demo' ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-blush bg-white/75 px-2.5 py-1 text-[0.64rem] font-extrabold uppercase tracking-[0.14em] text-plum-700">
              <Sparkles className="h-3 w-3 text-rose-deep" aria-hidden="true" />
              Demo
            </span>
          ) : (
            <span
              className="inline-flex items-center gap-1.5 rounded-full border border-lavender/70 bg-white/70 px-2.5 py-1 text-[0.64rem] font-extrabold uppercase tracking-[0.12em] text-plum-600"
              title={`Realtime connection: ${connectionLabel}`}
            >
              <span
                className={cn(
                  'h-1.5 w-1.5 rounded-full',
                  connection === 'connected' && 'bg-moss',
                  (connection === 'connecting' || connection === 'reconnecting') && 'animate-pulse bg-[#d8ae62]',
                  connection === 'offline' && 'bg-rose-deep',
                )}
              />
              {connectionLabel}
            </span>
          )}
        </div>

        {!currentUser ? (
          <div className="mt-4 flex items-center gap-3 rounded-[22px] border border-white/80 bg-white/65 p-3">
            <div className="skeleton h-12 w-12 rounded-[34%]" />
            <div className="flex-1 space-y-2">
              <div className="skeleton h-3.5 w-28 rounded-full" />
              <div className="skeleton h-2.5 w-36 rounded-full" />
            </div>
          </div>
        ) : (
          <Link
            to={`${base}/settings`}
            className="group mt-4 flex items-center gap-3 rounded-[22px] border border-white/85 bg-white/70 p-2.5 pr-3 shadow-[0_8px_24px_-18px_rgba(68,48,82,0.45)] backdrop-blur transition-all hover:-translate-y-0.5 hover:bg-white hover:shadow-card"
            aria-label="Open your profile and settings"
          >
            <UserAvatar
              avatarKey={currentUser.avatar_key}
              avatarUrl={currentUser.avatar_url}
              name={currentUser.display_name}
              size="lg"
              showPresence
              online
            />
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-1.5">
                <span className="truncate text-[0.93rem] font-extrabold tracking-[-0.01em] text-plum">
                  {currentUser.display_name}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-moss-soft px-1.5 py-0.5 text-[0.58rem] font-extrabold uppercase tracking-wider text-[#466c55]">
                  <span className="h-1 w-1 rounded-full bg-moss" />
                  Online
                </span>
              </span>
              <span className="mt-0.5 block truncate text-[0.72rem] font-semibold text-plum-500">
                {currentUser.status_text || 'A little corner for your people.'}
              </span>
            </span>
            <Settings
              className="h-4 w-4 shrink-0 text-plum-400 transition-transform duration-300 group-hover:rotate-45 group-hover:text-plum-700"
              aria-hidden="true"
            />
          </Link>
        )}

        {mode === 'demo' && (
          <div className="relative mt-3 overflow-hidden rounded-[20px] border border-blush/80 bg-[#fdf1f5]/85 px-3.5 py-2.5 pr-3">
            <WashiTape color="lavender" rotate={-4} className="-left-5 -top-3 !h-4 !w-16 opacity-70" />
            <div className="flex items-start gap-2">
              <TinyCat className="mt-0.5 h-6 w-6 shrink-0" />
              <p className="text-[0.72rem] font-semibold leading-snug text-plum-700">
                <span className="font-extrabold">Demo room.</span> Sample friends, saved only in this browser.{' '}
                <Link to="/signup" className="font-extrabold text-plum-800 underline decoration-dusty/60 underline-offset-2 hover:decoration-plum">
                  Make your own
                </Link>
              </p>
            </div>
          </div>
        )}
      </div>

      {/* search */}
      <div className="relative z-10 shrink-0 px-4 pt-2 sm:px-5">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-plum-400" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search friends or chats"
            aria-label="Search friends or chats"
            className="h-11 w-full rounded-2xl border border-lavender/60 bg-white/75 pl-10 pr-9 text-[0.82rem] font-semibold text-plum shadow-[inset_0_1px_2px_rgba(68,48,82,0.04)] transition-all placeholder:font-medium placeholder:text-plum-300 focus:border-dusty/70 focus:bg-white focus:outline-none focus:ring-4 focus:ring-lavender/30"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-plum-400 transition-colors hover:bg-lilac hover:text-plum"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* tabs */}
        <div className="mt-3 flex rounded-2xl border border-lavender/50 bg-lilac/45 p-1">
          {(
            [
              { id: 'chats' as const, label: 'Chats', count: conversations.length, icon: Flower2 },
              { id: 'people' as const, label: 'People', count: users.length, icon: Users },
            ]
          ).map((item) => {
            const active = tab === item.id;
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={cn(
                  'relative flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-[0.78rem] font-extrabold transition-colors',
                  active ? 'text-plum' : 'text-plum-500 hover:text-plum-700',
                )}
              >
                {active && (
                  <motion.span
                    layoutId="sidebar-tab-pill"
                    className="absolute inset-0 rounded-xl border border-white/80 bg-white shadow-[0_4px_12px_-6px_rgba(68,48,82,0.25)]"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  />
                )}
                <Icon className="relative h-3.5 w-3.5" aria-hidden="true" />
                <span className="relative">{item.label}</span>
                <span
                  className={cn(
                    'relative rounded-full px-1.5 py-0.5 text-[0.62rem] font-extrabold',
                    active ? 'bg-lilac text-plum-700' : 'bg-white/60 text-plum-400',
                  )}
                >
                  {item.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* lists */}
      <div className="scroll-soft relative mt-2 min-h-0 flex-1 overflow-y-auto px-3 pb-2 sm:px-4">
        <AnimatePresence mode="wait" initial={false}>
          {tab === 'chats' ? (
            <motion.div
              key="chats"
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 8 }}
              transition={{ duration: 0.16 }}
              className="space-y-1 py-1"
            >
              {loading && conversations.length === 0 ? (
                <ChatListSkeleton />
              ) : filteredConversations.length === 0 ? (
                <div className="mx-1 mt-4 rounded-[24px] border border-dashed border-lavender bg-white/50 px-5 py-7 text-center">
                  <Flower2 className="mx-auto h-8 w-8 text-dusty" aria-hidden="true" />
                  <p className="mt-2 font-display text-lg font-semibold text-plum">
                    {cleanQuery ? 'No chats match that' : 'A fresh page'}
                  </p>
                  <p className="mt-1 text-xs font-semibold leading-relaxed text-plum-500">
                    {cleanQuery
                      ? 'Try another name or a word from a message.'
                      : 'Find someone you like under People and start a little chat.'}
                  </p>
                  {!cleanQuery && (
                    <button
                      type="button"
                      onClick={() => setTab('people')}
                      className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-lilac px-3.5 py-1.5 text-xs font-extrabold text-plum transition-colors hover:bg-lavender"
                    >
                      <Users className="h-3.5 w-3.5" aria-hidden="true" />
                      Meet your people
                    </button>
                  )}
                </div>
              ) : (
                filteredConversations.map((conversation) => (
                  <ConversationItem
                    key={conversation.id}
                    conversation={conversation}
                    active={activeConversationId === conversation.id}
                    online={conversation.other ? onlineIds.has(conversation.other.id) : false}
                    onSelect={() => openConversation(conversation.id)}
                  />
                ))
              )}
            </motion.div>
          ) : (
            <motion.div
              key="people"
              initial={{ opacity: 0, x: 8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -8 }}
              transition={{ duration: 0.16 }}
              className="space-y-1 py-1"
            >
              {peopleError && (
                <p className="mx-1 mb-2 rounded-xl border border-rose-deep/25 bg-[#fdf0f1] px-3 py-2 text-[0.72rem] font-semibold text-[#8f3c4b]">
                  {peopleError}
                </p>
              )}
              {loading && users.length === 0 ? (
                <ChatListSkeleton />
              ) : filteredUsers.length === 0 ? (
                <div className="mx-1 mt-4 rounded-[24px] border border-dashed border-lavender bg-white/50 px-5 py-7 text-center">
                  <Users className="mx-auto h-8 w-8 text-dusty" aria-hidden="true" />
                  <p className="mt-2 font-display text-lg font-semibold text-plum">
                    {cleanQuery ? 'No one by that name' : 'Your people will appear here'}
                  </p>
                  <p className="mt-1 text-xs font-semibold leading-relaxed text-plum-500">
                    {cleanQuery
                      ? 'Try a different spelling or clear the search.'
                      : 'When a friend creates a Petalie account, you can start chatting right away.'}
                  </p>
                </div>
              ) : (
                filteredUsers.map((person) => (
                  <PeopleItem
                    key={person.id}
                    person={person}
                    online={onlineIds.has(person.id)}
                    busy={startingId === person.id}
                    disabled={Boolean(startingId)}
                    onStart={() => void handleStart(person)}
                  />
                ))
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* footer */}
      <div className="relative z-10 shrink-0 border-t border-lavender/45 bg-white/45 px-4 py-3 backdrop-blur-sm sm:px-5">
        <div className="relative flex items-center gap-2" ref={notifWrapRef}>
          <div className="relative">
            <IconButton
              label={unreadTotal > 0 ? `Notifications, ${unreadTotal} unread` : 'Notifications'}
              onClick={() => setNotifOpen((open) => !open)}
              aria-expanded={notifOpen}
              tone={notifOpen ? 'solid' : 'default'}
            >
              {unreadTotal > 0 ? (
                <BellRing className="h-[18px] w-[18px]" aria-hidden="true" />
              ) : (
                <Bell className="h-[18px] w-[18px]" aria-hidden="true" />
              )}
            </IconButton>
            <AnimatePresence>
              {unreadTotal > 0 && (
                <motion.span
                  key={unreadTotal}
                  initial={{ scale: 0.4, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.4, opacity: 0 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 18 }}
                  className="pointer-events-none absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-cream bg-rose-deep px-1 text-[0.6rem] font-extrabold text-white shadow"
                >
                  {unreadTotal > 9 ? '9+' : unreadTotal}
                </motion.span>
              )}
            </AnimatePresence>
          </div>

          <IconButton
            label="Profile and settings"
            onClick={() => navigate(`${base}/settings`)}
            tone={activeConversationId === null && window.location.pathname.endsWith('/settings') ? 'solid' : 'default'}
          >
            <Settings className="h-[18px] w-[18px]" aria-hidden="true" />
          </IconButton>

          <div className="flex-1" />

          <button
            type="button"
            onClick={() => void handleLogout()}
            disabled={loggingOut}
            className="inline-flex h-11 items-center gap-2 rounded-2xl border border-lavender/60 bg-white/70 px-3.5 text-[0.78rem] font-extrabold text-plum-700 transition-all hover:-translate-y-0.5 hover:border-rose-deep/30 hover:bg-white hover:text-[#9a3d48] disabled:opacity-60"
          >
            {loggingOut ? (
              <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <LogOut className="h-4 w-4" aria-hidden="true" />
            )}
            {mode === 'demo' ? 'Exit demo' : 'Log out'}
          </button>

          <AnimatePresence>
            {notifOpen && (
              <NotificationsPanel
                onClose={() => setNotifOpen(false)}
                onOpenConversation={openConversation}
                onMarkAll={() => void markAllRead()}
              />
            )}
          </AnimatePresence>
        </div>
      </div>
    </aside>
  );
}

function ChatListSkeleton() {
  return (
    <div className="space-y-1 py-1" aria-label="Loading chats" role="status">
      {[0, 1, 2, 3, 4].map((item) => (
        <div key={item} className="flex items-center gap-3 rounded-[22px] px-3 py-3">
          <div className="skeleton h-12 w-12 shrink-0 rounded-[34%]" />
          <div className="flex-1 space-y-2">
            <div className="flex items-center justify-between gap-3">
              <div className="skeleton h-3.5 w-28 rounded-full" />
              <div className="skeleton h-2.5 w-9 rounded-full" />
            </div>
            <div className="skeleton h-2.5 w-full max-w-[170px] rounded-full" />
          </div>
        </div>
      ))}
    </div>
  );
}

function ConversationItem({
  conversation,
  active,
  online,
  onSelect,
}: {
  conversation: Conversation;
  active: boolean;
  online: boolean;
  onSelect: () => void;
}) {
  const other = conversation.other;
  if (!other) return null;
  const name = displayNameFor(conversation);
  const last = conversation.last_message;
  const preview = messagePreview(last);
  const unread = conversation.unread_count > 0;
  const isPhoto = Boolean(last && !last.content.trim() && last.image_path);

  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn(
        'group relative flex w-full items-center gap-3 rounded-[22px] px-2.5 py-2.5 text-left transition-all duration-200 sm:px-3',
        active
          ? 'bg-white shadow-card ring-1 ring-lavender/80'
          : 'hover:bg-white/65 hover:shadow-[0_8px_22px_-18px_rgba(68,48,82,0.45)]',
      )}
      aria-current={active ? 'page' : undefined}
    >
      {active && (
        <motion.span
          layoutId="active-chat-bar"
          className="absolute -left-0.5 top-1/2 h-8 w-1 -translate-y-1/2 rounded-full bg-gradient-to-b from-dusty to-rose-deep"
          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
        />
      )}
      <UserAvatar
        avatarKey={other.avatar_key}
        avatarUrl={other.avatar_url}
        name={other.display_name}
        size="md"
        online={online}
        showPresence
        className="transition-transform duration-200 group-hover:scale-[1.04]"
      />
      <span className="min-w-0 flex-1">
        <span className="flex items-center justify-between gap-2">
          <span className={cn('truncate text-[0.88rem] tracking-[-0.01em] text-plum', unread || active ? 'font-extrabold' : 'font-bold')}>
            {name}
          </span>
          <span className={cn('shrink-0 text-[0.64rem] font-bold', unread ? 'text-rose-deep' : 'text-plum-400')}>
            {last ? formatListTime(last.created_at) : 'New'}
          </span>
        </span>
        <span className="mt-0.5 flex items-center justify-between gap-2">
          <span className={cn('flex min-w-0 items-center gap-1 truncate text-[0.75rem]', unread ? 'font-bold text-plum-700' : 'font-semibold text-plum-500')}>
            {isPhoto && <ImagePlus className="h-3 w-3 shrink-0 text-dusty" aria-hidden="true" />}
            <span className="truncate">{truncate(preview, 46)}</span>
          </span>
          {unread && (
            <motion.span
              initial={{ scale: 0.5 }}
              animate={{ scale: 1 }}
              className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-rose-deep to-[#b86d99] px-1.5 text-[0.62rem] font-extrabold text-white shadow-[0_4px_10px_-4px_rgba(184,109,153,0.9)]"
            >
              {conversation.unread_count > 9 ? '9+' : conversation.unread_count}
            </motion.span>
          )}
        </span>
      </span>
    </button>
  );
}

function PeopleItem({
  person,
  online,
  busy,
  disabled,
  onStart,
}: {
  person: Profile;
  online: boolean;
  busy: boolean;
  disabled: boolean;
  onStart: () => void;
}) {
  return (
    <div className="group flex w-full items-center gap-3 rounded-[22px] px-2.5 py-2.5 transition-colors hover:bg-white/65 sm:px-3">
      <UserAvatar
        avatarKey={person.avatar_key}
        avatarUrl={person.avatar_url}
        name={person.display_name}
        size="md"
        online={online}
        showPresence
      />
      <div className="min-w-0 flex-1">
        <p className="truncate text-[0.88rem] font-extrabold tracking-[-0.01em] text-plum">{person.display_name}</p>
        <p className="mt-0.5 truncate text-[0.72rem] font-semibold text-plum-500">
          {online ? 'Online now' : formatRelative(person.last_seen_at) === 'just now' ? 'Offline' : `Last seen ${formatRelative(person.last_seen_at)}`}
        </p>
        <p className="mt-0.5 truncate text-[0.7rem] font-medium text-plum-400">{person.status_text}</p>
      </div>
      <motion.button
        type="button"
        whileHover={{ scale: 1.06, y: -1 }}
        whileTap={{ scale: 0.94 }}
        onClick={onStart}
        disabled={disabled}
        aria-label={`Start a chat with ${person.display_name}`}
        title={`Say hi to ${person.display_name}`}
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-lilac text-plum-700 transition-colors hover:bg-plum hover:text-cream disabled:opacity-50"
      >
        {busy ? (
          <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
        ) : (
          <UserPlus className="h-4 w-4" aria-hidden="true" />
        )}
      </motion.button>
    </div>
  );
}

function NotificationsPanel({
  onClose,
  onOpenConversation,
  onMarkAll,
}: {
  onClose: () => void;
  onOpenConversation: (id: string) => void;
  onMarkAll: () => void;
}) {
  const {
    notifications,
    mode,
    notificationSupported,
    notificationPermission,
    requestBrowserNotifications,
  } = useChat();
  const [enabling, setEnabling] = useState(false);

  const enableBrowser = async () => {
    setEnabling(true);
    try {
      await requestBrowserNotifications();
    } finally {
      setEnabling(false);
    }
  };

  return (
    <>
      <motion.button
        type="button"
        aria-label="Close notifications"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-30 cursor-default bg-plum/10"
        tabIndex={-1}
      />
      <motion.div
        initial={{ opacity: 0, y: 14, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 10, scale: 0.97 }}
        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
        className="absolute bottom-[calc(100%+12px)] left-0 z-40 w-[min(92vw,340px)] origin-bottom-left overflow-hidden rounded-[26px] border border-white/90 bg-cream shadow-pop"
        role="dialog"
        aria-label="Notifications"
      >
        <div className="relative flex items-center justify-between border-b border-lavender/50 bg-lilac/50 px-4 py-3.5">
          <div>
            <p className="font-display text-lg font-semibold leading-none text-plum">Little nudges</p>
            <p className="mt-1 text-[0.68rem] font-bold text-plum-500">
              {notifications.length > 0 ? `${notifications.length} chat${notifications.length === 1 ? '' : 's'} waiting for you` : 'You are all caught up'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-plum-500 transition-colors hover:bg-white hover:text-plum"
            aria-label="Close notifications panel"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {notificationSupported && (
          <div className="flex items-center justify-between gap-3 border-b border-lavender/40 px-4 py-2.5">
            <div className="flex items-center gap-2">
              <BellRing className="h-3.5 w-3.5 text-dusty" aria-hidden="true" />
              <span className="text-[0.7rem] font-bold text-plum-600">Browser alerts</span>
            </div>
            {notificationPermission === 'granted' ? (
              <span className="text-[0.66rem] font-extrabold text-moss">On</span>
            ) : notificationPermission === 'denied' ? (
              <span className="text-[0.66rem] font-bold text-plum-400">Blocked in browser</span>
            ) : (
              <button
                type="button"
                onClick={() => void enableBrowser()}
                disabled={enabling}
                className="rounded-full bg-lilac px-2.5 py-1 text-[0.66rem] font-extrabold text-plum-700 transition-colors hover:bg-lavender disabled:opacity-60"
              >
                {enabling ? 'Asking…' : 'Turn on'}
              </button>
            )}
          </div>
        )}

        <div className="scroll-soft max-h-[290px] overflow-y-auto p-2">
          {notifications.length === 0 ? (
            <div className="px-4 py-7 text-center">
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-lilac">
                <CheckCheck className="h-5 w-5 text-dusty" aria-hidden="true" />
              </span>
              <p className="mt-3 font-display text-base font-semibold text-plum">No new messages</p>
              <p className="mt-1 text-[0.72rem] font-semibold text-plum-500">
                When someone writes, their note will wait for you here.
              </p>
            </div>
          ) : (
            notifications.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onOpenConversation(item.conversation_id)}
                className="flex w-full items-start gap-3 rounded-2xl px-2.5 py-2.5 text-left transition-colors hover:bg-lilac/60"
              >
                {item.sender && (
                  <UserAvatar
                    avatarKey={item.sender.avatar_key}
                    avatarUrl={item.sender.avatar_url}
                    name={item.sender.display_name}
                    size="sm"
                  />
                )}
                <span className="min-w-0 flex-1">
                  <span className="flex items-center justify-between gap-2">
                    <span className="truncate text-[0.8rem] font-extrabold text-plum">{item.sender?.display_name ?? 'New message'}</span>
                    <span className="shrink-0 text-[0.62rem] font-bold text-plum-400">{formatListTime(item.created_at)}</span>
                  </span>
                  <span className="mt-0.5 block truncate text-[0.72rem] font-semibold text-plum-500">{truncate(item.preview, 48)}</span>
                  <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-blush/70 px-2 py-0.5 text-[0.6rem] font-extrabold text-plum-700">
                    {item.count} new message{item.count === 1 ? '' : 's'}
                  </span>
                </span>
              </button>
            ))
          )}
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-lavender/50 bg-white/50 px-4 py-2.5">
          <span className="text-[0.64rem] font-bold text-plum-400">
            {mode === 'demo' ? 'Demo room · saved locally' : 'Unread messages across your chats'}
          </span>
          <button
            type="button"
            onClick={onMarkAll}
            disabled={notifications.length === 0}
            className="rounded-full px-2 py-1 text-[0.68rem] font-extrabold text-plum-700 transition-colors hover:bg-lilac disabled:cursor-default disabled:opacity-40"
          >
            Mark all read
          </button>
        </div>
      </motion.div>
    </>
  );
}

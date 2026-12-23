import { useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, LoaderCircle, LockKeyhole, Sparkles, WifiOff } from 'lucide-react';
import { useChat } from '../../context/chat-context';
import type { Conversation } from '../../lib/types';
import { formatLastSeen } from '../../lib/utils';
import { WashiTape } from '../illustrations';
import { UserAvatar } from '../ui';
import { Composer } from './Composer';
import { Lightbox } from './Lightbox';
import { MessageList } from './MessageList';

export function ChatWindow({ conversation }: { conversation: Conversation }) {
  const navigate = useNavigate();
  const {
    mode,
    currentUser,
    onlineIds,
    messagesByConversation,
    loading,
    connection,
    error,
  } = useChat();
  const [lightboxSrc, setLightboxSrc] = useState<string | null>(null);
  const base = mode === 'demo' ? '/demo' : '/app';

  const other = conversation.other;
  const displayName = other?.display_name ?? 'Your conversation';
  const isOnline = other ? onlineIds.has(other.id) : false;
  const messages = messagesByConversation[conversation.id] ?? [];
  const closeLightbox = useCallback(() => setLightboxSrc(null), []);

  const presenceLabel = other
    ? isOnline
      ? 'Online now'
      : formatLastSeen(other.last_seen_at)
    : 'Private conversation';

  return (
    <motion.section
      initial={{ opacity: 0.6 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.22 }}
      className="relative flex h-full min-h-0 w-full flex-col overflow-hidden bg-cream"
      aria-label={`Conversation with ${displayName}`}
    >
      {/* Header */}
      <header className="relative z-20 flex h-[72px] shrink-0 items-center gap-2.5 border-b border-lavender/55 bg-cream/90 px-3 backdrop-blur-md sm:gap-3 sm:px-5">
        <WashiTape color="blush" rotate={-8} className="-top-2 left-24 hidden !h-4 !w-20 opacity-50 md:block" />
        <button
          type="button"
          onClick={() => navigate(base)}
          aria-label="Back to all chats"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl text-plum-600 transition-colors hover:bg-lilac lg:hidden"
        >
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
        </button>

        {other && (
          <UserAvatar
            avatarKey={other.avatar_key}
            avatarUrl={other.avatar_url}
            name={other.display_name}
            size="md"
            online={isOnline}
            showPresence
          />
        )}

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h1 className="truncate font-display text-[1.18rem] font-semibold leading-tight tracking-[-0.02em] text-plum sm:text-[1.3rem]">
              {displayName}
            </h1>
            {mode === 'demo' && (
              <span className="hidden shrink-0 items-center gap-1 rounded-full border border-blush bg-[#fdf1f5] px-2 py-0.5 text-[0.58rem] font-extrabold uppercase tracking-[0.12em] text-plum-700 sm:inline-flex">
                <Sparkles className="h-2.5 w-2.5 text-rose-deep" aria-hidden="true" />
                Demo chat
              </span>
            )}
          </div>
          <p className="mt-0.5 flex items-center gap-1.5 text-[0.72rem] font-bold text-plum-500">
            {isOnline && (
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-moss opacity-60" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-moss" />
              </span>
            )}
            <span className={isOnline ? 'text-[#4c745a]' : 'text-plum-400'}>{presenceLabel}</span>
            {other?.status_text && (
              <>
                <span className="hidden text-plum-300 sm:inline">·</span>
                <span className="hidden truncate font-semibold text-plum-400 sm:inline">{other.status_text}</span>
              </>
            )}
          </p>
        </div>

        <div className="hidden shrink-0 items-center gap-2 rounded-full border border-lavender/60 bg-white/65 px-3.5 py-2 text-[0.68rem] font-extrabold text-plum-500 md:flex">
          <LockKeyhole className="h-3.5 w-3.5 text-dusty" aria-hidden="true" />
          Just between you two
        </div>
      </header>

      {/* Connection / error notices */}
      {(connection === 'reconnecting' || connection === 'offline' || connection === 'connecting') && mode === 'live' && (
        <div className="flex shrink-0 items-center justify-center gap-2 border-b border-[#f0dfc6] bg-[#fdf6e8] px-4 py-2 text-[0.72rem] font-bold text-[#876232]" role="status">
          {connection === 'offline' ? (
            <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <LoaderCircle className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
          )}
          {connection === 'offline'
            ? 'You are offline. Messages will send again once you reconnect.'
            : connection === 'reconnecting'
              ? 'Reconnecting the realtime line… new messages will appear as soon as we are back.'
              : 'Connecting the realtime line…'}
        </div>
      )}
      {error && (
        <div className="shrink-0 border-b border-rose-deep/20 bg-[#fdf0f1] px-4 py-2 text-center text-[0.72rem] font-semibold text-[#8f3c4b]" role="alert">
          {error}
        </div>
      )}

      <MessageList
        key={conversation.id}
        conversationId={conversation.id}
        messages={messages}
        currentUser={currentUser}
        participants={conversation.participants}
        loading={loading}
        onOpenImage={setLightboxSrc}
      />

      <Composer key={`composer-${conversation.id}`} conversationId={conversation.id} otherName={displayName} />

      <Lightbox src={lightboxSrc} onClose={closeLightbox} />
    </motion.section>
  );
}

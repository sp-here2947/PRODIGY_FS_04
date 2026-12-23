import { useCallback, useLayoutEffect, useMemo, useRef } from 'react';
import { motion } from 'framer-motion';
import { ImagePlus, ZoomIn } from 'lucide-react';
import type { Message, Profile } from '../../lib/types';
import { cn, dayKey, formatDayLabel, formatTime } from '../../lib/utils';
import { EmptyNestArt, FlowerDoodle, HeartDoodle, Sparkle } from '../illustrations';
import { UserAvatar } from '../ui';

type RenderItem =
  | { type: 'date'; key: string; label: string }
  | { type: 'message'; key: string; message: Message; showAvatar: boolean };

export function MessageList({
  conversationId,
  messages,
  currentUser,
  participants,
  loading,
  onOpenImage,
}: {
  conversationId: string;
  messages: Message[];
  currentUser: Profile | null;
  participants: Profile[];
  loading: boolean;
  onOpenImage: (src: string) => void;
}) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const lastConversationRef = useRef<string | null>(null);

  const profileById = useMemo(
    () => new Map(participants.map((profile) => [profile.id, profile])),
    [participants],
  );

  const items = useMemo<RenderItem[]>(() => {
    const result: RenderItem[] = [];
    let previousDay = '';
    messages.forEach((message, index) => {
      const day = dayKey(message.created_at);
      if (day !== previousDay) {
        result.push({
          type: 'date',
          key: `date-${day}-${index}`,
          label: formatDayLabel(message.created_at),
        });
        previousDay = day;
      }
      const next = messages[index + 1];
      const nextSameRun =
        next &&
        next.sender_id === message.sender_id &&
        dayKey(next.created_at) === day &&
        new Date(next.created_at).getTime() - new Date(message.created_at).getTime() < 5 * 60 * 1000;
      result.push({
        type: 'message',
        key: message.id,
        message,
        showAvatar: !nextSameRun,
      });
    });
    return result;
  }, [messages]);

  // Jump to the newest message when opening a chat, and smoothly follow new
  // messages when the reader is already near the bottom of the conversation.
  useLayoutEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const conversationChanged = lastConversationRef.current !== conversationId;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    if (conversationChanged) {
      el.scrollTop = el.scrollHeight;
    } else if (distanceFromBottom < 260) {
      el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
    }
    lastConversationRef.current = conversationId;
  }, [conversationId, messages.length, loading]);

  const handleMediaLoad = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    if (distanceFromBottom < 460) {
      requestAnimationFrame(() => {
        if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
      });
    }
  }, []);

  return (
    <div className="relative min-h-0 flex-1">
      {/* soft scrapbook doodles behind the conversation */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute -left-10 top-16 h-44 w-44 rounded-full bg-lilac/60 blur-2xl" />
        <div className="absolute -right-8 top-1/3 h-52 w-52 rounded-full bg-blush/35 blur-3xl" />
        <div className="absolute bottom-16 left-1/4 h-40 w-40 rounded-full bg-periwinkle/20 blur-3xl" />
        <Sparkle className="absolute left-[7%] top-24 h-5 w-5 rotate-12 text-lavender" color="#D9C9F2" />
        <FlowerDoodle className="absolute right-[6%] top-28 h-8 w-8 rotate-12 opacity-25" />
        <HeartDoodle className="absolute bottom-24 left-[5%] h-5 w-5 rotate-[-14deg] opacity-25" />
        <StarMark className="absolute right-[10%] bottom-32 h-5 w-5 opacity-25" />
      </div>

      <div
        ref={scrollRef}
        className="scroll-soft relative h-full overflow-y-auto overscroll-contain"
        aria-label="Conversation messages"
        aria-live="polite"
      >
        {loading && messages.length === 0 ? (
          <MessageSkeleton />
        ) : messages.length === 0 ? (
          <div className="flex min-h-full items-center justify-center px-5 py-10">
            <div className="w-full max-w-md text-center">
              <EmptyNestArt className="mx-auto w-[280px] max-w-full sm:w-[330px]" />
              <h3 className="mt-1 font-display text-2xl font-semibold tracking-[-0.02em] text-plum">
                A blank page, just for you two
              </h3>
              <p className="mx-auto mt-2 max-w-xs text-sm font-semibold leading-relaxed text-plum-500">
                Write a little hello below, or send a photo of something that made you smile today.
              </p>
            </div>
          </div>
        ) : (
          <div className="relative mx-auto w-full max-w-3xl px-3 pb-5 pt-4 sm:px-6 sm:pb-7 sm:pt-5">
            {items.map((item) => {
              if (item.type === 'date') {
                return (
                  <div key={item.key} className="my-4 flex items-center gap-3 first:mt-0">
                    <span className="h-px flex-1 bg-gradient-to-r from-transparent to-lavender/70" />
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-lavender/60 bg-white/80 px-3 py-1 text-[0.66rem] font-extrabold uppercase tracking-[0.12em] text-plum-500 shadow-[0_4px_10px_-8px_rgba(68,48,82,0.4)] backdrop-blur">
                      <span className="h-1.5 w-1.5 rounded-full bg-rose" />
                      {item.label}
                    </span>
                    <span className="h-px flex-1 bg-gradient-to-l from-transparent to-lavender/70" />
                  </div>
                );
              }

              const { message, showAvatar } = item;
              const isMine = message.sender_id === currentUser?.id;
              const sender = profileById.get(message.sender_id);
              const hasPhoto = Boolean(message.image_path);

              return (
                <motion.div
                  key={item.key}
                  initial={{ opacity: 0, y: 10, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                  className={cn('flex w-full gap-2', isMine ? 'justify-end' : 'justify-start', showAvatar ? 'mt-2.5' : 'mt-1')}
                  data-message-id={message.id}
                >
                  {!isMine && (
                    <div className="mt-1 w-8 shrink-0">
                      {showAvatar && sender && (
                        <UserAvatar
                          avatarKey={sender.avatar_key}
                          avatarUrl={sender.avatar_url}
                          name={sender.display_name}
                          size="xs"
                        />
                      )}
                    </div>
                  )}

                  <div className={cn('flex max-w-[82%] flex-col sm:max-w-[72%]', isMine ? 'items-end' : 'items-start')}>
                    {hasPhoto ? (
                      <div
                        className={cn(
                          'w-[242px] max-w-full rounded-[24px] p-1.5 shadow-bubble sm:w-[282px]',
                          isMine
                            ? 'rounded-br-lg bg-gradient-to-br from-plum-700 to-plum'
                            : 'rounded-bl-lg border border-lavender/50 bg-white',
                        )}
                      >
                        <PhotoBubble
                          message={message}
                          isMine={isMine}
                          onOpen={() => {
                            if (message.image_url) onOpenImage(message.image_url);
                          }}
                          onLoad={handleMediaLoad}
                        />
                        {message.content.trim() && (
                          <p
                            className={cn(
                              'whitespace-pre-wrap break-words px-2.5 pb-1 pt-2 text-[0.88rem] font-semibold leading-relaxed',
                              isMine ? 'text-cream' : 'text-plum',
                            )}
                          >
                            {message.content}
                          </p>
                        )}
                      </div>
                    ) : (
                      <div
                        className={cn(
                          'whitespace-pre-wrap break-words rounded-[22px] px-4 py-2.5 text-[0.9rem] font-semibold leading-[1.55] shadow-bubble',
                          isMine
                            ? 'rounded-br-md bg-gradient-to-br from-plum-700 via-plum-700 to-plum text-cream'
                            : 'rounded-bl-md border border-lavender/55 bg-white/95 text-plum',
                        )}
                      >
                        {message.content}
                      </div>
                    )}

                    <div
                      className={cn(
                        'mt-1 flex items-center gap-1 px-1.5 text-[0.64rem] font-bold tracking-wide text-plum-400',
                        isMine ? 'justify-end' : 'justify-start',
                      )}
                    >
                      <time dateTime={message.created_at}>{formatTime(message.created_at)}</time>
                      {isMine && <span className="text-dusty">· you</span>}
                    </div>
                  </div>
                </motion.div>
              );
            })}
            <div className="h-1" aria-hidden="true" />
          </div>
        )}
      </div>
    </div>
  );
}

function PhotoBubble({
  message,
  isMine,
  onOpen,
  onLoad,
}: {
  message: Message;
  isMine: boolean;
  onOpen: () => void;
  onLoad: () => void;
}) {
  if (message.image_url === null) {
    return (
      <div className="flex h-[220px] w-full items-center justify-center rounded-[18px] bg-lilac/70">
        <div className="text-center">
          <ImagePlus className="mx-auto h-6 w-6 animate-pulse text-dusty" aria-hidden="true" />
          <p className="mt-1.5 text-[0.68rem] font-bold text-plum-500">Unwrapping your photo…</p>
        </div>
      </div>
    );
  }

  if (message.image_url === '') {
    return (
      <div className="flex h-[190px] w-full flex-col items-center justify-center rounded-[18px] bg-lilac/70 px-4 text-center">
        <ImagePlus className="h-5 w-5 text-dusty" aria-hidden="true" />
        <p className="mt-1.5 text-[0.7rem] font-bold leading-snug text-plum-500">
          This photo could not be loaded right now.
        </p>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={onOpen}
      className="group relative block w-full overflow-hidden rounded-[18px] bg-lilac/50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/60"
      aria-label="Open photo for a larger preview"
      title="Open photo"
    >
      <img
        src={message.image_url}
        alt={message.content.trim() || 'Photo shared in chat'}
        loading="lazy"
        onLoad={onLoad}
        className="h-[230px] w-full object-cover transition-transform duration-500 group-hover:scale-[1.025] sm:h-[270px]"
      />
      <span
        className={cn(
          'pointer-events-none absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-xl bg-plum/55 text-cream opacity-0 backdrop-blur-sm transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100',
          isMine && 'bg-plum-900/50',
        )}
      >
        <ZoomIn className="h-4 w-4" aria-hidden="true" />
      </span>
    </button>
  );
}

function MessageSkeleton() {
  return (
    <div className="mx-auto w-full max-w-3xl space-y-5 px-4 py-6 sm:px-6" aria-label="Loading messages" role="status">
      <div className="mx-auto h-6 w-28 rounded-full skeleton" />
      {[
        { mine: false, w: 'w-52', h: 'h-12' },
        { mine: false, w: 'w-64', h: 'h-16' },
        { mine: true, w: 'w-44', h: 'h-11' },
        { mine: false, w: 'w-56', h: 'h-12' },
        { mine: true, w: 'w-60', h: 'h-14' },
      ].map((item, index) => (
        <div key={index} className={cn('flex gap-2', item.mine ? 'justify-end' : 'justify-start')}>
          {!item.mine && <div className="skeleton mt-1 h-8 w-8 rounded-[34%]" />}
          <div className={cn('skeleton rounded-[22px]', item.w, item.h, item.mine && 'rounded-br-md')} />
        </div>
      ))}
    </div>
  );
}

function StarMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path d="M12 2.5c.7 5.2 4.3 8.8 9.5 9.5-5.2.7-8.8 4.3-9.5 9.5-.7-5.2-4.3-8.8-9.5-9.5C7.7 11.3 11.3 7.7 12 2.5Z" fill="#FFE7B3" stroke="#443052" strokeOpacity="0.12" />
    </svg>
  );
}

import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, LoaderCircle, MessageCircle, Sparkles } from 'lucide-react';
import { useChat } from '../../context/chat-context';
import { cn, errorMessage } from '../../lib/utils';
import { EmptyNestArt, FlowerDoodle, HeartDoodle, Sparkle } from '../illustrations';
import { Button, UserAvatar } from '../ui';
import { NewChatModal } from './NewChatModal';

export function WelcomePane() {
  const navigate = useNavigate();
  const { currentUser, users, onlineIds, mode, loading, startConversation } = useChat();
  const base = mode === 'demo' ? '/demo' : '/app';
  const [modalOpen, setModalOpen] = useState(false);
  const [startingId, setStartingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const suggestedPeople = useMemo(() => {
    return [...users]
      .sort((a, b) => {
        const aOnline = onlineIds.has(a.id) ? 0 : 1;
        const bOnline = onlineIds.has(b.id) ? 0 : 1;
        if (aOnline !== bOnline) return aOnline - bOnline;
        return a.display_name.localeCompare(b.display_name);
      })
      .slice(0, 4);
  }, [users, onlineIds]);

  const quickStart = async (userId: string) => {
    if (startingId) return;
    setStartingId(userId);
    setError(null);
    try {
      const conversationId = await startConversation(userId);
      navigate(`${base}/c/${conversationId}`);
    } catch (err) {
      setError(errorMessage(err, 'We could not open that chat just now. Please try again.'));
    } finally {
      setStartingId(null);
    }
  };

  return (
    <section className="paper relative flex h-full min-h-0 w-full flex-col overflow-y-auto overflow-x-hidden scroll-soft">
      {/* ambient background */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute -left-24 top-10 h-80 w-80 rounded-full bg-lilac/80 blur-3xl" />
        <div className="absolute -right-24 top-1/4 h-96 w-96 rounded-full bg-blush/45 blur-3xl" />
        <div className="absolute bottom-0 left-1/3 h-64 w-64 rounded-full bg-periwinkle/25 blur-3xl" />
        <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-lilac/50 to-transparent" />
      </div>

      <div className="relative z-10 flex shrink-0 items-center justify-between px-6 pt-5 sm:px-8">
        <span className="inline-flex items-center gap-2 rounded-full border border-white/80 bg-white/65 px-3 py-1.5 text-[0.66rem] font-extrabold uppercase tracking-[0.14em] text-plum-500 backdrop-blur">
          <Sparkles className="h-3 w-3 text-dusty" aria-hidden="true" />
          {mode === 'demo' ? 'Demo room' : 'Your cozy corner'}
        </span>
        <span className="hidden font-hand text-lg leading-none text-dusty sm:block">
          {currentUser ? `welcome back, ${currentUser.display_name.split(' ')[0]}` : 'welcome in'}
        </span>
      </div>

      <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-5 py-6 sm:px-8">
        <div className="w-full max-w-[620px] text-center">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="relative mx-auto w-full max-w-[470px]"
          >
            <EmptyNestArt className="mx-auto w-full" />
            <motion.div
              animate={{ y: [0, -7, 0], rotate: [-4, 1, -4] }}
              transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute left-0 top-8 hidden rounded-2xl rounded-bl-md border border-lavender/60 bg-white/95 px-3.5 py-2 text-left shadow-card sm:block"
            >
              <p className="text-[0.72rem] font-extrabold text-plum">saved you a seat</p>
              <p className="mt-0.5 text-[0.62rem] font-bold text-plum-400">— your people</p>
            </motion.div>
            <motion.div
              animate={{ y: [0, 6, 0], rotate: [5, -2, 5] }}
              transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut', delay: 0.8 }}
              className="absolute right-0 top-16 hidden items-center gap-2 rounded-2xl rounded-br-md bg-gradient-to-br from-plum-700 to-plum px-3.5 py-2 text-left text-cream shadow-bubble sm:flex"
            >
              <HeartDoodle className="h-3.5 w-3.5" color="#F4CEDB" filled />
              <span className="text-[0.72rem] font-extrabold">talk soon?</span>
            </motion.div>
            <Sparkle className="absolute right-10 top-0 h-6 w-6 animate-twinkle" color="#E7A9C0" />
            <Sparkle className="absolute bottom-10 left-8 h-4 w-4 animate-twinkle [animation-delay:1.2s]" color="#D9C9F2" />
            <FlowerDoodle className="absolute -bottom-1 right-4 h-8 w-8 rotate-12 opacity-70" />
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.08 }}
            className="mt-1 font-display text-[2.1rem] font-semibold leading-[1.08] tracking-[-0.035em] text-plum sm:text-[2.65rem]"
          >
            Who&apos;s on your mind?
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.15 }}
            className="mx-auto mt-3 max-w-md text-[0.92rem] font-semibold leading-relaxed text-plum-500"
          >
            Pick up a conversation from the left, or start a new little chat with someone you like. Your next
            good memory is only a message away.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.22 }}
            className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row"
          >
            <Button size="lg" onClick={() => setModalOpen(true)} disabled={loading || users.length === 0}>
              <MessageCircle className="h-[18px] w-[18px]" aria-hidden="true" />
              Start a new chat
            </Button>
            {mode === 'demo' ? (
              <button
                type="button"
                onClick={() => navigate('/signup')}
                className="inline-flex h-12 items-center gap-2 rounded-2xl px-4 text-sm font-extrabold text-plum-700 transition-colors hover:bg-white/70"
              >
                Invite your real friends
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : (
              <span className="hidden items-center gap-2 text-[0.76rem] font-bold text-plum-400 sm:inline-flex">
                <HeartDoodle className="h-3.5 w-3.5" color="#A58ACF" />
                private by default
              </span>
            )}
          </motion.div>

          {error && (
            <p className="mx-auto mt-4 max-w-sm rounded-2xl border border-rose-deep/25 bg-[#fdf0f1] px-4 py-2.5 text-[0.76rem] font-semibold text-[#8f3c4b]" role="alert">
              {error}
            </p>
          )}

          {!loading && users.length === 0 && (
            <div className="mx-auto mt-6 max-w-md rounded-[24px] border border-dashed border-lavender bg-white/60 px-5 py-4">
              <p className="font-display text-lg font-semibold text-plum">It&apos;s quiet in here for now</p>
              <p className="mt-1 text-[0.8rem] font-semibold leading-relaxed text-plum-500">
                Your friends will appear here as soon as they join Petalie. Share your invite with someone you
                miss!
              </p>
            </div>
          )}

          {!loading && suggestedPeople.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.3 }}
              className="mt-8"
            >
              <p className="text-[0.66rem] font-extrabold uppercase tracking-[0.16em] text-plum-400">
                Or say a quick hello to
              </p>
              <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                {suggestedPeople.map((person) => {
                  const online = onlineIds.has(person.id);
                  const busy = startingId === person.id;
                  return (
                    <button
                      key={person.id}
                      type="button"
                      onClick={() => void quickStart(person.id)}
                      disabled={Boolean(startingId)}
                      className={cn(
                        'group flex items-center gap-2 rounded-full border border-white/90 bg-white/75 py-1.5 pl-1.5 pr-3.5 text-[0.78rem] font-extrabold text-plum shadow-[0_6px_18px_-14px_rgba(68,48,82,0.5)] backdrop-blur transition-all hover:-translate-y-0.5 hover:bg-white hover:shadow-card disabled:opacity-60',
                        online && 'border-moss/30',
                      )}
                      title={`Say hi to ${person.display_name}`}
                    >
                      <UserAvatar
                        avatarKey={person.avatar_key}
                        avatarUrl={person.avatar_url}
                        name={person.display_name}
                        size="xs"
                        online={online}
                        showPresence
                      />
                      {person.display_name.split(' ')[0]}
                      {busy ? (
                        <LoaderCircle className="h-3.5 w-3.5 animate-spin text-dusty" aria-hidden="true" />
                      ) : (
                        <span className="h-1.5 w-1.5 rounded-full bg-dusty/60 transition-transform group-hover:scale-150" />
                      )}
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}
        </div>
      </div>

      <div className="relative z-10 shrink-0 px-6 pb-5 text-center">
        <p className="font-hand text-[1.02rem] text-plum-400">
          good conversations start with something small
        </p>
      </div>

      <NewChatModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </section>
  );
}

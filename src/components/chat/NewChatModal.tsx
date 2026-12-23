import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, ArrowRight, LoaderCircle, Search, Users, X } from 'lucide-react';
import { useChat } from '../../context/chat-context';
import { cn, errorMessage, formatRelative } from '../../lib/utils';
import { FlowerDoodle } from '../illustrations';
import { UserAvatar } from '../ui';

export function NewChatModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const navigate = useNavigate();
  const { users, onlineIds, startConversation, mode } = useChat();
  const base = mode === 'demo' ? '/demo' : '/app';
  const [query, setQuery] = useState('');
  const [startingId, setStartingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    setError(null);
    setStartingId(null);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const people = useMemo(() => {
    const q = query.trim().toLowerCase();
    const sorted = [...users].sort((a, b) => {
      const aOnline = onlineIds.has(a.id) ? 0 : 1;
      const bOnline = onlineIds.has(b.id) ? 0 : 1;
      if (aOnline !== bOnline) return aOnline - bOnline;
      return a.display_name.localeCompare(b.display_name);
    });
    if (!q) return sorted;
    return sorted.filter(
      (user) =>
        user.display_name.toLowerCase().includes(q) || user.status_text.toLowerCase().includes(q),
    );
  }, [users, onlineIds, query]);

  const handleStart = async (userId: string) => {
    if (startingId) return;
    setStartingId(userId);
    setError(null);
    try {
      const conversationId = await startConversation(userId);
      onClose();
      navigate(`${base}/c/${conversationId}`);
    } catch (err) {
      setError(errorMessage(err, 'We could not start that chat just now. Please try again.'));
    } finally {
      setStartingId(null);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-3 sm:p-5">
          <motion.button
            type="button"
            aria-label="Close new chat dialog"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 cursor-default bg-plum-900/40 backdrop-blur-sm"
            tabIndex={-1}
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="new-chat-title"
            initial={{ opacity: 0, y: 22, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 360, damping: 30 }}
            className="relative flex max-h-[84dvh] w-full max-w-[500px] flex-col overflow-hidden rounded-[32px] border border-white/80 bg-cream shadow-pop"
          >
            <div className="relative shrink-0 overflow-hidden bg-[linear-gradient(135deg,#eee7fa_0%,#f9e6ee_100%)] px-5 pb-5 pt-6 sm:px-6">
              <div className="pointer-events-none absolute -right-8 -top-10 h-36 w-36 rounded-full bg-white/40 blur-2xl" aria-hidden="true" />
              <FlowerDoodle className="absolute right-16 top-5 h-7 w-7 rotate-12 opacity-60" />
              <div className="relative flex items-start justify-between gap-4">
                <div>
                  <p className="font-hand text-lg leading-none text-dusty">pick someone lovely</p>
                  <h2 id="new-chat-title" className="mt-1.5 font-display text-[1.65rem] font-semibold leading-tight tracking-[-0.02em] text-plum">
                    Who shall we write to?
                  </h2>
                  <p className="mt-1.5 max-w-xs text-[0.8rem] font-semibold leading-relaxed text-plum-500">
                    Choose a friend to open a private little room for two.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close new chat dialog"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-white/70 text-plum-600 transition-colors hover:bg-white hover:text-plum"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="relative mt-4">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-plum-400" aria-hidden="true" />
                <input
                  autoFocus
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search by name or note"
                  aria-label="Search people"
                  className="h-11 w-full rounded-2xl border border-white/90 bg-white/80 pl-10 pr-4 text-[0.84rem] font-semibold text-plum shadow-sm transition-all placeholder:font-medium placeholder:text-plum-300 focus:border-dusty/70 focus:bg-white focus:outline-none focus:ring-4 focus:ring-lavender/35"
                />
              </div>
            </div>

            {error && (
              <div role="alert" className="mx-4 mt-3 flex items-start gap-2 rounded-2xl border border-rose-deep/25 bg-[#fdf0f1] px-3.5 py-2.5 text-[0.76rem] font-semibold text-[#8f3c4b] sm:mx-5">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            <div className="scroll-soft min-h-0 flex-1 overflow-y-auto p-3 sm:p-4">
              {people.length === 0 ? (
                <div className="px-5 py-9 text-center">
                  <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-[22px] bg-lilac">
                    <Users className="h-6 w-6 text-dusty" aria-hidden="true" />
                  </span>
                  <p className="mt-3 font-display text-xl font-semibold text-plum">
                    {query.trim() ? 'No one by that name' : 'Your people will appear here'}
                  </p>
                  <p className="mx-auto mt-1.5 max-w-xs text-[0.8rem] font-semibold leading-relaxed text-plum-500">
                    {query.trim()
                      ? 'Try a shorter search, or clear it to see everyone.'
                      : 'When a friend joins Petalie, they will show up here so you can start a private chat.'}
                  </p>
                </div>
              ) : (
                <div className="space-y-1">
                  {people.map((person) => {
                    const online = onlineIds.has(person.id);
                    const busy = startingId === person.id;
                    return (
                      <motion.button
                        key={person.id}
                        type="button"
                        whileHover={{ x: 2 }}
                        whileTap={{ scale: 0.99 }}
                        onClick={() => void handleStart(person.id)}
                        disabled={Boolean(startingId)}
                        className={cn(
                          'group flex w-full items-center gap-3 rounded-[22px] border border-transparent px-3 py-2.5 text-left transition-colors hover:border-lavender/60 hover:bg-white',
                          busy && 'border-lavender/70 bg-white',
                        )}
                      >
                        <UserAvatar
                          avatarKey={person.avatar_key}
                          avatarUrl={person.avatar_url}
                          name={person.display_name}
                          size="md"
                          online={online}
                          showPresence
                        />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[0.9rem] font-extrabold tracking-[-0.01em] text-plum">
                            {person.display_name}
                          </span>
                          <span className="mt-0.5 block truncate text-[0.72rem] font-semibold text-plum-500">
                            {online ? 'Online now' : `Last seen ${formatRelative(person.last_seen_at)}`}
                            <span className="text-plum-300"> · </span>
                            {person.status_text}
                          </span>
                        </span>
                        <span
                          className={cn(
                            'flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl transition-colors',
                            busy ? 'bg-plum text-cream' : 'bg-lilac text-plum-600 group-hover:bg-plum group-hover:text-cream',
                          )}
                        >
                          {busy ? (
                            <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
                          ) : (
                            <ArrowRight className="h-4 w-4" aria-hidden="true" />
                          )}
                        </span>
                      </motion.button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="shrink-0 border-t border-lavender/50 bg-white/55 px-5 py-3 text-center text-[0.68rem] font-bold text-plum-400">
              {mode === 'demo' ? 'Demo room · these are sample profiles, not real accounts' : 'Private rooms · only you and the person you choose can read them'}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

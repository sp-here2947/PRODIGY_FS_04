import { useEffect } from 'react';
import { Outlet, useMatch } from 'react-router-dom';
import { useChat } from '../../context/chat-context';
import { cn } from '../../lib/utils';
import { Sidebar } from './Sidebar';

/**
 * Shared application shell for both the real Supabase workspace (`/app`)
 * and the clearly-labelled local demo room (`/demo`).
 */
export function ChatLayout() {
  const { mode, setActiveConversationId } = useChat();
  const base = mode === 'demo' ? '/demo' : '/app';
  const conversationMatch = useMatch(`${base}/c/:conversationId`);
  const settingsMatch = useMatch(`${base}/settings`);

  const routeConversationId = conversationMatch?.params.conversationId ?? null;
  const isSettings = Boolean(settingsMatch);

  // Keep the active conversation in sync with the URL, and clear it on routes
  // that are not a conversation so incoming messages keep counting as unread.
  useEffect(() => {
    setActiveConversationId(routeConversationId);
  }, [routeConversationId, setActiveConversationId]);

  useEffect(() => {
    return () => setActiveConversationId(null);
  }, [setActiveConversationId]);

  const showMainOnMobile = Boolean(routeConversationId) || isSettings;
  const hideSidebarOnMobile = Boolean(routeConversationId) || isSettings;

  return (
    <div className="relative h-dvh w-full overflow-hidden bg-[#efe6f8] md:p-3">
      {/* Scrapbook backdrop visible around the rounded app frame on larger screens */}
      <div className="pointer-events-none absolute inset-0 hidden overflow-hidden md:block" aria-hidden="true">
        <div className="absolute -left-24 top-10 h-80 w-80 rounded-full bg-lavender/70 blur-3xl" />
        <div className="absolute -right-24 bottom-0 h-96 w-96 rounded-full bg-blush/80 blur-3xl" />
        <div className="absolute left-[8%] top-[14%] h-24 w-24 rotate-[-12deg] rounded-[30px] border border-white/40 bg-white/20" />
        <div className="absolute bottom-[12%] right-[9%] h-32 w-32 rotate-[18deg] rounded-full border border-white/40" />
        <div className="absolute inset-0 opacity-[0.35] [background-image:radial-gradient(rgba(165,138,207,0.55)_0.8px,transparent_0.8px)] [background-size:22px_22px]" />
      </div>

      <div className="relative mx-auto flex h-full w-full max-w-[1540px] overflow-hidden bg-cream shadow-pop md:rounded-[34px] md:border md:border-white/80">
        <Sidebar className={cn(hideSidebarOnMobile && 'hidden lg:flex')} />
        <main
          className={cn(
            'relative min-h-0 min-w-0 flex-1 flex-col bg-cream lg:flex',
            showMainOnMobile ? 'flex' : 'hidden lg:flex',
          )}
        >
          <Outlet />
        </main>
      </div>
    </div>
  );
}

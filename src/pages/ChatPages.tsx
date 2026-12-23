import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, LockKeyhole } from 'lucide-react';
import { useChat } from '../context/chat-context';
import { ChatWindow } from '../components/chat/ChatWindow';
import { WelcomePane } from '../components/chat/WelcomePane';
import { EmptyNestArt } from '../components/illustrations';
import { Button } from '../components/ui';

export function ChatHomePage() {
  return <WelcomePane />;
}

export function ConversationPage() {
  const { conversationId } = useParams<{ conversationId: string }>();
  const navigate = useNavigate();
  const { mode, conversations, loading } = useChat();
  const base = mode === 'demo' ? '/demo' : '/app';

  if (loading) return <ConversationSkeleton />;

  const conversation = conversations.find((item) => item.id === conversationId);

  if (!conversation) {
    return (
      <section className="paper relative flex h-full w-full flex-col items-center justify-center overflow-y-auto px-5 py-10 text-center">
        <EmptyNestArt className="w-[260px] max-w-full opacity-80" />
        <span className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-lavender/70 bg-white/75 px-3 py-1 text-[0.66rem] font-extrabold uppercase tracking-[0.14em] text-plum-500">
          <LockKeyhole className="h-3 w-3" aria-hidden="true" />
          Private room
        </span>
        <h1 className="mt-3 font-display text-[2rem] font-semibold leading-tight tracking-[-0.03em] text-plum">
          This room isn&apos;t yours to open
        </h1>
        <p className="mt-2 max-w-sm text-sm font-semibold leading-relaxed text-plum-500">
          The conversation may have moved, or it belongs to someone else. Your own chats are waiting for you.
        </p>
        <Button className="mt-5" onClick={() => navigate(base)}>
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to your chats
        </Button>
      </section>
    );
  }

  return <ChatWindow conversation={conversation} />;
}

function ConversationSkeleton() {
  return (
    <div className="flex h-full w-full flex-col bg-cream" role="status" aria-label="Opening conversation">
      <div className="flex h-[72px] shrink-0 items-center gap-3 border-b border-lavender/55 px-5">
        <div className="skeleton h-11 w-11 rounded-[34%]" />
        <div className="space-y-2">
          <div className="skeleton h-4 w-36 rounded-full" />
          <div className="skeleton h-2.5 w-24 rounded-full" />
        </div>
      </div>
      <div className="flex-1 space-y-5 px-5 py-7 sm:px-10">
        <motion.div
          animate={{ opacity: [0.55, 0.95, 0.55] }}
          transition={{ duration: 1.6, repeat: Infinity }}
          className="mx-auto h-6 w-28 rounded-full skeleton"
        />
        <div className="flex gap-2">
          <div className="skeleton h-8 w-8 rounded-[34%]" />
          <div className="skeleton h-14 w-60 rounded-[22px] rounded-bl-md" />
        </div>
        <div className="flex justify-end">
          <div className="skeleton h-11 w-48 rounded-[22px] rounded-br-md" />
        </div>
        <div className="flex justify-end">
          <div className="skeleton h-14 w-64 rounded-[22px] rounded-br-md" />
        </div>
        <div className="flex gap-2">
          <div className="skeleton h-8 w-8 rounded-[34%]" />
          <div className="skeleton h-44 w-60 rounded-[24px] rounded-bl-md" />
        </div>
      </div>
      <div className="px-5 pb-4">
        <div className="mx-auto h-[76px] max-w-3xl rounded-[26px] border border-lavender/60 bg-white/70" />
      </div>
    </div>
  );
}

import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Bell, Flower2, ImagePlus, LockKeyhole, Search, Send, Settings } from 'lucide-react';
import { buildSeedDemoState, presentDemoProfiles } from '../lib/demoData';
import { formatListTime } from '../lib/utils';
import type { Profile } from '../lib/types';
import { Logo, Sparkle, TinyCat, WashiTape } from './illustrations';
import { buttonClasses, UserAvatar } from './ui';

export function LandingPreview() {
  const preview = useMemo(() => {
    const state = buildSeedDemoState();
    const profiles = presentDemoProfiles(state);
    const byId = new Map(profiles.map((profile) => [profile.id, profile]));
    const luna = byId.get('demo-user-luna') as Profile;
    const rows = state.conversations
      .map((conversation) => {
        const other = profiles.find((profile) => profile.id !== luna.id && conversation.participant_ids.includes(profile.id));
        const messages = state.messages
          .filter((message) => message.conversation_id === conversation.id)
          .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
        const last = messages[messages.length - 1];
        return {
          id: conversation.id,
          name: other?.display_name ?? 'Friend',
          other,
          lastText: last?.content ?? '',
          lastTime: last ? formatListTime(last.created_at) : '',
          unread: Math.max(0, messages.filter((message) => message.sender_id !== luna.id && new Date(message.created_at).getTime() > new Date(conversation.last_read_at ?? 0).getTime()).length),
        };
      })
      .sort((a, b) => b.unread - a.unread);
    return { luna, rows };
  }, []);

  const maya = preview.rows.find((row) => row.name.startsWith('Maya')) ?? preview.rows[0];
  const sideRows = preview.rows.slice(0, 4);

  return (
    <div className="relative mx-auto w-full max-w-[1060px]">
      <div className="absolute -right-2 -top-5 z-20 rotate-[3deg] rounded-2xl border border-white bg-white/95 px-3.5 py-1.5 font-hand text-[1.02rem] leading-none text-plum-600 shadow-card sm:right-6">
        psst — this is the real chat room
      </div>
      <WashiTape color="lavender" rotate={-4} className="-left-4 -top-3 z-20 !h-7 !w-28" />
      <WashiTape color="butter" rotate={5} className="-bottom-3 -right-3 z-20 !h-7 !w-28" />

      <motion.div
        initial={{ opacity: 0, y: 26 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="relative overflow-hidden rounded-[30px] border border-white/90 bg-cream p-2 shadow-pop sm:rounded-[38px] sm:p-3"
        aria-label="Preview of the Petalie chat interface"
      >
        <div className="flex h-[470px] overflow-hidden rounded-[24px] border border-lavender/50 bg-cream sm:h-[530px] sm:rounded-[30px]">
          {/* mini sidebar */}
          <div className="hidden w-[200px] shrink-0 flex-col border-r border-lavender/50 bg-[linear-gradient(178deg,#f2eafb_0%,#fbf6ff_45%,#fff9f3_100%)] p-3.5 lg:flex xl:w-[218px]">
            <div className="flex items-center gap-2 px-1 pt-1">
              <Logo compact />
            </div>
            <div className="mt-4 flex items-center gap-2.5 rounded-[18px] border border-white/85 bg-white/75 p-2">
              <UserAvatar avatarKey={preview.luna.avatar_key} name={preview.luna.display_name} size="sm" showPresence online />
              <div className="min-w-0">
                <p className="truncate text-[0.74rem] font-extrabold text-plum">{preview.luna.display_name}</p>
                <p className="flex items-center gap-1 text-[0.6rem] font-bold text-[#4c745a]">
                  <span className="h-1 w-1 rounded-full bg-moss" /> Online
                </p>
              </div>
            </div>
            <div className="mt-3 flex h-8 items-center gap-1.5 rounded-xl border border-lavender/60 bg-white/70 px-2.5 text-[0.64rem] font-semibold text-plum-300">
              <Search className="h-3 w-3" aria-hidden="true" />
              Search friends or chats
            </div>
            <div className="mt-3 flex items-center gap-2 rounded-xl bg-lilac/55 p-1 text-[0.64rem] font-extrabold text-plum">
              <span className="flex flex-1 items-center justify-center gap-1 rounded-lg bg-white py-1.5 shadow-sm">
                <Flower2 className="h-3 w-3" aria-hidden="true" /> Chats
              </span>
              <span className="flex flex-1 items-center justify-center gap-1 py-1.5 text-plum-400">People</span>
            </div>
            <div className="mt-2.5 flex-1 space-y-1 overflow-hidden">
              {sideRows.map((row) => {
                const active = row.id === maya?.id;
                return (
                  <div
                    key={row.id}
                    className={`flex items-center gap-2 rounded-[16px] px-2 py-2 ${active ? 'bg-white shadow-[0_6px_18px_-14px_rgba(68,48,82,0.5)] ring-1 ring-lavender/70' : ''}`}
                  >
                    {row.other && (
                      <UserAvatar
                        avatarKey={row.other.avatar_key}
                        name={row.other.display_name}
                        size="xs"
                        online={row.id !== 'demo-conv-elodie' && row.id !== 'demo-conv-nina'}
                        showPresence
                      />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="truncate text-[0.68rem] font-extrabold text-plum">{row.name}</span>
                        <span className="shrink-0 text-[0.54rem] font-bold text-plum-400">{row.lastTime}</span>
                      </div>
                      <div className="mt-0.5 flex items-center justify-between gap-1">
                        <span className="truncate text-[0.6rem] font-semibold text-plum-400">{row.lastText}</span>
                        {row.unread > 0 && (
                          <span className="flex h-4 min-w-4 shrink-0 items-center justify-center rounded-full bg-rose-deep px-1 text-[0.52rem] font-extrabold text-white">
                            {row.unread}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="mt-2 flex items-center justify-between border-t border-lavender/45 px-1 pt-2.5 text-plum-400">
              <span className="relative flex h-7 w-7 items-center justify-center rounded-xl border border-lavender/60 bg-white/70">
                <Bell className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="absolute -right-1 -top-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-rose-deep text-[0.48rem] font-extrabold text-white">6</span>
              </span>
              <Settings className="h-4 w-4" aria-hidden="true" />
              <span className="rounded-xl border border-lavender/60 bg-white/70 px-2.5 py-1.5 text-[0.6rem] font-extrabold">Log out</span>
            </div>
          </div>

          {/* mini conversation */}
          <div className="flex min-w-0 flex-1 flex-col">
            <div className="flex h-[62px] shrink-0 items-center gap-2.5 border-b border-lavender/55 bg-cream/90 px-3.5 sm:px-5">
              {maya?.other && (
                <UserAvatar avatarKey={maya.other.avatar_key} name={maya.other.display_name} size="sm" showPresence online />
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate font-display text-[1.02rem] font-semibold leading-tight text-plum sm:text-[1.12rem]">{maya?.name}</p>
                <p className="mt-0.5 flex items-center gap-1.5 text-[0.62rem] font-bold text-[#4c745a]">
                  <span className="h-1.5 w-1.5 rounded-full bg-moss" /> Online now
                  <span className="hidden font-semibold text-plum-300 sm:inline">·</span>
                  <span className="hidden truncate font-semibold text-plum-400 sm:inline">Probably sketching in a café somewhere.</span>
                </p>
              </div>
              <span className="hidden items-center gap-1.5 rounded-full border border-lavender/60 bg-white/65 px-2.5 py-1.5 text-[0.58rem] font-extrabold text-plum-500 sm:inline-flex">
                <LockKeyhole className="h-3 w-3 text-dusty" aria-hidden="true" /> Just between you two
              </span>
            </div>

            <div className="paper relative min-h-0 flex-1 overflow-hidden">
              <div className="pointer-events-none absolute -left-8 top-8 h-32 w-32 rounded-full bg-lilac/60 blur-2xl" aria-hidden="true" />
              <div className="pointer-events-none absolute -right-8 bottom-10 h-36 w-36 rounded-full bg-blush/35 blur-2xl" aria-hidden="true" />
              <Sparkle className="absolute right-[10%] top-8 h-4 w-4 text-lavender" color="#D9C9F2" />
              <div className="relative mx-auto flex h-full w-full max-w-[560px] flex-col justify-end gap-1.5 px-3 pb-3 pt-3 sm:gap-2 sm:px-5 sm:pb-4">
                <div className="mb-1.5 flex items-center gap-2.5">
                  <span className="h-px flex-1 bg-gradient-to-r from-transparent to-lavender/70" />
                  <span className="inline-flex items-center gap-1 rounded-full border border-lavender/60 bg-white/85 px-2.5 py-0.5 text-[0.54rem] font-extrabold uppercase tracking-[0.12em] text-plum-500">
                    <span className="h-1 w-1 rounded-full bg-rose" /> Today
                  </span>
                  <span className="h-px flex-1 bg-gradient-to-l from-transparent to-lavender/70" />
                </div>

                {maya?.other && (
                  <div className="flex items-end gap-2">
                    <UserAvatar avatarKey={maya.other.avatar_key} name={maya.other.display_name} size="xs" />
                    <div className="w-[168px] max-w-[74%] rounded-[18px] rounded-bl-lg border border-lavender/50 bg-white p-1.5 shadow-bubble sm:w-[204px]">
                      <img
                        src="/images/photo-cafe.svg"
                        alt="Illustrated café table with a lavender latte"
                        className="h-[128px] w-full rounded-[13px] object-cover sm:h-[150px]"
                        loading="lazy"
                      />
                      <p className="px-1.5 pb-0.5 pt-1.5 text-[0.68rem] font-semibold leading-snug text-plum">
                        sending you a little piece of my afternoon
                      </p>
                    </div>
                  </div>
                )}

                <div className="flex justify-end">
                  <div className="max-w-[78%] rounded-[18px] rounded-br-md bg-gradient-to-br from-plum-700 to-plum px-3.5 py-2 text-[0.74rem] font-semibold leading-relaxed text-cream shadow-bubble sm:text-[0.8rem]">
                    oh that latte looks like a cloud. I am so jealous
                  </div>
                </div>

                <div className="flex items-end gap-2">
                  <UserAvatar avatarKey={maya?.other?.avatar_key ?? 'maya'} name={maya?.name ?? 'Maya'} size="xs" />
                  <div className="max-w-[78%] rounded-[18px] rounded-bl-md border border-lavender/55 bg-white/95 px-3.5 py-2 text-[0.74rem] font-semibold leading-relaxed text-plum shadow-bubble sm:text-[0.8rem]">
                    next rainy Saturday, you are coming with me. non-negotiable
                  </div>
                </div>

                <div className="flex justify-end">
                  <div className="max-w-[78%] rounded-[18px] rounded-br-md bg-gradient-to-br from-plum-700 to-plum px-3.5 py-2 text-[0.74rem] font-semibold leading-relaxed text-cream shadow-bubble sm:text-[0.8rem]">
                    deal. I will bring my sketchbook
                  </div>
                </div>
              </div>
            </div>

            <div className="shrink-0 bg-gradient-to-t from-cream via-cream to-cream/0 px-3 pb-3 pt-2 sm:px-5">
              <div className="flex items-center gap-2 rounded-[20px] border border-lavender/70 bg-white/95 p-1.5 shadow-soft">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-lilac/70 text-plum-600">
                  <ImagePlus className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="flex-1 truncate px-1 text-[0.76rem] font-medium text-plum-300">Write something to Maya…</span>
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-plum text-cream">
                  <Send className="h-3.5 w-3.5 -rotate-12" aria-hidden="true" />
                </span>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      <TinyCat className="absolute -bottom-8 left-[7%] z-10 hidden h-11 w-11 rotate-[-8deg] drop-shadow-[0_5px_5px_rgba(68,48,82,0.18)] md:block" />

      <div className="mt-8 flex flex-col items-center justify-between gap-4 px-2 sm:flex-row">
        <p className="max-w-md text-center text-[0.84rem] font-semibold leading-relaxed text-plum-500 sm:text-left">
          No screenshots or mockups here — that&apos;s the same chat room you&apos;ll use. We even left the lights on in a demo.
        </p>
        <Link to="/demo" className={buttonClasses('soft', 'md', 'shrink-0 hover:-translate-y-0.5')}>
          <Sparkle className="h-4 w-4 text-rose-deep" />
          Step inside the demo room
        </Link>
      </div>
    </div>
  );
}

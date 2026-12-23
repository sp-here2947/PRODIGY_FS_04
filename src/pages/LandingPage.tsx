import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  Camera,
  Heart,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
  Zap,
} from 'lucide-react';
import { useAuth } from '../context/auth-context';
import { LandingPreview } from '../components/LandingPreview';
import {
  AvatarArt,
  CozyRoomScene,
  FlowerDoodle,
  HeartDoodle,
  Logo,
  Sparkle,
  TinyCat,
  WashiTape,
  WavyUnderline,
} from '../components/illustrations';
import { buttonClasses } from '../components/ui';

const CURRENT_YEAR = new Date().getFullYear();

const FEATURES = [
  {
    icon: Zap,
    tint: 'bg-lilac text-plum-600',
    step: '01',
    title: 'Here the moment you hit send',
    copy: 'Messages travel over Supabase Realtime WebSockets and settle straight into Postgres. No refresh button, no waiting, no “did that go through?”',
  },
  {
    icon: Camera,
    tint: 'bg-blush/80 text-plum-700',
    step: '02',
    title: 'Photos like little postcards',
    copy: 'Pick a favourite photo, add a tiny caption, and send it inside a soft polaroid frame. Tap any photo to open it a little bigger.',
  },
  {
    icon: ShieldCheck,
    tint: 'bg-moss-soft text-[#426a52]',
    step: '03',
    title: 'A room with just your people',
    copy: 'Every conversation is a private room for two. Row-level security keeps your notes and photos tucked away from everyone else.',
  },
];

export function LandingPage() {
  const { user } = useAuth();
  const reduceMotion = useReducedMotion();

  const float = (duration: number, delay = 0, rotate = 0) =>
    reduceMotion
      ? undefined
      : {
          animate: { y: [0, -9, 0], rotate: [rotate, rotate + 2.5, rotate] },
          transition: { duration, repeat: Infinity, ease: 'easeInOut' as const, delay },
        };

  return (
    <div className="paper relative min-h-dvh overflow-x-clip">
      {/* ── Navigation ─────────────────────────────────────────────── */}
      <header className="sticky top-0 z-50 border-b border-lavender/35 bg-cream/80 backdrop-blur-xl">
        <div className="mx-auto flex h-[72px] w-full max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
          <Link to="/" aria-label="Petalie home" className="inline-flex">
            <Logo />
          </Link>

          <nav className="hidden items-center gap-7 text-[0.82rem] font-extrabold text-plum-600 md:flex" aria-label="Main navigation">
            <a href="#peek" className="transition-colors hover:text-plum">A peek inside</a>
            <a href="#why" className="transition-colors hover:text-plum">Why Petalie</a>
            <Link to="/demo" className="inline-flex items-center gap-1.5 transition-colors hover:text-plum">
              Demo room
              <span className="rounded-full bg-blush/80 px-1.5 py-0.5 text-[0.56rem] font-extrabold uppercase tracking-wider text-plum-700">open</span>
            </Link>
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            {user ? (
              <Link to="/app" className={buttonClasses('primary', 'md', 'hover:-translate-y-0.5')}>
                Open Petalie
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="hidden h-11 items-center rounded-2xl px-4 text-[0.84rem] font-extrabold text-plum-600 transition-colors hover:bg-lilac/70 hover:text-plum sm:inline-flex"
                >
                  Log in
                </Link>
                <Link to="/signup" className={buttonClasses('primary', 'md', 'hover:-translate-y-0.5')}>
                  Sign up
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main>
        {/* ── Hero ─────────────────────────────────────────────────── */}
        <section className="relative overflow-hidden">
          <div className="pointer-events-none absolute inset-0" aria-hidden="true">
            <div className="absolute -left-32 top-10 h-[26rem] w-[26rem] rounded-full bg-lilac/80 blur-3xl" />
            <div className="absolute -right-24 top-1/4 h-[30rem] w-[30rem] rounded-full bg-blush/45 blur-3xl" />
            <div className="absolute bottom-0 left-1/3 h-72 w-72 rounded-full bg-periwinkle/25 blur-3xl" />
            <div className="absolute inset-0 opacity-50 [background-image:radial-gradient(rgba(165,138,207,0.3)_0.8px,transparent_0.8px)] [background-size:24px_24px]" />
          </div>

          {/* floating doodles */}
          <motion.div {...float(6.5, 0, -10)} className="pointer-events-none absolute left-[4%] top-24 hidden lg:block" aria-hidden="true">
            <FlowerDoodle className="h-12 w-12 opacity-70" />
          </motion.div>
          <motion.div {...float(7.5, 0.8, 12)} className="pointer-events-none absolute bottom-24 left-[42%] hidden lg:block" aria-hidden="true">
            <HeartDoodle className="h-7 w-7 opacity-60" color="#A58ACF" />
          </motion.div>
          <motion.div {...float(8, 0.4, 6)} className="pointer-events-none absolute right-[3%] top-20 hidden xl:block" aria-hidden="true">
            <TinyCat className="h-12 w-12 opacity-80" />
          </motion.div>

          <div className="relative mx-auto grid w-full max-w-7xl items-center gap-12 px-5 pb-16 pt-10 sm:px-8 lg:grid-cols-[1.02fr_0.98fr] lg:gap-8 lg:pb-24 lg:pt-16">
            {/* copy */}
            <motion.div
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 text-center lg:text-left"
            >
              <span className="inline-flex items-center gap-2 rounded-full border border-lavender/70 bg-white/70 px-3.5 py-1.5 text-[0.7rem] font-extrabold uppercase tracking-[0.14em] text-plum-600 shadow-[0_8px_20px_-18px_rgba(68,48,82,0.5)] backdrop-blur">
                <Sparkles className="h-3.5 w-3.5 text-rose-deep" aria-hidden="true" />
                a tiny corner of the internet
              </span>

              <h1 className="mx-auto mt-5 max-w-[12ch] font-display text-[2.9rem] font-semibold leading-[0.95] tracking-[-0.045em] text-plum sm:text-[4.1rem] lg:mx-0 lg:text-[4.7rem] xl:text-[5.2rem]">
                a little place for your{' '}
                <span className="relative inline-block italic text-plum-600">
                  people.
                  <WavyUnderline className="absolute -bottom-2 left-0 h-3 w-full sm:-bottom-3" />
                </span>
              </h1>

              <p className="mx-auto mt-6 max-w-[30rem] text-[0.98rem] font-semibold leading-relaxed text-plum-500 sm:text-[1.05rem] lg:mx-0">
                Petalie is a cozy real-time chat room for the friends who feel like home. Soft lavender light,
                photos that feel like postcards, and conversations that arrive the second you send them.
              </p>

              <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row lg:justify-start">
                {user ? (
                  <Link to="/app" className={buttonClasses('primary', 'lg', 'w-full sm:w-auto hover:-translate-y-0.5')}>
                    <MessageCircle className="h-[18px] w-[18px]" aria-hidden="true" />
                    Come back inside
                  </Link>
                ) : (
                  <Link to="/signup" className={buttonClasses('primary', 'lg', 'w-full sm:w-auto hover:-translate-y-0.5')}>
                    <Heart className="h-[18px] w-[18px]" aria-hidden="true" />
                    Save your little seat
                  </Link>
                )}
                <Link to="/demo" className={buttonClasses('secondary', 'lg', 'w-full sm:w-auto hover:-translate-y-0.5')}>
                  <Sparkles className="h-[18px] w-[18px] text-rose-deep" aria-hidden="true" />
                  Peek into the demo
                </Link>
              </div>

              <div className="mt-7 flex flex-col items-center gap-3 sm:flex-row sm:justify-center lg:justify-start">
                <div className="flex -space-x-2.5">
                  {(['maya', 'jun', 'elodie', 'sora', 'nina'] as const).map((key, index) => (
                    <motion.span
                      key={key}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.25 + index * 0.07 }}
                      className="inline-flex rounded-[34%] ring-[3px] ring-cream"
                    >
                      <AvatarArt avatarKey={key} name={key} className="h-10 w-10" />
                    </motion.span>
                  ))}
                </div>
                <p className="max-w-[17rem] text-center text-[0.78rem] font-bold leading-snug text-plum-500 sm:text-left">
                  Made for slow afternoons, long-distance besties, and the friends who save you a seat.
                </p>
              </div>
            </motion.div>

            {/* illustrated poster */}
            <motion.div
              initial={{ opacity: 0, y: 26, rotate: 1.5 }}
              animate={{ opacity: 1, y: 0, rotate: 1.2 }}
              transition={{ duration: 0.7, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 mx-auto w-full max-w-[570px]"
            >
              <motion.div
                animate={reduceMotion ? undefined : { y: [0, -7, 0] }}
                transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
                className="relative rounded-[36px] border-[6px] border-white bg-white p-2 shadow-pop sm:rounded-[42px] sm:p-2.5"
              >
                <WashiTape color="lavender" rotate={-7} className="-left-5 -top-4 z-20 !h-7 !w-28" />
                <WashiTape color="butter" rotate={6} className="-right-5 top-16 z-20 !h-6 !w-24" />
                <div className="overflow-hidden rounded-[26px] sm:rounded-[32px]">
                  <CozyRoomScene />
                </div>
                <div className="flex items-center justify-between gap-3 px-3 pb-1.5 pt-3">
                  <p className="font-hand text-[1.15rem] leading-none text-plum-600 sm:text-[1.3rem]">
                    the window seat is always yours
                  </p>
                  <span className="hidden items-center gap-1 text-[0.62rem] font-extrabold uppercase tracking-wider text-plum-400 sm:inline-flex">
                    <Star className="h-3 w-3 fill-[#FFE7B3] text-[#e3c27a]" aria-hidden="true" />
                    room no. 01
                  </span>
                </div>
              </motion.div>

              {/* floating chat note */}
              <motion.div
                {...float(6, 0.3, -3)}
                className="absolute -left-1 top-12 z-20 flex items-center gap-2.5 rounded-[20px] rounded-bl-md border border-white bg-white/95 py-2 pl-2 pr-3.5 shadow-card backdrop-blur sm:-left-8 sm:top-16"
              >
                <AvatarArt avatarKey="maya" name="Maya" className="h-9 w-9" />
                <div>
                  <p className="text-[0.66rem] font-extrabold text-plum">Maya</p>
                  <p className="text-[0.7rem] font-semibold text-plum-500">saved you a seat</p>
                </div>
                <span className="ml-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-deep px-1.5 text-[0.6rem] font-extrabold text-white">2</span>
              </motion.div>

              {/* floating reply */}
              <motion.div
                {...float(7, 1, 3)}
                className="absolute -bottom-5 right-0 z-20 flex items-center gap-2.5 rounded-[20px] rounded-br-md bg-gradient-to-br from-plum-700 to-plum py-2.5 pl-3.5 pr-2.5 text-cream shadow-pop sm:-right-5 sm:bottom-6"
              >
                <p className="text-[0.74rem] font-bold">on my way — put the kettle on</p>
                <AvatarArt avatarKey="luna" name="Luna" className="h-8 w-8" />
              </motion.div>

              {/* small sticker */}
              <motion.div
                {...float(5.5, 0.5, 8)}
                className="absolute -right-1 top-8 z-20 hidden h-[74px] w-[74px] flex-col items-center justify-center rounded-full border-2 border-dashed border-dusty/60 bg-cream/95 text-center shadow-card sm:flex"
              >
                <Sparkle className="h-4 w-4" color="#E7A9C0" />
                <span className="font-hand text-[0.95rem] leading-none text-plum-600">stay a<br />while</span>
              </motion.div>

              {/* sparkles */}
              <Sparkle className="absolute -left-5 bottom-16 h-7 w-7 animate-twinkle" color="#E7A9C0" />
              <Sparkle className="absolute right-10 -top-7 h-6 w-6 animate-twinkle [animation-delay:1s]" color="#D9C9F2" />
              <Sparkle className="absolute -bottom-8 left-1/4 h-4 w-4 animate-twinkle [animation-delay:1.8s]" color="#FFE7B3" />
            </motion.div>
          </div>
        </section>

        {/* ── Interface preview ────────────────────────────────────── */}
        <section id="peek" className="relative scroll-mt-24 overflow-hidden border-y border-lavender/40 bg-[linear-gradient(180deg,#fff9f3_0%,#f4ecfc_38%,#fbf3fa_100%)] py-16 sm:py-20">
          <div className="pointer-events-none absolute inset-0 opacity-40 [background-image:radial-gradient(rgba(165,138,207,0.35)_0.8px,transparent_0.8px)] [background-size:24px_24px]" aria-hidden="true" />
          <div className="relative mx-auto w-full max-w-7xl px-5 sm:px-8">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.5 }}
              className="mx-auto mb-12 max-w-2xl text-center sm:mb-14"
            >
              <p className="font-hand text-[1.3rem] leading-none text-dusty">come see for yourself</p>
              <h2 className="mt-2.5 font-display text-[2.3rem] font-semibold leading-[1.04] tracking-[-0.035em] text-plum sm:text-[3rem]">
                a little peek <span className="italic text-plum-600">inside.</span>
              </h2>
              <p className="mx-auto mt-3 max-w-lg text-[0.92rem] font-semibold leading-relaxed text-plum-500">
                Five sample friendships, one soft little room. This is exactly what your chats will look like —
                open the live demo to click around, send a message, or share a photo.
              </p>
            </motion.div>

            <LandingPreview />
          </div>
        </section>

        {/* ── Features ─────────────────────────────────────────────── */}
        <section id="why" className="relative scroll-mt-24 overflow-hidden py-16 sm:py-20">
          <div className="pointer-events-none absolute -right-24 top-10 h-80 w-80 rounded-full bg-blush/30 blur-3xl" aria-hidden="true" />
          <div className="relative mx-auto w-full max-w-7xl px-5 sm:px-8">
            <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-end">
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.5 }}
                transition={{ duration: 0.5 }}
                className="max-w-xl"
              >
                <p className="font-hand text-[1.3rem] leading-none text-dusty">small app, soft landing</p>
                <h2 className="mt-2.5 font-display text-[2.3rem] font-semibold leading-[1.04] tracking-[-0.035em] text-plum sm:text-[3rem]">
                  everything a good chat needs. <span className="italic text-plum-600">nothing louder.</span>
                </h2>
              </motion.div>
              <motion.p
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.5 }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="max-w-sm text-[0.9rem] font-semibold leading-relaxed text-plum-500"
              >
                No feeds to perform for. No endless notifications. Just real-time messages, shared photos, and the
                quiet joy of seeing a friend come online.
              </motion.p>
            </div>

            <div className="mt-10 grid gap-5 md:grid-cols-3">
              {FEATURES.map((feature, index) => {
                const Icon = feature.icon;
                return (
                  <motion.article
                    key={feature.title}
                    initial={{ opacity: 0, y: 22 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.3 }}
                    transition={{ duration: 0.45, delay: index * 0.08 }}
                    whileHover={reduceMotion ? undefined : { y: -6 }}
                    className="group relative overflow-hidden rounded-[30px] border border-white/90 bg-white/75 p-6 shadow-card backdrop-blur-sm transition-shadow hover:shadow-soft sm:p-7"
                  >
                    <WashiTape
                      color={index === 0 ? 'lavender' : index === 1 ? 'blush' : 'butter'}
                      rotate={index === 0 ? -6 : index === 1 ? 5 : -4}
                      className="-right-4 top-4 !h-5 !w-20 opacity-70"
                    />
                    <div className="flex items-start justify-between">
                      <span className={`flex h-12 w-12 items-center justify-center rounded-[18px] ${feature.tint}`}>
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <span className="font-hand text-[1.4rem] leading-none text-plum-300">{feature.step}</span>
                    </div>
                    <h3 className="mt-5 font-display text-[1.42rem] font-semibold leading-tight tracking-[-0.02em] text-plum">
                      {feature.title}
                    </h3>
                    <p className="mt-2.5 text-[0.86rem] font-semibold leading-relaxed text-plum-500">{feature.copy}</p>
                    <div className="mt-5 flex items-center gap-1.5 text-[0.68rem] font-extrabold uppercase tracking-[0.12em] text-plum-400">
                      <span className="h-1 w-1 rounded-full bg-rose-deep" />
                      {index === 0 ? 'built on websockets' : index === 1 ? 'secured with private storage' : 'private rooms by default'}
                    </div>
                  </motion.article>
                );
              })}
            </div>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.5 }}
              transition={{ duration: 0.45 }}
              className="mt-8 flex flex-wrap items-center justify-center gap-x-7 gap-y-3 text-[0.76rem] font-extrabold text-plum-500"
            >
              <span className="inline-flex items-center gap-2">
                <Users className="h-4 w-4 text-dusty" aria-hidden="true" /> Find your friends
              </span>
              <span className="inline-flex items-center gap-2">
                <MessageCircle className="h-4 w-4 text-dusty" aria-hidden="true" /> See who&apos;s online
              </span>
              <span className="inline-flex items-center gap-2">
                <Camera className="h-4 w-4 text-dusty" aria-hidden="true" /> Share little moments
              </span>
              <span className="inline-flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-dusty" aria-hidden="true" /> Private by design
              </span>
            </motion.div>
          </div>
        </section>

        {/* ── Closing CTA ──────────────────────────────────────────── */}
        <section className="relative px-5 pb-16 sm:px-8 sm:pb-20">
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.55 }}
            className="relative mx-auto max-w-7xl overflow-hidden rounded-[36px] bg-[linear-gradient(125deg,#3b2949_0%,#573d6b_52%,#7a558f_100%)] px-6 py-10 shadow-pop sm:rounded-[44px] sm:px-12 sm:py-14"
          >
            <div className="pointer-events-none absolute inset-0 opacity-25 [background-image:radial-gradient(rgba(255,249,243,0.6)_0.9px,transparent_0.9px)] [background-size:24px_24px]" aria-hidden="true" />
            <div className="pointer-events-none absolute -right-16 -top-20 h-72 w-72 rounded-full bg-blush/30 blur-3xl" aria-hidden="true" />
            <div className="pointer-events-none absolute -bottom-24 left-1/4 h-64 w-64 rounded-full bg-dusty/40 blur-3xl" aria-hidden="true" />
            <Sparkle className="absolute right-[10%] top-8 h-8 w-8 animate-twinkle" color="#F4CEDB" />
            <Sparkle className="absolute bottom-8 left-[6%] h-5 w-5 animate-twinkle [animation-delay:1.2s]" color="#FFE7B3" />
            <FlowerDoodle className="absolute right-[8%] bottom-6 hidden h-12 w-12 rotate-12 opacity-80 sm:block" color="#D9C9F2" center="#443052" />
            <TinyCat className="absolute left-[8%] top-8 hidden h-12 w-12 -rotate-6 sm:block" />

            <div className="relative flex flex-col items-center gap-8 text-center lg:flex-row lg:justify-between lg:text-left">
              <div className="max-w-2xl">
                <p className="font-hand text-[1.35rem] leading-none text-blush">there&apos;s a seat with your name on it</p>
                <h2 className="mt-3 font-display text-[2.35rem] font-semibold leading-[1.02] tracking-[-0.035em] text-cream sm:text-[3.2rem]">
                  your people are already there. <span className="italic text-blush">save them a seat.</span>
                </h2>
                <p className="mx-auto mt-4 max-w-xl text-[0.92rem] font-semibold leading-relaxed text-lilac/85 lg:mx-0">
                  Make your Petalie account in under a minute, or wander through the demo room first. Either way,
                  we&apos;re glad you stopped by.
                </p>
              </div>
              <div className="flex w-full max-w-xs shrink-0 flex-col gap-3 lg:w-auto">
                <Link
                  to={user ? '/app' : '/signup'}
                  className={buttonClasses('blush', 'lg', 'w-full hover:-translate-y-0.5 lg:w-auto')}
                >
                  {user ? 'Open Petalie' : 'Create your account'}
                  <ArrowRight className="h-[18px] w-[18px]" aria-hidden="true" />
                </Link>
                <Link
                  to="/demo"
                  className="inline-flex h-13 w-full items-center justify-center gap-2 rounded-2xl border border-white/25 bg-white/10 px-7 text-[0.92rem] font-extrabold text-cream backdrop-blur transition-all hover:-translate-y-0.5 hover:bg-white/20 lg:w-auto"
                >
                  <Sparkles className="h-[18px] w-[18px] text-blush" aria-hidden="true" />
                  Try the demo room
                </Link>
              </div>
            </div>
          </motion.div>
        </section>
      </main>

      {/* ── Footer ─────────────────────────────────────────────────── */}
      <footer className="relative border-t border-lavender/45 bg-[linear-gradient(180deg,#fff9f3_0%,#f4ecfc_100%)]">
        <div className="mx-auto grid w-full max-w-7xl gap-8 px-5 py-10 sm:px-8 md:grid-cols-[1.3fr_0.7fr_0.7fr]">
          <div>
            <Logo />
            <p className="mt-3 max-w-xs text-[0.82rem] font-semibold leading-relaxed text-plum-500">
              A cozy real-time chat room for the people who feel like home. Soft lavender, warm hellos, and a
              window seat saved just for you.
            </p>
            <p className="mt-3 font-hand text-[1.05rem] text-dusty">made with care, lavender, and a little bit of whimsy.</p>
          </div>
          <div>
            <p className="text-[0.68rem] font-extrabold uppercase tracking-[0.16em] text-plum-400">Wander over</p>
            <ul className="mt-3 space-y-2.5 text-[0.82rem] font-bold text-plum-600">
              <li><a href="#peek" className="transition-colors hover:text-plum">A peek inside</a></li>
              <li><a href="#why" className="transition-colors hover:text-plum">Why Petalie</a></li>
              <li><Link to="/demo" className="transition-colors hover:text-plum">Demo room</Link></li>
            </ul>
          </div>
          <div>
            <p className="text-[0.68rem] font-extrabold uppercase tracking-[0.16em] text-plum-400">Your corner</p>
            <ul className="mt-3 space-y-2.5 text-[0.82rem] font-bold text-plum-600">
              {user ? (
                <li><Link to="/app" className="transition-colors hover:text-plum">Open Petalie</Link></li>
              ) : (
                <>
                  <li><Link to="/signup" className="transition-colors hover:text-plum">Create an account</Link></li>
                  <li><Link to="/login" className="transition-colors hover:text-plum">Log in</Link></li>
                </>
              )}
              <li><Link to="/demo/settings" className="transition-colors hover:text-plum">Demo profile</Link></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-lavender/40">
          <div className="mx-auto flex w-full max-w-7xl flex-col items-center justify-between gap-2 px-5 py-4 text-[0.7rem] font-bold text-plum-400 sm:flex-row sm:px-8">
            <span>© {CURRENT_YEAR} Petalie. A little place for your people.</span>
            <span className="inline-flex items-center gap-1.5">
              <HeartDoodle className="h-3.5 w-3.5" color="#E7A9C0" />
              be gentle with yourself today
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}

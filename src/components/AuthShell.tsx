import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Quote } from 'lucide-react';
import { CozyRoomScene, FlowerDoodle, HeartDoodle, Logo, Sparkle, WashiTape } from './illustrations';

const CURRENT_YEAR = new Date().getFullYear();

export function AuthShell({
  eyebrow,
  title,
  subtitle,
  children,
  footer,
  quote,
}: {
  eyebrow: string;
  title: ReactNode;
  subtitle: string;
  children: ReactNode;
  footer: ReactNode;
  quote: string;
}) {
  return (
    <div className="paper relative flex min-h-dvh flex-col overflow-hidden">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute -left-24 top-24 h-96 w-96 rounded-full bg-lilac/80 blur-3xl" />
        <div className="absolute -right-28 bottom-0 h-[28rem] w-[28rem] rounded-full bg-blush/45 blur-3xl" />
        <div className="absolute left-1/3 top-1/2 h-64 w-64 rounded-full bg-periwinkle/20 blur-3xl" />
        <Sparkle className="absolute right-[10%] top-24 h-7 w-7 animate-twinkle" color="#E7A9C0" />
        <FlowerDoodle className="absolute bottom-20 left-[8%] h-10 w-10 rotate-12 opacity-25" />
      </div>

      <header className="relative z-10 mx-auto flex w-full max-w-[1180px] items-center justify-between px-5 py-5 sm:px-8">
        <Link to="/" aria-label="Petalie home" className="inline-flex">
          <Logo compact />
        </Link>
        <Link
          to="/"
          className="inline-flex h-10 items-center gap-1.5 rounded-2xl border border-lavender/60 bg-white/65 px-3.5 text-[0.78rem] font-extrabold text-plum-600 backdrop-blur transition-all hover:-translate-y-0.5 hover:bg-white hover:text-plum"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back home
        </Link>
      </header>

      <main className="relative z-10 mx-auto flex w-full max-w-[1180px] flex-1 items-stretch px-5 pb-8 sm:px-8">
        <div className="grid w-full items-stretch gap-6 lg:grid-cols-[1.04fr_0.96fr]">
          {/* form card */}
          <motion.section
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex flex-col justify-center overflow-hidden rounded-[34px] border border-white/90 bg-cream/95 px-5 py-8 shadow-soft backdrop-blur-sm sm:px-10 sm:py-10"
          >
            <WashiTape color="blush" rotate={-7} className="-left-5 top-7 !w-24 opacity-70" />
            <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-lilac/70 blur-2xl" aria-hidden="true" />
            <div className="relative mx-auto w-full max-w-[410px]">
              <p className="font-hand text-[1.25rem] leading-none text-dusty">{eyebrow}</p>
              <h1 className="mt-2 font-display text-[2.15rem] font-semibold leading-[1.08] tracking-[-0.035em] text-plum sm:text-[2.55rem]">
                {title}
              </h1>
              <p className="mt-3 max-w-sm text-[0.88rem] font-semibold leading-relaxed text-plum-500">{subtitle}</p>
              <div className="mt-7">{children}</div>
              <div className="mt-6 text-center text-[0.8rem] font-semibold text-plum-500">{footer}</div>
            </div>
          </motion.section>

          {/* illustrated side */}
          <motion.aside
            initial={{ opacity: 0, y: 20, rotate: 1.4 }}
            animate={{ opacity: 1, y: 0, rotate: 0.8 }}
            transition={{ duration: 0.55, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="relative hidden min-h-[600px] flex-col overflow-hidden rounded-[34px] border border-white/80 bg-[linear-gradient(150deg,#d9c9f2_0%,#eee7fa_40%,#f8dfe9_100%)] p-5 shadow-soft lg:flex"
          >
            <WashiTape color="butter" rotate={5} className="-right-5 top-6 !w-24 opacity-80" />
            <div className="pointer-events-none absolute inset-0 opacity-40 [background-image:radial-gradient(rgba(165,138,207,0.55)_0.8px,transparent_0.8px)] [background-size:22px_22px]" aria-hidden="true" />
            <div className="relative flex items-center justify-between px-2 pt-2">
              <span className="rounded-full border border-white/80 bg-white/65 px-3 py-1.5 font-hand text-[1rem] leading-none text-plum-600 backdrop-blur">
                pull up a cushion
              </span>
              <HeartDoodle className="h-5 w-5 rotate-12" color="#77568E" />
            </div>

            <div className="relative my-auto py-4">
              <div className="overflow-hidden rounded-[28px] shadow-[0_20px_45px_-24px_rgba(68,48,82,0.5)]">
                <CozyRoomScene />
              </div>
              <Sparkle className="absolute -left-2 top-4 h-7 w-7 animate-twinkle" color="#FFF1CE" />
              <Sparkle className="absolute -right-1 bottom-10 h-5 w-5 animate-twinkle [animation-delay:1s]" color="#E7A9C0" />
            </div>

            <div className="relative rounded-[24px] border border-white/80 bg-white/75 px-4 py-3.5 shadow-card backdrop-blur-sm">
              <Quote className="absolute -top-2.5 left-4 h-5 w-5 rotate-180 text-dusty" aria-hidden="true" />
              <p className="font-display text-[1.05rem] font-medium italic leading-snug text-plum">“{quote}”</p>
              <div className="mt-2 flex items-center gap-1.5 text-[0.66rem] font-extrabold uppercase tracking-[0.14em] text-plum-400">
                <span className="h-1 w-1 rounded-full bg-rose-deep" />
                notes from the Petalie room
              </div>
            </div>
          </motion.aside>
        </div>
      </main>

      <footer className="relative z-10 mx-auto flex w-full max-w-[1180px] flex-wrap items-center justify-between gap-2 px-5 pb-5 text-[0.7rem] font-bold text-plum-400 sm:px-8">
        <span>© {CURRENT_YEAR} Petalie · a little place for your people</span>
        <span className="font-hand text-[0.98rem] text-plum-400">soft chats, warm hellos</span>
      </footer>
    </div>
  );
}

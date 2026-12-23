import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';
import { useAuth } from '../context/auth-context';
import { EmptyNestArt, FlowerDoodle, Logo, Sparkle } from '../components/illustrations';
import { buttonClasses } from '../components/ui';

export function NotFoundPage() {
  const { user } = useAuth();

  return (
    <div className="paper relative flex min-h-dvh flex-col overflow-hidden">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute -left-24 top-16 h-96 w-96 rounded-full bg-lilac/80 blur-3xl" />
        <div className="absolute -right-24 bottom-0 h-[26rem] w-[26rem] rounded-full bg-blush/40 blur-3xl" />
        <Sparkle className="absolute right-[14%] top-24 h-7 w-7 animate-twinkle" color="#E7A9C0" />
        <FlowerDoodle className="absolute bottom-24 left-[10%] h-10 w-10 rotate-12 opacity-25" />
      </div>

      <header className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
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

      <main className="relative z-10 mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center px-5 pb-16 text-center">
        <EmptyNestArt className="w-[300px] max-w-full" />
        <span className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-lavender/70 bg-white/75 px-3 py-1 text-[0.66rem] font-extrabold uppercase tracking-[0.14em] text-plum-500">
          <Compass className="h-3 w-3" aria-hidden="true" />
          404 · a little lost
        </span>
        <h1 className="mt-3 font-display text-[2.4rem] font-semibold leading-[1.04] tracking-[-0.035em] text-plum sm:text-[3.1rem]">
          This room isn&apos;t on our map.
        </h1>
        <p className="mx-auto mt-3 max-w-md text-[0.94rem] font-semibold leading-relaxed text-plum-500">
          The page may have moved, or the link took a wrong turn somewhere cozy. Let&apos;s get you back to
          somewhere warm.
        </p>
        <div className="mt-6 flex flex-col items-center gap-3 sm:flex-row">
          <Link to="/" className={buttonClasses('primary', 'lg')}>
            <ArrowLeft className="h-[18px] w-[18px]" aria-hidden="true" />
            Take me home
          </Link>
          <Link to={user ? '/app' : '/demo'} className={buttonClasses('secondary', 'lg')}>
            {user ? 'Open my chats' : 'Peek into the demo'}
          </Link>
        </div>
      </main>
    </div>
  );
}

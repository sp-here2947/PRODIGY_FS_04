import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  BellRing,
  Check,
  CheckCircle2,
  Flower2,
  LoaderCircle,
  LogOut,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  UserRound,
} from 'lucide-react';
import { useAuth } from '../context/auth-context';
import { useChat } from '../context/chat-context';
import type { AvatarKey } from '../lib/types';
import { AVATAR_KEYS, AVATAR_LABELS, cn, errorMessage } from '../lib/utils';
import { AvatarArt, FlowerDoodle, HeartDoodle, Sparkle, WashiTape } from '../components/illustrations';
import { Alert, Button, FieldError, Input, Textarea, UserAvatar } from '../components/ui';

export function SettingsPage() {
  const navigate = useNavigate();
  const auth = useAuth();
  const {
    mode,
    currentUser,
    loading,
    updateProfile,
    resetDemo,
    notificationSupported,
    notificationPermission,
    requestBrowserNotifications,
  } = useChat();

  const base = mode === 'demo' ? '/demo' : '/app';
  const [displayName, setDisplayName] = useState('');
  const [statusText, setStatusText] = useState('');
  const [avatarKey, setAvatarKey] = useState<AvatarKey>('luna');
  const [touched, setTouched] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [enablingNotifications, setEnablingNotifications] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    if (!currentUser) return;
    setDisplayName(currentUser.display_name);
    setStatusText(currentUser.status_text);
    setAvatarKey(currentUser.avatar_key);
    setTouched(false);
  }, [currentUser]);

  const nameError = touched && displayName.trim().length < 2 ? 'Please share a name with at least 2 characters.' : null;
  const statusError = touched && statusText.trim().length > 90 ? 'Please keep your note under 90 characters.' : null;

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setTouched(true);
    setSaveError(null);
    setSuccess(null);
    if (displayName.trim().length < 2 || statusText.trim().length > 90) return;
    setSaving(true);
    try {
      await updateProfile({ display_name: displayName, status_text: statusText, avatar_key: avatarKey });
      setSuccess('Your little corner has been updated.');
      setTouched(false);
    } catch (err) {
      setSaveError(errorMessage(err, 'We could not save your changes just now. Please try again.'));
    } finally {
      setSaving(false);
    }
  };

  const enableNotifications = async () => {
    setEnablingNotifications(true);
    try {
      await requestBrowserNotifications();
    } finally {
      setEnablingNotifications(false);
    }
  };

  const handleResetDemo = async () => {
    if (resetting) return;
    const confirmed = window.confirm('Reset the demo room? This restores the original sample chats and removes any demo messages or photos you added.');
    if (!confirmed) return;
    setResetting(true);
    setSaveError(null);
    try {
      await resetDemo();
      setSuccess('The demo room is fresh again.');
    } catch (err) {
      setSaveError(errorMessage(err, 'We could not reset the demo room just now.'));
    } finally {
      setResetting(false);
    }
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await auth.logout();
      navigate('/', { replace: true });
    } finally {
      setLoggingOut(false);
    }
  };

  if (loading && !currentUser) {
    return (
      <div className="paper scroll-soft h-full w-full overflow-y-auto">
        <div className="mx-auto max-w-3xl space-y-5 px-5 py-10">
          <div className="skeleton h-9 w-48 rounded-full" />
          <div className="skeleton h-52 w-full rounded-[32px]" />
          <div className="skeleton h-96 w-full rounded-[32px]" />
        </div>
      </div>
    );
  }

  const previewName = displayName.trim() || currentUser?.display_name || 'Your name';
  const previewStatus = statusText.trim() || 'A little note about you.';

  return (
    <div className="scroll-soft paper relative h-full min-h-0 w-full overflow-y-auto overflow-x-hidden">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute -right-24 top-0 h-80 w-80 rounded-full bg-blush/35 blur-3xl" />
        <div className="absolute -left-20 top-1/3 h-72 w-72 rounded-full bg-lilac/70 blur-3xl" />
        <Sparkle className="absolute right-[12%] top-24 h-6 w-6 animate-twinkle" color="#E7A9C0" />
        <FlowerDoodle className="absolute bottom-16 right-[8%] h-9 w-9 rotate-12 opacity-30" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 mx-auto w-full max-w-4xl px-4 pb-10 pt-5 sm:px-7 sm:pt-7"
      >
        {/* top bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => navigate(base)}
            className="inline-flex h-10 items-center gap-2 rounded-2xl border border-lavender/60 bg-white/75 px-3.5 text-[0.78rem] font-extrabold text-plum-700 transition-all hover:-translate-y-0.5 hover:bg-white"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to chats
          </button>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/80 bg-white/65 px-3 py-1.5 text-[0.64rem] font-extrabold uppercase tracking-[0.14em] text-plum-500">
              <UserRound className="h-3 w-3 text-dusty" aria-hidden="true" />
              Profile &amp; settings
            </span>
            {mode === 'demo' && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-blush bg-[#fdf1f5] px-3 py-1.5 text-[0.64rem] font-extrabold uppercase tracking-[0.14em] text-plum-700">
                <Sparkles className="h-3 w-3 text-rose-deep" aria-hidden="true" />
                Demo
              </span>
            )}
          </div>
        </div>

        {/* hero preview */}
        <div className="relative mt-5 overflow-hidden rounded-[32px] border border-white/85 bg-[linear-gradient(125deg,#eee7fa_0%,#f8e4ee_52%,#fff4e6_100%)] p-5 shadow-card sm:p-7">
          <WashiTape color="lavender" rotate={-7} className="-left-4 top-4 !w-24 opacity-70" />
          <div className="pointer-events-none absolute -right-10 -top-12 h-48 w-48 rounded-full bg-white/45 blur-2xl" aria-hidden="true" />
          <HeartDoodle className="absolute right-8 top-6 hidden h-7 w-7 rotate-12 opacity-50 sm:block" />
          <div className="relative flex flex-col items-start gap-5 sm:flex-row sm:items-center">
            <motion.div whileHover={{ rotate: -2, scale: 1.02 }} transition={{ type: 'spring', stiffness: 260, damping: 18 }}>
              <UserAvatar
                avatarKey={avatarKey}
                avatarUrl={currentUser?.avatar_url}
                name={previewName}
                size="xl"
                showPresence
                online
                className="ring-4 ring-white/70 ring-offset-4 ring-offset-lilac"
              />
            </motion.div>
            <div className="min-w-0 flex-1">
              <p className="font-hand text-[1.15rem] leading-none text-dusty">this is you, in Petalie</p>
              <h1 className="mt-1.5 truncate font-display text-[2rem] font-semibold leading-tight tracking-[-0.03em] text-plum sm:text-[2.35rem]">
                {previewName}
              </h1>
              <p className="mt-1.5 max-w-lg text-[0.86rem] font-semibold leading-relaxed text-plum-600">
                {previewStatus}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/70 px-2.5 py-1 text-[0.64rem] font-extrabold uppercase tracking-wider text-[#4c745a]">
                  <span className="h-1.5 w-1.5 rounded-full bg-moss" />
                  Online
                </span>
                <span className="rounded-full bg-white/70 px-2.5 py-1 text-[0.64rem] font-extrabold text-plum-500">
                  {AVATAR_LABELS[avatarKey]} illustrated look
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
          {/* profile form */}
          <form onSubmit={(event) => void handleSave(event)} className="rounded-[30px] border border-white/90 bg-white/75 p-5 shadow-card backdrop-blur-sm sm:p-6" noValidate>
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-lilac text-plum-600">
                <Flower2 className="h-[18px] w-[18px]" aria-hidden="true" />
              </span>
              <div>
                <h2 className="font-display text-[1.4rem] font-semibold leading-none tracking-[-0.02em] text-plum">Make it yours</h2>
                <p className="mt-1 text-[0.72rem] font-bold text-plum-400">Pick a look and a few words your friends will see.</p>
              </div>
            </div>

            <div className="mt-5">
              <div className="flex items-center justify-between gap-2">
                <label className="text-[0.72rem] font-extrabold uppercase tracking-[0.12em] text-plum-500">Choose your look</label>
                <span className="font-hand text-[0.96rem] leading-none text-dusty">six little characters</span>
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2.5 sm:grid-cols-6">
                {AVATAR_KEYS.map((key) => {
                  const selected = avatarKey === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => {
                        setAvatarKey(key);
                        setSuccess(null);
                      }}
                      aria-pressed={selected}
                      aria-label={`${AVATAR_LABELS[key]} illustrated avatar`}
                      className={cn(
                        'group relative flex flex-col items-center gap-1.5 rounded-[22px] border-2 p-2 transition-all',
                        selected
                          ? 'border-dusty bg-lilac/70 shadow-[0_8px_20px_-14px_rgba(68,48,82,0.5)]'
                          : 'border-transparent bg-white/60 hover:-translate-y-0.5 hover:border-lavender hover:bg-white',
                      )}
                    >
                      <AvatarArt avatarKey={key} name={AVATAR_LABELS[key]} className="h-14 w-14" />
                      <span className={cn('text-[0.66rem] font-extrabold', selected ? 'text-plum-700' : 'text-plum-400')}>
                        {AVATAR_LABELS[key]}
                      </span>
                      {selected && (
                        <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full border-2 border-cream bg-plum text-cream">
                          <Check className="h-2.5 w-2.5" aria-hidden="true" />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-5">
              <label htmlFor="settings-name" className="text-[0.72rem] font-extrabold uppercase tracking-[0.12em] text-plum-500">
                Display name
              </label>
              <Input
                id="settings-name"
                className="mt-1.5"
                value={displayName}
                onChange={(event) => {
                  setDisplayName(event.target.value);
                  setSuccess(null);
                }}
                onBlur={() => setTouched(true)}
                maxLength={60}
                placeholder="What should friends call you?"
                invalid={Boolean(nameError)}
                autoComplete="name"
              />
              <FieldError>{nameError}</FieldError>
            </div>

            <div className="mt-4">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="settings-status" className="text-[0.72rem] font-extrabold uppercase tracking-[0.12em] text-plum-500">
                  Little note
                </label>
                <span className={cn('text-[0.64rem] font-bold', statusText.length > 90 ? 'text-[#a84552]' : 'text-plum-400')}>
                  {statusText.length}/90
                </span>
              </div>
              <Textarea
                id="settings-status"
                className="mt-1.5 min-h-[84px] resize-none"
                value={statusText}
                onChange={(event) => {
                  setStatusText(event.target.value);
                  setSuccess(null);
                }}
                onBlur={() => setTouched(true)}
                maxLength={120}
                rows={3}
                placeholder="A tiny thought, your favourite drink, or what you are up to…"
                invalid={Boolean(statusError)}
              />
              <FieldError>{statusError}</FieldError>
            </div>

            {saveError && <Alert className="mt-4">{saveError}</Alert>}
            {success && (
              <Alert tone="success" className="mt-4">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{success}</span>
              </Alert>
            )}

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <p className="font-hand text-[1rem] leading-none text-dusty">tiny changes, warmer chats</p>
              <Button type="submit" loading={saving} disabled={saving}>
                {!saving && <Check className="h-4 w-4" aria-hidden="true" />}
                {saving ? 'Saving…' : 'Save changes'}
              </Button>
            </div>
          </form>

          {/* side cards */}
          <div className="space-y-4">
            <section className="rounded-[28px] border border-white/90 bg-white/75 p-5 shadow-card backdrop-blur-sm">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-blush/70 text-plum-700">
                  <BellRing className="h-[18px] w-[18px]" aria-hidden="true" />
                </span>
                <h2 className="font-display text-[1.2rem] font-semibold leading-none text-plum">Browser alerts</h2>
              </div>
              <p className="mt-3 text-[0.78rem] font-semibold leading-relaxed text-plum-500">
                {notificationPermission === 'granted'
                  ? 'They are on. We will quietly wave at you when a new message arrives while you are in another tab.'
                  : notificationPermission === 'denied'
                    ? 'Notifications are blocked for this site. You can allow them again from your browser’s site settings.'
                    : notificationSupported
                      ? 'Optional: let your browser show a small note when someone writes while Petalie is in the background.'
                      : 'This browser does not support desktop notifications. In-app unread badges still work.'}
              </p>
              {notificationSupported && notificationPermission === 'default' && (
                <Button
                  variant="soft"
                  size="sm"
                  className="mt-3.5 w-full"
                  loading={enablingNotifications}
                  onClick={() => void enableNotifications()}
                >
                  {!enablingNotifications && <BellRing className="h-3.5 w-3.5" aria-hidden="true" />}
                  Turn on browser alerts
                </Button>
              )}
              {notificationPermission === 'granted' && (
                <span className="mt-3.5 inline-flex items-center gap-1.5 rounded-full bg-moss-soft px-3 py-1.5 text-[0.7rem] font-extrabold text-[#426a52]">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Alerts are on
                </span>
              )}
            </section>

            {mode === 'live' ? (
              <>
                <section className="rounded-[28px] border border-white/90 bg-white/75 p-5 shadow-card backdrop-blur-sm">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-lilac text-plum-600">
                      <ShieldCheck className="h-[18px] w-[18px]" aria-hidden="true" />
                    </span>
                    <h2 className="font-display text-[1.2rem] font-semibold leading-none text-plum">Your privacy</h2>
                  </div>
                  <p className="mt-3 text-[0.78rem] font-semibold leading-relaxed text-plum-500">
                    You are signed in to a real Petalie account. Your email stays private, and only you and the
                    person you are writing to can read your conversations or view shared photos.
                  </p>
                </section>
                <section className="rounded-[28px] border border-white/90 bg-white/75 p-5 shadow-card backdrop-blur-sm">
                  <h2 className="font-display text-[1.2rem] font-semibold leading-none text-plum">Account</h2>
                  <p className="mt-2.5 text-[0.78rem] font-semibold leading-relaxed text-plum-500">
                    Finished chatting for now? You can sign back in whenever you like.
                  </p>
                  <Button
                    variant="secondary"
                    size="sm"
                    className="mt-3.5 w-full"
                    loading={loggingOut}
                    onClick={() => void handleLogout()}
                  >
                    {!loggingOut && <LogOut className="h-3.5 w-3.5" aria-hidden="true" />}
                    {loggingOut ? 'Logging out…' : 'Log out'}
                  </Button>
                </section>
              </>
            ) : (
              <section className="rounded-[28px] border border-white/90 bg-white/75 p-5 shadow-card backdrop-blur-sm">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-lilac text-plum-600">
                    <Sparkles className="h-[18px] w-[18px]" aria-hidden="true" />
                  </span>
                  <h2 className="font-display text-[1.2rem] font-semibold leading-none text-plum">Demo room</h2>
                </div>
                <p className="mt-3 text-[0.78rem] font-semibold leading-relaxed text-plum-500">
                  This profile and its chats are samples stored only in this browser. Nothing here touches a real
                  Petalie account.
                </p>
                <div className="mt-3.5 flex flex-col gap-2">
                  <Button
                    variant="danger"
                    size="sm"
                    className="w-full"
                    loading={resetting}
                    onClick={() => void handleResetDemo()}
                  >
                    {!resetting && <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />}
                    {resetting ? 'Resetting…' : 'Reset demo room'}
                  </Button>
                  <Link
                    to="/signup"
                    className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-xl bg-plum px-3.5 text-[0.8rem] font-bold text-cream transition-colors hover:bg-plum-700"
                  >
                    Create your own Petalie
                  </Link>
                </div>
              </section>
            )}

            <div className="rounded-[24px] border border-dashed border-lavender bg-lilac/30 px-4 py-3 text-center">
              <p className="font-hand text-[1.02rem] leading-tight text-plum-500">
                be soft with yourself today
              </p>
              <div className="mt-1 flex items-center justify-center gap-1.5 text-[0.64rem] font-bold text-plum-400">
                <HeartDoodle className="h-3 w-3" color="#A58ACF" />
                Petalie · a little place for your people
              </div>
            </div>
          </div>
        </div>

        {loading && (
          <div className="mt-4 flex items-center justify-center gap-2 text-xs font-bold text-plum-400">
            <LoaderCircle className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            Syncing your corner…
          </div>
        )}
      </motion.div>
    </div>
  );
}

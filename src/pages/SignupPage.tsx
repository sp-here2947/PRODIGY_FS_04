import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ArrowRight, Check, CheckCircle2, Eye, EyeOff, LockKeyhole, Mail, MailOpen, Sparkles, User } from 'lucide-react';
import { useAuth } from '../context/auth-context';
import { AuthShell } from '../components/AuthShell';
import { Alert, Button, FieldError, Input, Spinner, buttonClasses } from '../components/ui';
import { cn, friendlyAuthError } from '../lib/utils';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

interface FieldErrors {
  name?: string;
  email?: string;
  password?: string;
}

export function SignupPage() {
  const auth = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [waitingForEmail, setWaitingForEmail] = useState(false);

  const passwordLongEnough = password.length >= 8;
  const passwordHasMix = /[A-Za-z]/.test(password) && /\d/.test(password);

  if (auth.loading) {
    return (
      <div className="paper flex min-h-dvh items-center justify-center">
        <Spinner className="h-7 w-7" />
      </div>
    );
  }
  if (auth.user) return <Navigate to="/app" replace />;

  const validate = () => {
    const next: FieldErrors = {};
    const cleanName = name.trim().replace(/\s+/g, ' ');
    if (cleanName.length < 2) next.name = 'Please share a name with at least 2 characters.';
    else if (cleanName.length > 40) next.name = 'Please keep your name under 40 characters.';
    if (!email.trim()) next.email = 'Please add your email address.';
    else if (!EMAIL_RE.test(email.trim())) next.email = 'That email doesn’t look quite right.';
    if (!password) next.password = 'Please choose a password.';
    else if (!passwordLongEnough) next.password = 'Make your password at least 8 characters long.';
    else if (!passwordHasMix) next.password = 'Mix in at least one letter and one number.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);
    if (!validate()) return;
    setSubmitting(true);
    try {
      const result = await auth.signup(name, email, password);
      if (result.needsEmailConfirmation) {
        setWaitingForEmail(true);
      } else {
        navigate('/app', { replace: true });
      }
    } catch (error) {
      setFormError(friendlyAuthError(error instanceof Error ? error.message : 'We could not create your account. Please try again.'));
    } finally {
      setSubmitting(false);
    }
  };

  if (waitingForEmail) {
    return (
      <AuthShell
        eyebrow="one tiny step"
        title={
          <>
            A little letter is on its <span className="italic text-plum-600">way.</span>
          </>
        }
        subtitle="We sent a confirmation link to your inbox. Click it, then come back and log in — your corner will be waiting."
        quote="good things take a moment. like tea steeping, or a letter finding its way to you."
        footer={
          <>
            Wrong address?{' '}
            <button
              type="button"
              onClick={() => setWaitingForEmail(false)}
              className="font-extrabold text-plum underline decoration-dusty/60 decoration-2 underline-offset-4 hover:decoration-plum"
            >
              Use a different email
            </button>
          </>
        }
      >
        <div className="rounded-[26px] border border-lavender/60 bg-lilac/40 px-5 py-5 text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-[22px] bg-white text-dusty shadow-card">
            <MailOpen className="h-6 w-6" aria-hidden="true" />
          </span>
          <p className="mt-3 font-display text-xl font-semibold text-plum">Check your inbox</p>
          <p className="mt-1.5 text-[0.84rem] font-semibold leading-relaxed text-plum-500">
            Confirmation link sent to <span className="font-extrabold text-plum-700">{email.trim().toLowerCase()}</span>.
            It may take a minute to arrive — remember to peek in spam just in case.
          </p>
        </div>
        <div className="mt-5 space-y-2.5">
          <Link to="/login" className={buttonClasses('primary', 'lg', 'w-full')}>
            <ArrowRight className="h-[18px] w-[18px]" aria-hidden="true" />
            Go to login
          </Link>
          <Link to="/demo" className={buttonClasses('secondary', 'md', 'w-full')}>
            <Sparkles className="h-4 w-4 text-rose-deep" aria-hidden="true" />
            Explore the demo while you wait
          </Link>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      eyebrow="come on in"
      title={
        <>
          Save yourself a <span className="italic text-plum-600">little seat.</span>
        </>
      }
      subtitle="Create your Petalie account and make a soft, cozy corner for the people who feel like home."
      quote="the kettle is on, the cushions are plumped, and there is a spot here with your name on it."
      footer={
        <>
          Already have a corner?{' '}
          <Link to="/login" className="font-extrabold text-plum underline decoration-dusty/60 decoration-2 underline-offset-4 transition-colors hover:decoration-plum">
            Log in instead
          </Link>
        </>
      }
    >
      {!auth.configured && (
        <Alert tone="info" className="mb-5">
          <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-dusty" aria-hidden="true" />
          <span>
            Petalie isn’t connected to Supabase in this build yet, so new accounts can’t be created until{' '}
            <code className="rounded bg-white/70 px-1 py-0.5 text-[0.72rem]">.env</code> is set up. You can explore the{' '}
            <Link to="/demo" className="font-extrabold underline underline-offset-2">
              demo room
            </Link>{' '}
            right now.
          </span>
        </Alert>
      )}

      {formError && (
        <Alert className="mb-5">
          <span>{formError}</span>
        </Alert>
      )}

      <form onSubmit={(event) => void onSubmit(event)} noValidate className="space-y-4">
        <div>
          <label htmlFor="signup-name" className="mb-1.5 block pl-1 text-[0.72rem] font-extrabold uppercase tracking-[0.12em] text-plum-500">
            Your name
          </label>
          <Input
            id="signup-name"
            type="text"
            autoComplete="name"
            placeholder="What should friends call you?"
            value={name}
            maxLength={60}
            onChange={(event) => {
              setName(event.target.value);
              if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
            }}
            icon={<User className="h-4 w-4" aria-hidden="true" />}
            invalid={Boolean(errors.name)}
          />
          <FieldError>{errors.name}</FieldError>
        </div>

        <div>
          <label htmlFor="signup-email" className="mb-1.5 block pl-1 text-[0.72rem] font-extrabold uppercase tracking-[0.12em] text-plum-500">
            Email address
          </label>
          <Input
            id="signup-email"
            type="email"
            autoComplete="email"
            inputMode="email"
            placeholder="you@example.com"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
            }}
            icon={<Mail className="h-4 w-4" aria-hidden="true" />}
            invalid={Boolean(errors.email)}
          />
          <FieldError>{errors.email}</FieldError>
        </div>

        <div>
          <label htmlFor="signup-password" className="mb-1.5 block pl-1 text-[0.72rem] font-extrabold uppercase tracking-[0.12em] text-plum-500">
            Password
          </label>
          <Input
            id="signup-password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            placeholder="At least 8 characters"
            value={password}
            onChange={(event) => {
              setPassword(event.target.value);
              if (errors.password) setErrors((prev) => ({ ...prev, password: undefined }));
            }}
            icon={<LockKeyhole className="h-4 w-4" aria-hidden="true" />}
            invalid={Boolean(errors.password)}
            trailing={
              <button
                type="button"
                onClick={() => setShowPassword((visible) => !visible)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                title={showPassword ? 'Hide password' : 'Show password'}
                className="flex h-9 w-9 items-center justify-center rounded-xl text-plum-400 transition-colors hover:bg-lilac hover:text-plum-700"
              >
                {showPassword ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
              </button>
            }
          />
          <FieldError>{errors.password}</FieldError>
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 pl-1">
            <span className={cn('inline-flex items-center gap-1 text-[0.68rem] font-bold', passwordLongEnough ? 'text-[#4c745a]' : 'text-plum-400')}>
              <span className={cn('flex h-4 w-4 items-center justify-center rounded-full', passwordLongEnough ? 'bg-moss-soft' : 'bg-lilac')}>
                <Check className="h-2.5 w-2.5" aria-hidden="true" />
              </span>
              8+ characters
            </span>
            <span className={cn('inline-flex items-center gap-1 text-[0.68rem] font-bold', passwordHasMix ? 'text-[#4c745a]' : 'text-plum-400')}>
              <span className={cn('flex h-4 w-4 items-center justify-center rounded-full', passwordHasMix ? 'bg-moss-soft' : 'bg-lilac')}>
                <Check className="h-2.5 w-2.5" aria-hidden="true" />
              </span>
              letters &amp; numbers
            </span>
          </div>
        </div>

        <Button type="submit" size="lg" className="mt-2 w-full" loading={submitting} disabled={submitting}>
          {!submitting && <ArrowRight className="h-[18px] w-[18px]" aria-hidden="true" />}
          {submitting ? 'Saving your seat…' : 'Create my Petalie account'}
        </Button>

        <p className="flex items-start justify-center gap-1.5 px-2 text-center text-[0.68rem] font-semibold leading-relaxed text-plum-400">
          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-dusty" aria-hidden="true" />
          Your password is stored securely by Supabase Auth and never kept in plain text.
        </p>
      </form>

      <div className="mt-5 flex items-center gap-3">
        <span className="h-px flex-1 bg-lavender/60" />
        <span className="text-[0.66rem] font-extrabold uppercase tracking-[0.16em] text-plum-400">just looking around?</span>
        <span className="h-px flex-1 bg-lavender/60" />
      </div>

      <Link
        to="/demo"
        className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-dusty/50 bg-lilac/35 text-[0.84rem] font-extrabold text-plum-700 transition-all hover:-translate-y-0.5 hover:border-dusty hover:bg-lilac/70"
      >
        <Sparkles className="h-4 w-4 text-rose-deep" aria-hidden="true" />
        Explore the demo room first
      </Link>
    </AuthShell>
  );
}

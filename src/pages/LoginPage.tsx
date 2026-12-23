import { useState, type FormEvent } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Eye, EyeOff, LockKeyhole, Mail, Sparkles } from 'lucide-react';
import { useAuth } from '../context/auth-context';
import { AuthShell } from '../components/AuthShell';
import { Alert, Button, FieldError, Input, Spinner } from '../components/ui';
import { friendlyAuthError } from '../lib/utils';

interface LoginLocationState {
  from?: string;
  message?: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function LoginPage() {
  const auth = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const state = (location.state as LoginLocationState | null) ?? null;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(state?.message ?? null);
  const [submitting, setSubmitting] = useState(false);

  const target = state?.from && state.from.startsWith('/') ? state.from : '/app';

  if (auth.loading) {
    return (
      <div className="paper flex min-h-dvh items-center justify-center">
        <Spinner className="h-7 w-7" />
      </div>
    );
  }
  if (auth.user) return <Navigate to={target} replace />;

  const validate = () => {
    const next: { email?: string; password?: string } = {};
    if (!email.trim()) next.email = 'Please add your email address.';
    else if (!EMAIL_RE.test(email.trim())) next.email = 'That email doesn’t look quite right.';
    if (!password) next.password = 'Please add your password.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);
    setNotice(null);
    if (!validate()) return;
    setSubmitting(true);
    try {
      await auth.login(email, password);
      navigate(target, { replace: true });
    } catch (error) {
      setFormError(friendlyAuthError(error instanceof Error ? error.message : 'We could not log you in. Please try again.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      eyebrow="welcome back"
      title={
        <>
          Your seat is still <span className="italic text-plum-600">warm.</span>
        </>
      }
      subtitle="Log in to pick up where you left off — your people have been saving up stories for you."
      quote="come sit by the window. we saved you a cushion and a cup of something warm."
      footer={
        <>
          New to Petalie?{' '}
          <Link to="/signup" className="font-extrabold text-plum underline decoration-dusty/60 decoration-2 underline-offset-4 transition-colors hover:decoration-plum">
            Create your account
          </Link>
        </>
      }
    >
      {!auth.configured && (
        <Alert tone="info" className="mb-5">
          <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-dusty" aria-hidden="true" />
          <span>
            Petalie isn’t connected to Supabase in this build yet. You can still explore the{' '}
            <Link to="/demo" className="font-extrabold underline underline-offset-2">
              demo room
            </Link>
            . Check <code className="rounded bg-white/70 px-1 py-0.5 text-[0.72rem]">.env.example</code> to connect a project.
          </span>
        </Alert>
      )}

      {notice && (
        <Alert tone="success" className="mb-5">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{notice}</span>
        </Alert>
      )}

      {formError && (
        <Alert className="mb-5">
          <span>{formError}</span>
        </Alert>
      )}

      <form onSubmit={(event) => void onSubmit(event)} noValidate className="space-y-4">
        <div>
          <label htmlFor="login-email" className="mb-1.5 block pl-1 text-[0.72rem] font-extrabold uppercase tracking-[0.12em] text-plum-500">
            Email address
          </label>
          <Input
            id="login-email"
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
            aria-describedby={errors.email ? 'login-email-error' : undefined}
          />
          <div id="login-email-error">
            <FieldError>{errors.email}</FieldError>
          </div>
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between gap-2 pl-1">
            <label htmlFor="login-password" className="text-[0.72rem] font-extrabold uppercase tracking-[0.12em] text-plum-500">
              Password
            </label>
            <span className="font-hand text-[0.95rem] leading-none text-dusty">whisper it softly</span>
          </div>
          <Input
            id="login-password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            placeholder="Your secret password"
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
        </div>

        <Button type="submit" size="lg" className="mt-2 w-full" loading={submitting} disabled={submitting}>
          {!submitting && <ArrowRight className="h-[18px] w-[18px]" aria-hidden="true" />}
          {submitting ? 'Opening your corner…' : 'Log in to Petalie'}
        </Button>
      </form>

      <div className="mt-5 flex items-center gap-3">
        <span className="h-px flex-1 bg-lavender/60" />
        <span className="text-[0.66rem] font-extrabold uppercase tracking-[0.16em] text-plum-400">or just peek in</span>
        <span className="h-px flex-1 bg-lavender/60" />
      </div>

      <Link
        to="/demo"
        className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-dusty/50 bg-lilac/35 text-[0.84rem] font-extrabold text-plum-700 transition-all hover:-translate-y-0.5 hover:border-dusty hover:bg-lilac/70"
      >
        <Sparkles className="h-4 w-4 text-rose-deep" aria-hidden="true" />
        Explore the demo room — no account needed
      </Link>
    </AuthShell>
  );
}

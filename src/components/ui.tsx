import { forwardRef, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from 'react';
import { motion, type HTMLMotionProps } from 'framer-motion';
import { LoaderCircle } from 'lucide-react';
import { cn } from '../lib/utils';
import type { AvatarKey } from '../lib/types';
import { AvatarArt } from './illustrations';

type ButtonVariant = 'primary' | 'secondary' | 'soft' | 'ghost' | 'blush' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg';

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-plum text-cream shadow-[0_10px_24px_-10px_rgba(68,48,82,0.7)] hover:bg-plum-700 active:bg-plum-900',
  secondary:
    'bg-white/80 text-plum border border-lavender/80 shadow-[0_6px_18px_-12px_rgba(68,48,82,0.4)] hover:bg-white hover:border-dusty/60',
  soft: 'bg-lilac text-plum hover:bg-lavender/70',
  ghost: 'bg-transparent text-plum hover:bg-lilac/80',
  blush: 'bg-blush text-plum shadow-[0_10px_24px_-12px_rgba(207,127,157,0.7)] hover:bg-[#f8dbe5]',
  danger: 'bg-[#fbe8e6] text-[#9a3d48] hover:bg-[#f7d7d4]',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'h-9 gap-1.5 rounded-xl px-3.5 text-[0.8rem]',
  md: 'h-11 gap-2 rounded-2xl px-5 text-sm',
  lg: 'h-13 gap-2.5 rounded-2xl px-7 text-[0.95rem]',
};

export function buttonClasses(variant: ButtonVariant = 'primary', size: ButtonSize = 'md', className?: string) {
  return cn(
    'inline-flex select-none items-center justify-center font-bold tracking-[-0.01em] transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-55',
    variantClasses[variant],
    sizeClasses[size],
    className,
  );
}

type MotionButtonProps = Omit<HTMLMotionProps<'button'>, 'children'> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  children?: ReactNode;
};

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled,
  className,
  children,
  type = 'button',
  ...props
}: MotionButtonProps) {
  return (
    <motion.button
      type={type}
      disabled={disabled || loading}
      whileHover={disabled || loading ? undefined : { y: -1.5 }}
      whileTap={disabled || loading ? undefined : { scale: 0.975, y: 0 }}
      transition={{ type: 'spring', stiffness: 420, damping: 26 }}
      className={buttonClasses(variant, size, className)}
      {...props}
    >
      {loading && <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />}
      {children}
    </motion.button>
  );
}

export function NativeButton({
  variant = 'primary',
  size = 'md',
  className,
  children,
  type = 'button',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant; size?: ButtonSize }) {
  return (
    <button type={type} className={buttonClasses(variant, size, className)} {...props}>
      {children}
    </button>
  );
}

type MotionIconButtonProps = Omit<HTMLMotionProps<'button'>, 'children'> & {
  label: string;
  children: ReactNode;
  tone?: 'default' | 'solid' | 'ghost';
  size?: 'sm' | 'md';
};

export function IconButton({
  label,
  children,
  tone = 'default',
  size = 'md',
  className,
  type = 'button',
  ...props
}: MotionIconButtonProps) {
  return (
    <motion.button
      type={type}
      aria-label={label}
      title={label}
      whileHover={{ y: -1.5 }}
      whileTap={{ scale: 0.94 }}
      transition={{ type: 'spring', stiffness: 420, damping: 24 }}
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-2xl transition-colors',
        size === 'md' ? 'h-11 w-11' : 'h-9 w-9 rounded-xl',
        tone === 'default' && 'border border-lavender/70 bg-white/75 text-plum hover:bg-white hover:text-plum-700',
        tone === 'solid' && 'bg-plum text-cream shadow-[0_8px_20px_-10px_rgba(68,48,82,0.8)] hover:bg-plum-700',
        tone === 'ghost' && 'text-plum-600 hover:bg-white/70 hover:text-plum',
        className,
      )}
      {...props}
    >
      {children}
    </motion.button>
  );
}

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  icon?: ReactNode;
  trailing?: ReactNode;
  invalid?: boolean;
};

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { icon, trailing, invalid, className, ...props },
  ref,
) {
  return (
    <div className="relative">
      {icon && (
        <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-dusty">{icon}</span>
      )}
      <input
        ref={ref}
        aria-invalid={invalid || undefined}
        className={cn(
          'h-12 w-full rounded-2xl border bg-white/75 px-4 text-[0.93rem] font-semibold text-plum shadow-[inset_0_1px_2px_rgba(68,48,82,0.04)] transition-all placeholder:font-medium placeholder:text-plum-300 focus:border-dusty focus:bg-white focus:outline-none focus:ring-4 focus:ring-lavender/35',
          icon ? 'pl-11' : '',
          trailing ? 'pr-12' : '',
          invalid ? 'border-rose-deep/70 focus:border-rose-deep focus:ring-blush/50' : 'border-lavender/70',
          className,
        )}
        {...props}
      />
      {trailing && <span className="absolute right-2 top-1/2 -translate-y-1/2">{trailing}</span>}
    </div>
  );
});

type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & { invalid?: boolean };

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { invalid, className, ...props },
  ref,
) {
  return (
    <textarea
      ref={ref}
      aria-invalid={invalid || undefined}
      className={cn(
        'w-full rounded-2xl border border-lavender/70 bg-white/75 px-4 py-3 text-[0.93rem] font-semibold text-plum shadow-[inset_0_1px_2px_rgba(68,48,82,0.04)] transition-all placeholder:font-medium placeholder:text-plum-300 focus:border-dusty focus:bg-white focus:outline-none focus:ring-4 focus:ring-lavender/35',
        invalid && 'border-rose-deep/70 focus:border-rose-deep focus:ring-blush/50',
        className,
      )}
      {...props}
    />
  );
});

export function FieldError({ children }: { children?: ReactNode }) {
  if (!children) return null;
  return <p className="mt-1.5 pl-1 text-xs font-semibold text-[#a84552]">{children}</p>;
}

export function Alert({
  tone = 'error',
  children,
  className,
}: {
  tone?: 'error' | 'success' | 'info';
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={cn(
        'flex items-start gap-2.5 rounded-2xl border px-4 py-3 text-[0.82rem] font-semibold leading-relaxed',
        tone === 'error' && 'border-rose-deep/25 bg-[#fdf0f1] text-[#8f3c4b]',
        tone === 'success' && 'border-moss/25 bg-moss-soft/70 text-[#3f6650]',
        tone === 'info' && 'border-lavender/70 bg-lilac/70 text-plum-700',
        className,
      )}
    >
      {children}
    </div>
  );
}

const avatarSizes = {
  xs: 'h-8 w-8 rounded-[34%]',
  sm: 'h-9 w-9 rounded-[34%]',
  md: 'h-11 w-11 rounded-[34%]',
  lg: 'h-14 w-14 rounded-[34%]',
  xl: 'h-24 w-24 rounded-[30%]',
};

const dotSizes = {
  xs: 'h-2.5 w-2.5 border-[1.5px]',
  sm: 'h-2.5 w-2.5 border-2',
  md: 'h-3 w-3 border-2',
  lg: 'h-3.5 w-3.5 border-2',
  xl: 'h-4 w-4 border-2',
};

export function UserAvatar({
  avatarKey,
  avatarUrl,
  name,
  size = 'md',
  online,
  showPresence = false,
  className,
}: {
  avatarKey: AvatarKey;
  avatarUrl?: string | null;
  name: string;
  size?: keyof typeof avatarSizes;
  online?: boolean;
  showPresence?: boolean;
  className?: string;
}) {
  return (
    <span className={cn('relative inline-flex shrink-0', className)}>
      <AvatarArt
        avatarKey={avatarKey}
        avatarUrl={avatarUrl}
        name={name}
        className={avatarSizes[size]}
      />
      {showPresence && (
        <span
          className={cn(
            'absolute bottom-0 right-0 rounded-full border-cream',
            dotSizes[size],
            online ? 'animate-pulse-soft bg-moss' : 'bg-[#c9bed0]',
          )}
          title={online ? 'Online' : 'Offline'}
        />
      )}
    </span>
  );
}

export function Divider({ label, className }: { label?: string; className?: string }) {
  if (!label) return <hr className={cn('border-lavender/50', className)} />;
  return (
    <div className={cn('flex items-center gap-3 text-[0.7rem] font-bold uppercase tracking-[0.16em] text-plum-400', className)}>
      <span className="h-px flex-1 bg-lavender/60" />
      <span>{label}</span>
      <span className="h-px flex-1 bg-lavender/60" />
    </div>
  );
}

export function Spinner({ className }: { className?: string }) {
  return <LoaderCircle className={cn('h-5 w-5 animate-spin text-dusty', className)} aria-hidden="true" />;
}

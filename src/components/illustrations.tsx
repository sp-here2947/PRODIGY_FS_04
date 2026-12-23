import { useId } from 'react';
import type { AvatarKey } from '../lib/types';
import { cn } from '../lib/utils';

/* ------------------------------------------------------------------ */
/*  Brand mark                                                         */
/* ------------------------------------------------------------------ */

export function PetalieMark({ className }: { className?: string }) {
  const id = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 48 48" className={cn('h-9 w-9', className)} aria-hidden="true">
      <defs>
        <linearGradient id={`mark-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#B79CDC" />
          <stop offset="100%" stopColor="#8C6BAE" />
        </linearGradient>
        <linearGradient id={`petal-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFF9F3" />
          <stop offset="100%" stopColor="#F4CEDB" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="44" height="44" rx="15" fill={`url(#mark-${id})`} />
      <g transform="translate(24 24)">
        {[0, 72, 144, 216, 288].map((angle) => (
          <ellipse
            key={angle}
            cx="0"
            cy="-10.5"
            rx="6.6"
            ry="9"
            fill={`url(#petal-${id})`}
            transform={`rotate(${angle})`}
            opacity="0.96"
          />
        ))}
        <circle r="5.2" fill="#FFE7B3" />
        <circle r="2.1" cx="-1.2" cy="-1.2" fill="#F7C6D8" />
      </g>
      <path d="M38 8.5l1.1 2.5 2.5 1.1-2.5 1.1L38 15.7l-1.1-2.5-2.5-1.1 2.5-1.1z" fill="#FFF9F3" />
      <path d="M9 34l.8 1.8 1.8.8-1.8.8L9 39.2l-.8-1.8-1.8-.8 1.8-.8z" fill="#FFE7B3" opacity="0.9" />
    </svg>
  );
}

export function Logo({
  className,
  compact = false,
  onClick,
}: {
  className?: string;
  compact?: boolean;
  onClick?: () => void;
}) {
  const content = (
    <>
      <PetalieMark className={compact ? 'h-8 w-8' : 'h-10 w-10'} />
      <span className="flex flex-col items-start leading-none">
        <span
          className={cn(
            'font-display font-semibold tracking-[-0.02em] text-plum',
            compact ? 'text-[1.35rem]' : 'text-[1.65rem]',
          )}
        >
          Petalie
        </span>
        {!compact && (
          <span className="mt-0.5 font-hand text-[0.95rem] leading-none text-dusty">
            a little place for your people
          </span>
        )}
      </span>
    </>
  );
  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={cn('flex items-center gap-2.5 text-left', className)}>
        {content}
      </button>
    );
  }
  return <div className={cn('flex items-center gap-2.5', className)}>{content}</div>;
}

/* ------------------------------------------------------------------ */
/*  Doodles & decorative bits                                          */
/* ------------------------------------------------------------------ */

export function Sparkle({ className, color = '#D9C9F2' }: { className?: string; color?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cn('h-5 w-5', className)} aria-hidden="true">
      <path d="M12 1.5c.7 5.6 4.9 9.8 10.5 10.5-5.6.7-9.8 4.9-10.5 10.5C11.3 16.9 7.1 12.7 1.5 12 7.1 11.3 11.3 7.1 12 1.5Z" fill={color} />
    </svg>
  );
}

export function FlowerDoodle({ className, color = '#A58ACF', center = '#FFF9F3' }: { className?: string; color?: string; center?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={cn('h-7 w-7', className)} aria-hidden="true" fill="none">
      {[0, 60, 120, 180, 240, 300].map((a) => (
        <ellipse key={a} cx="20" cy="11" rx="5" ry="8" fill={color} opacity="0.9" transform={`rotate(${a} 20 20)`} />
      ))}
      <circle cx="20" cy="20" r="4.4" fill={center} />
      <circle cx="20" cy="20" r="1.6" fill={color} opacity="0.6" />
    </svg>
  );
}

export function HeartDoodle({ className, color = '#E7A9C0', filled = false }: { className?: string; color?: string; filled?: boolean }) {
  return (
    <svg viewBox="0 0 32 30" className={cn('h-5 w-5', className)} aria-hidden="true">
      <path
        d="M16 27C8.5 21.8 3 16.9 3 11.2 3 6.9 6.3 3.8 10.2 3.8c2.4 0 4.5 1.2 5.8 3.1 1.3-1.9 3.4-3.1 5.8-3.1C25.7 3.8 29 6.9 29 11.2 29 16.9 23.5 21.8 16 27Z"
        fill={filled ? color : 'none'}
        stroke={color}
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function StarDoodle({ className, color = '#FFE7B3', stroke = '#443052' }: { className?: string; color?: string; stroke?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={cn('h-6 w-6', className)} aria-hidden="true">
      <path
        d="M16 2.8c.9 7.5 5.7 12.3 13.2 13.2C21.7 16.9 16.9 21.7 16 29.2 15.1 21.7 10.3 16.9 2.8 16 10.3 15.1 15.1 10.3 16 2.8Z"
        fill={color}
      />
      <path d="M16 8.5c.4 3.4 2.6 5.6 6 6-3.4.4-5.6 2.6-6 6-.4-3.4-2.6-5.6-6-6 3.4-.4 5.6-2.6 6-6Z" fill={stroke} opacity="0.12" />
    </svg>
  );
}

export function WavyUnderline({ className, color = '#E7A9C0' }: { className?: string; color?: string }) {
  return (
    <svg viewBox="0 0 220 18" className={cn('h-3 w-full', className)} preserveAspectRatio="none" aria-hidden="true" fill="none">
      <path d="M3 11.5c18-8 30 5 49-1s31-8 50-1 34 7 52 0 42-7 63 1" stroke={color} strokeWidth="5" strokeLinecap="round" />
    </svg>
  );
}

export function WashiTape({
  className,
  color = 'blush',
  rotate = 0,
}: {
  className?: string;
  color?: 'blush' | 'lavender' | 'periwinkle' | 'butter';
  rotate?: number;
}) {
  const fills: Record<string, [string, string]> = {
    blush: ['#F4CEDB', '#E7A9C0'],
    lavender: ['#D9C9F2', '#A58ACF'],
    periwinkle: ['#C9CBF1', '#9EA3DE'],
    butter: ['#FBEBC8', '#EBCF95'],
  };
  const [base, dots] = fills[color];
  return (
    <span
      aria-hidden="true"
      className={cn('pointer-events-none absolute block h-6 w-24 overflow-hidden opacity-80 shadow-[0_2px_4px_rgba(68,48,82,0.12)]', className)}
      style={{
        transform: `rotate(${rotate}deg)`,
        background: `repeating-linear-gradient(135deg, ${base} 0 9px, ${dots} 9px 11px, ${base} 11px 20px)`,
        clipPath: 'polygon(0 8%, 4% 0, 8% 10%, 12% 2%, 88% 3%, 93% 0, 100% 12%, 97% 90%, 92% 100%, 86% 92%, 10% 96%, 5% 100%, 0 88%)',
      }}
    />
  );
}

/* ------------------------------------------------------------------ */
/*  Illustrated avatars                                                */
/* ------------------------------------------------------------------ */

const SKIN = {
  light: { base: '#F9DFCF', shade: '#F0C8B4' },
  fair: { base: '#F6D7C2', shade: '#EABEA6' },
  warm: { base: '#F0CDB2', shade: '#DDAF90' },
  tan: { base: '#D9A47C', shade: '#C68C64' },
  deep: { base: '#A66E4B', shade: '#8A5738' },
};

interface AvatarSpec {
  bg: [string, string];
  hair: string;
  hairShade: string;
  skin: keyof typeof SKIN;
  eyes: string;
  outfit: string;
  outfitShade: string;
  inner?: string;
  blush: string;
}

const SPECS: Record<AvatarKey, AvatarSpec> = {
  luna: { bg: ['#F1E9FB', '#D9C9F2'], hair: '#B79BDA', hairShade: '#9577BE', skin: 'light', eyes: '#6D548A', outfit: '#FFF4E6', outfitShade: '#EBD9C7', blush: '#F2B2C4' },
  maya: { bg: ['#FCE9EF', '#F4CEDB'], hair: '#D98FA5', hairShade: '#BC7088', skin: 'light', eyes: '#7A514B', outfit: '#FFF6EC', outfitShade: '#EBD8C5', blush: '#F1A9B7' },
  jun: { bg: ['#E6E7FB', '#B9BCEB'], hair: '#453657', hairShade: '#31253F', skin: 'fair', eyes: '#3D3049', outfit: '#C3B1E8', outfitShade: '#A18BCB', inner: '#F4EEFC', blush: '#EDAEB7' },
  elodie: { bg: ['#FFF3E1', '#F9DCC3'], hair: '#E8BF7C', hairShade: '#C99B55', skin: 'fair', eyes: '#88663F', outfit: '#F6C9D8', outfitShade: '#E3A6BB', blush: '#F0A6AE' },
  sora: { bg: ['#F8EAF0', '#EBD2E1'], hair: '#3D4C5C', hairShade: '#2B3745', skin: 'fair', eyes: '#4B5C66', outfit: '#58406E', outfitShade: '#423056', inner: '#F1E7F8', blush: '#E9A7B4' },
  nina: { bg: ['#FFF4E5', '#F8DDC7'], hair: '#3B2838', hairShade: '#2A1B28', skin: 'deep', eyes: '#2F1D21', outfit: '#B9A7E2', outfitShade: '#9985C9', inner: '#FFF5EA', blush: '#D17F6E' },
};

function Face({ spec, id }: { spec: AvatarSpec; id: string }) {
  const skin = SKIN[spec.skin];
  return (
    <>
      <ellipse cx="60" cy="86" rx="9" ry="11" fill={skin.shade} />
      <path d="M37 55c0-19 10-28 23-28s23 9 23 28c0 18-10 30-23 30S37 73 37 55Z" fill={`url(#skin-${id})`} />
      <ellipse cx="36" cy="60" rx="4" ry="5.5" fill={skin.base} />
      <ellipse cx="84" cy="60" rx="4" ry="5.5" fill={skin.base} />
      {/* blush */}
      <ellipse cx="45" cy="66" rx="5.5" ry="3" fill={spec.blush} opacity="0.5" />
      <ellipse cx="75" cy="66" rx="5.5" ry="3" fill={spec.blush} opacity="0.5" />
      {/* eyes */}
      <ellipse cx="49.5" cy="57" rx="3.4" ry="4.6" fill={spec.eyes} />
      <ellipse cx="70.5" cy="57" rx="3.4" ry="4.6" fill={spec.eyes} />
      <circle cx="50.7" cy="55.2" r="1.25" fill="#FFF9F3" />
      <circle cx="71.7" cy="55.2" r="1.25" fill="#FFF9F3" />
      <circle cx="48.5" cy="59" r="0.65" fill="#FFF9F3" opacity="0.8" />
      <circle cx="69.5" cy="59" r="0.65" fill="#FFF9F3" opacity="0.8" />
      <path d="M44.6 52.6c2.4-1.7 5.6-1.9 8.5-.5" stroke="#3F2B4A" strokeWidth="1.5" strokeLinecap="round" fill="none" />
      <path d="M67 52.1c2.9-1.4 6.1-1.2 8.5.5" stroke="#3F2B4A" strokeWidth="1.5" strokeLinecap="round" fill="none" />
      <path d="M45.5 47.2c2.4-1 5.1-1 7.6-.1" stroke={spec.hairShade} strokeWidth="1.3" strokeLinecap="round" fill="none" opacity="0.8" />
      <path d="M67 47.1c2.5-.9 5.2-.9 7.6.1" stroke={spec.hairShade} strokeWidth="1.3" strokeLinecap="round" fill="none" opacity="0.8" />
      {/* nose + mouth */}
      <path d="M60 62.5c-.7 1.2-1 1.9.1 2.3" stroke={skin.shade} strokeWidth="1.2" strokeLinecap="round" fill="none" />
      <path d="M55.2 70.2c2.8 2.6 6.8 2.6 9.6 0" stroke="#9A4F62" strokeWidth="1.8" strokeLinecap="round" fill="none" />
      <path d="M57.8 72.3c1.4.8 3 .8 4.4 0" stroke="#D98A9B" strokeWidth="1.1" strokeLinecap="round" fill="none" opacity="0.8" />
    </>
  );
}

function AvatarSvg({ avatarKey }: { avatarKey: AvatarKey }) {
  const rawId = useId().replace(/:/g, '');
  const id = `${rawId}-${avatarKey}`;
  const spec = SPECS[avatarKey];
  const skin = SKIN[spec.skin];

  const shoulders = (
    <>
      <path d="M15 122c1.5-18 14-27 27-30l18 8 18-8c13 3 25.5 12 27 30Z" fill={spec.outfit} />
      <path d="M42 92c4 8 10 12 18 12s14-4 18-12l-8-4-10 8-10-8Z" fill={spec.outfitShade} opacity="0.55" />
      {spec.inner && <path d="M48 93l12 13 12-13-6-4-6 7-6-7Z" fill={spec.inner} />}
    </>
  );

  return (
    <svg viewBox="0 0 120 120" className="h-full w-full" aria-hidden="true">
      <defs>
        <clipPath id={`clip-${id}`}>
          <rect width="120" height="120" rx="34" />
        </clipPath>
        <linearGradient id={`bg-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={spec.bg[0]} />
          <stop offset="100%" stopColor={spec.bg[1]} />
        </linearGradient>
        <linearGradient id={`skin-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={skin.base} />
          <stop offset="100%" stopColor={skin.base} />
        </linearGradient>
        <linearGradient id={`outfit-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={spec.outfit} />
          <stop offset="100%" stopColor={spec.outfitShade} />
        </linearGradient>
      </defs>
      <g clipPath={`url(#clip-${id})`}>
        <rect width="120" height="120" fill={`url(#bg-${id})`} />
        {/* background sparkles */}
        <path d="M15 22l1.6 3.8 3.8 1.6-3.8 1.6L15 32.8l-1.6-3.8-3.8-1.6 3.8-1.6z" fill="#FFF9F3" opacity="0.95" />
        <circle cx="102" cy="30" r="2.6" fill="#FFF9F3" opacity="0.8" />
        <circle cx="94" cy="17" r="1.5" fill="#FFF9F3" opacity="0.7" />
        <circle cx="22" cy="84" r="2" fill="#FFF9F3" opacity="0.55" />
        <path d="M102 78c1.8 0 3.3-1.4 3.3-3.2 0 1.8 1.4 3.2 3.2 3.2-1.8 0-3.2 1.5-3.2 3.3 0-1.8-1.5-3.3-3.3-3.3Z" fill="#FFF9F3" opacity="0.7" />

        {/* back hair */}
        {avatarKey === 'luna' && (
          <>
            <path d="M33 60c-4-24 8-42 27-42s31 18 27 42c-1 16-4 28-10 38l-8-3 5-30-28-2-4 32-8 3c-6-12-9-22-11-38Z" fill={spec.hair} />
            <path d="M80 80c8 6 12 20 8 34-6-3-12-4-17-2 5-10 8-21 9-32Z" fill={spec.hair} />
            <path d="M83 86c6 8 7 18 5 27" stroke={spec.hairShade} strokeWidth="1.6" fill="none" strokeLinecap="round" opacity="0.6" />
            <path d="M87 111c2-2 5-3 8-2" stroke="#F4CEDB" strokeWidth="3" strokeLinecap="round" fill="none" />
          </>
        )}
        {avatarKey === 'maya' && (
          <path d="M32 62c-4-25 9-44 28-44s32 19 28 44c-1 16-2 25-8 33-5-3-8-9-9-17l-22 0c-1 8-4 14-9 17-6-8-7-17-8-33Z" fill={spec.hair} />
        )}
        {avatarKey === 'jun' && (
          <>
            <path d="M33 58c-5-22 7-40 27-40 19 0 32 17 27 42-1 13-5 21-11 27l-6-12-22-1-6 14c-5-8-8-17-9-30Z" fill={spec.hair} />
            <path d="M42 18c5-5 11-7 18-7 8 0 15 3 20 9-5 6-11 9-19 9-8 0-14-4-19-11Z" fill={spec.hairShade} />
          </>
        )}
        {avatarKey === 'elodie' && (
          <>
            <path d="M31 64c-5-26 7-46 29-46 21 0 33 20 29 46-1 12-1 22-5 34-5 2-10 2-14 0l1-22H49l1 22c-4 2-9 2-14 0-4-12-4-22-5-34Z" fill={spec.hair} />
            <path d="M34 84c-5 8-5 17-1 26 6-5 11-8 16-8-6-5-11-11-15-18Z" fill={spec.hair} />
            <path d="M86 84c5 8 5 17 1 26-6-5-11-8-16-8 6-5 11-11 15-18Z" fill={spec.hair} />
            <path d="M35 92c-2 5-2 10 0 14M85 92c2 5 2 10 0 14" stroke={spec.hairShade} strokeWidth="1.4" strokeLinecap="round" fill="none" opacity="0.6" />
          </>
        )}
        {avatarKey === 'sora' && (
          <path d="M32 64c-5-26 8-46 28-46s34 20 28 47c-1 11-2 18-5 25l-5-5 1-24-8 3-5-10-7 9-8-8-6 10-8-4 1 25-5 5c-3-8-4-16-6-27Z" fill={spec.hair} />
        )}
        {avatarKey === 'nina' && (
          <>
            <circle cx="38" cy="42" r="17" fill={spec.hair} />
            <circle cx="82" cy="42" r="17" fill={spec.hair} />
            <circle cx="33" cy="62" r="13" fill={spec.hair} />
            <circle cx="87" cy="62" r="13" fill={spec.hair} />
            <circle cx="38" cy="79" r="11" fill={spec.hair} />
            <circle cx="82" cy="79" r="11" fill={spec.hair} />
            <path d="M36 55c-3-22 9-38 26-38 16 0 27 14 25 36-1 8-4 11-8 11l-4-9H48l-4 11c-4-2-7-6-8-11Z" fill={spec.hair} />
          </>
        )}

        {/* body */}
        {shoulders}

        {/* neck + face */}
        <Face spec={spec} id={id} />

        {/* front hair + accessories */}
        {avatarKey === 'luna' && (
          <>
            <path d="M36 50c2-17 11-27 25-27 9 0 17 4 22 13-8 2-15 0-21-4-3 8-10 14-20 17l-2 13c-3-3-4-7-4-12Z" fill={spec.hair} />
            <path d="M64 26c8 0 14 4 18 11-6 4-12 6-18 6" fill={spec.hair} />
            <path d="M78 36l1.2 2.8 2.8 1.2-2.8 1.2L78 44l-1.2-2.8-2.8-1.2 2.8-1.2z" fill="#FFE7B3" />
            <circle cx="84" cy="44" r="1.4" fill="#FFE7B3" />
            {spec.inner && <path d="M48 94l12 14 12-14-7-4-5 6-5-6Z" fill={spec.inner} />}
          </>
        )}
        {avatarKey === 'maya' && (
          <>
            <path d="M37 50c1-18 11-28 25-28 10 0 18 5 23 15-7 1-13-1-18-5-4 8-12 15-23 17l-2 11c-3-3-5-6-5-10Z" fill={spec.hair} />
            <path d="M70 25c8 2 13 7 16 15-6 2-11 1-16-2" fill={spec.hair} />
            <path d="M79 38c4-1 7-3 9-6 2 2 3 4 4 6-3 4-7 6-12 6" fill={spec.hairShade} />
            <circle cx="52" cy="64" r="0.8" fill="#C9806F" opacity="0.7" />
            <circle cx="56" cy="66" r="0.7" fill="#C9806F" opacity="0.7" />
            <circle cx="67" cy="65" r="0.8" fill="#C9806F" opacity="0.7" />
            <circle cx="63" cy="67" r="0.7" fill="#C9806F" opacity="0.7" />
          </>
        )}
        {avatarKey === 'jun' && (
          <>
            <path d="M36 49c1-17 11-27 24-27 8 0 15 3 20 10-7 4-13 4-19 1-4 8-11 15-21 19l-2 9c-2-4-3-8-2-12Z" fill={spec.hair} />
            <path d="M66 24c7 1 13 5 17 12-5 4-10 6-15 6" fill={spec.hair} />
            <g fill="none" stroke="#C9A45C" strokeWidth="1.8">
              <circle cx="49.5" cy="58" r="8.8" fill="rgba(255,249,243,0.16)" />
              <circle cx="70.5" cy="58" r="8.8" fill="rgba(255,249,243,0.16)" />
              <path d="M58.3 57.5c1.4-1 3-1 4.4 0" />
              <path d="M40.7 56l-6-1.5M79.3 56l6-1.5" />
            </g>
            <path d="M46 96l6 26M74 96l-6 26" stroke="#F4EEFC" strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="46" cy="121" r="1.5" fill="#F4EEFC" />
          </>
        )}
        {avatarKey === 'elodie' && (
          <>
            <path d="M36 51c2-18 11-29 25-29 10 0 19 6 23 16-7 2-14 0-19-4-4 9-12 16-24 19l-1 11c-3-4-4-8-4-13Z" fill={spec.hair} />
            <path d="M67 25c8 2 14 8 17 16-6 3-12 2-17-1" fill={spec.hair} />
            <g transform="rotate(-22 82 38)">
              <rect x="75" y="35" width="15" height="6" rx="3" fill="#F4CEDB" stroke="#D58FA6" strokeWidth="1" />
              <circle cx="78.5" cy="38" r="1" fill="#FFF9F3" />
            </g>
            <circle cx="53" cy="64.5" r="0.8" fill="#D49A5F" opacity="0.65" />
            <circle cx="57" cy="66.5" r="0.7" fill="#D49A5F" opacity="0.65" />
            <circle cx="66" cy="66" r="0.8" fill="#D49A5F" opacity="0.65" />
          </>
        )}
        {avatarKey === 'sora' && (
          <>
            <path d="M36 51c2-18 11-29 24-29 9 0 16 4 21 11-6 3-12 3-17 0-3 8-9 15-17 18l-3 15-4-4-3 5-1-16Z" fill={spec.hair} />
            <path d="M63 23c8 1 14 5 19 12-5 4-10 6-15 6" fill={spec.hair} />
            <g fill="none" stroke="#C9A45C" strokeWidth="1.8">
              <circle cx="49.5" cy="58" r="9.2" fill="rgba(255,249,243,0.14)" />
              <circle cx="70.5" cy="58" r="9.2" fill="rgba(255,249,243,0.14)" />
              <path d="M58.7 57.6c1.2-.9 2.4-.9 3.6 0" />
              <path d="M40.3 56l-6.3-1.5M79.7 56l6.3-1.5" />
            </g>
            <path d="M41 19l1 2.4 2.4 1-2.4 1-1 2.4-1-2.4-2.4-1 2.4-1z" fill="#FFE7B3" />
            <path d="M14 50l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z" fill="#FFF9F3" opacity="0.8" />
          </>
        )}
        {avatarKey === 'nina' && (
          <>
            <path d="M38 49c2-16 11-26 23-26 9 0 17 5 21 14-6 3-12 3-17 0-4 8-11 14-21 17l-3 12c-2-5-3-11-3-17Z" fill={spec.hair} />
            <path d="M63 24c8 1 15 6 19 14-6 4-12 5-18 3" fill={spec.hair} />
            <circle cx="38" cy="75" r="2.8" fill="none" stroke="#E8BC64" strokeWidth="1.6" />
            <circle cx="82" cy="75" r="2.8" fill="none" stroke="#E8BC64" strokeWidth="1.6" />
            <path d="M48 94l12 14 12-14-7-4-5 6-5-6Z" fill={spec.inner} />
          </>
        )}
      </g>
    </svg>
  );
}

export function AvatarArt({
  avatarKey,
  avatarUrl,
  name,
  className,
  ring = false,
}: {
  avatarKey: AvatarKey;
  avatarUrl?: string | null;
  name: string;
  className?: string;
  ring?: boolean;
}) {
  return (
    <span
      className={cn(
        'relative inline-flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-[34%] bg-lilac shadow-[0_4px_12px_-4px_rgba(68,48,82,0.25)]',
        ring && 'ring-2 ring-white/90 ring-offset-2 ring-offset-lilac',
        className,
      )}
      title={name}
    >
      {avatarUrl ? (
        <img src={avatarUrl} alt={name} className="h-full w-full object-cover" loading="lazy" />
      ) : (
        <AvatarSvg avatarKey={avatarKey} />
      )}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/*  Cozy hero room scene (background SVG)                              */
/* ------------------------------------------------------------------ */

export function CozyRoomScene({ className }: { className?: string }) {
  const raw = useId().replace(/:/g, '');
  const id = raw;
  return (
    <svg viewBox="0 0 620 520" className={cn('h-auto w-full', className)} role="img" aria-label="A cozy lavender room with an arched window, a sleeping cat, a laptop with chat bubbles and cups of tea">
      <defs>
        <linearGradient id={`wall-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F3ECFC" />
          <stop offset="55%" stopColor="#E9DFF8" />
          <stop offset="100%" stopColor="#F8E5EC" />
        </linearGradient>
        <linearGradient id={`sky-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#6F5D9A" />
          <stop offset="38%" stopColor="#A58ACF" />
          <stop offset="72%" stopColor="#E7A9C0" />
          <stop offset="100%" stopColor="#FBE3C9" />
        </linearGradient>
        <linearGradient id={`floor-${id}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#D9C9F2" />
          <stop offset="100%" stopColor="#C6B2E7" />
        </linearGradient>
        <linearGradient id={`seat-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFF9F3" />
          <stop offset="100%" stopColor="#F2E4D9" />
        </linearGradient>
        <linearGradient id={`curtain-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F4CEDB" />
          <stop offset="100%" stopColor="#E7A9C0" stopOpacity="0.75" />
        </linearGradient>
        <linearGradient id={`laptop-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#5B4373" />
          <stop offset="100%" stopColor="#3B2A4C" />
        </linearGradient>
        <radialGradient id={`glow-${id}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFE7B3" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#FFE7B3" stopOpacity="0" />
        </radialGradient>
        <clipPath id={`arch-${id}`}>
          <path d="M310 92c66 0 116 48 116 112v178H194V204c0-64 50-112 116-112Z" />
        </clipPath>
        <pattern id={`dots-${id}`} width="26" height="26" patternUnits="userSpaceOnUse">
          <circle cx="4" cy="4" r="1.2" fill="#A58ACF" opacity="0.18" />
        </pattern>
      </defs>

      {/* room shell */}
      <rect x="18" y="14" width="584" height="492" rx="46" fill={`url(#wall-${id})`} />
      <rect x="18" y="14" width="584" height="492" rx="46" fill={`url(#dots-${id})`} />

      {/* arched window */}
      <path d="M182 202c0-76 56-134 128-134s128 58 128 134v196H182Z" fill="#FFF9F3" opacity="0.85" />
      <g clipPath={`url(#arch-${id})`}>
        <rect x="180" y="66" width="260" height="330" fill={`url(#sky-${id})`} />
        {/* stars */}
        {[
          [226, 136, 2], [260, 104, 1.5], [302, 128, 2.2], [382, 120, 1.8], [350, 92, 1.4], [412, 168, 2], [236, 180, 1.4], [394, 210, 1.3],
        ].map(([cx, cy, r], i) => (
          <circle key={i} cx={cx} cy={cy} r={r} fill="#FFF4DE" opacity="0.9" />
        ))}
        <path d="M228 122l1.6 3.6 3.6 1.6-3.6 1.6-1.6 3.6-1.6-3.6-3.6-1.6 3.6-1.6z" fill="#FFF4DE" />
        <path d="M402 142l1.4 3.2 3.2 1.4-3.2 1.4-1.4 3.2-1.4-3.2-3.2-1.4 3.2-1.4z" fill="#FFF4DE" />
        {/* moon */}
        <path d="M370 100c-14 2-24 13-24 27 0 15 12 27 27 27 4 0 8-.8 11-2.2-12-2-21-12.5-21-24.8 0-11 4-20 11-27z" fill="#FFF1CE" />
        {/* clouds */}
        <g fill="#FFF4EE" opacity="0.7">
          <ellipse cx="238" cy="248" rx="45" ry="15" />
          <ellipse cx="268" cy="236" rx="30" ry="16" />
          <ellipse cx="214" cy="238" rx="22" ry="12" />
          <ellipse cx="392" cy="268" rx="52" ry="15" />
          <ellipse cx="368" cy="256" rx="28" ry="16" />
          <ellipse cx="420" cy="258" rx="24" ry="12" />
        </g>
        {/* skyline */}
        <g fill="#5A467A" opacity="0.72">
          <rect x="180" y="318" width="44" height="82" rx="3" />
          <rect x="228" y="298" width="34" height="104" rx="3" />
          <rect x="266" y="330" width="42" height="72" rx="3" />
          <rect x="312" y="310" width="38" height="92" rx="3" />
          <rect x="354" y="336" width="46" height="66" rx="3" />
          <rect x="404" y="304" width="40" height="98" rx="3" />
        </g>
        <g fill="#FFE7B3">
          <rect x="192" y="332" width="5" height="7" rx="1" /><rect x="206" y="348" width="5" height="7" rx="1" /><rect x="238" y="314" width="5" height="7" rx="1" /><rect x="248" y="330" width="5" height="7" rx="1" /><rect x="278" y="346" width="5" height="7" rx="1" /><rect x="322" y="326" width="5" height="7" rx="1" /><rect x="334" y="346" width="5" height="7" rx="1" /><rect x="366" y="352" width="5" height="7" rx="1" /><rect x="414" y="322" width="5" height="7" rx="1" /><rect x="426" y="340" width="5" height="7" rx="1" /><rect x="202" y="366" width="5" height="7" rx="1" /><rect x="380" y="370" width="5" height="7" rx="1" />
        </g>
      </g>
      {/* window frame */}
      <path d="M310 92c66 0 116 48 116 112v158" fill="none" stroke="#FFF9F3" strokeWidth="16" strokeLinecap="round" />
      <path d="M310 92c-66 0-116 48-116 112v158" fill="none" stroke="#FFF9F3" strokeWidth="16" strokeLinecap="round" />
      <path d="M194 362h232" stroke="#FFF9F3" strokeWidth="16" strokeLinecap="round" />
      <path d="M310 100v262M194 250h232" stroke="#FFF9F3" strokeWidth="8" />
      <path d="M310 100v262M194 250h232" stroke="#E7D7F3" strokeWidth="2" />

      {/* curtains */}
      <path d="M132 62c24 6 38 26 42 58 5 44-6 92-2 148 2 24 8 42 14 56-24 6-46 2-62-10 8-74 6-164 8-252Z" fill={`url(#curtain-${id})`} opacity="0.92" />
      <path d="M488 62c-24 6-38 26-42 58-5 44 6 92 2 148-2 24-8 42-14 56 24 6 46 2 62-10-8-74-6-164-8-252Z" fill={`url(#curtain-${id})`} opacity="0.92" />
      <path d="M152 74c4 78 2 162-4 244M160 78c5 76 3 160-2 236M468 74c-4 78-2 162 4 244M460 78c-5 76-3 160 2 236" stroke="#FBE4EB" strokeWidth="3" strokeLinecap="round" fill="none" opacity="0.6" />
      <rect x="118" y="54" width="384" height="14" rx="7" fill="#FFF9F3" />
      <circle cx="134" cy="61" r="9" fill="#A58ACF" /><circle cx="486" cy="61" r="9" fill="#A58ACF" />

      {/* fairy lights */}
      <path d="M72 86c62 34 116 32 168 16M548 86c-62 34-116 32-168 16" stroke="#A58ACF" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      {[92, 122, 152, 182, 212, 242].map((x, i) => {
        const y = 88 + Math.sin(i * 0.8) * 5 + i * 2.4;
        return (
          <g key={x}>
            <circle cx={x} cy={y} r="18" fill={`url(#glow-${id})`} />
            <circle cx={x} cy={y} r="5" fill="#FFE7B3" />
            <path d={`M${x} ${y - 5}v-4`} stroke="#A58ACF" strokeWidth="2" />
          </g>
        );
      })}
      {[528, 498, 468, 438, 408, 378].map((x, i) => {
        const y = 88 + Math.sin(i * 0.8) * 5 + i * 2.4;
        return (
          <g key={x}>
            <circle cx={x} cy={y} r="18" fill={`url(#glow-${id})`} />
            <circle cx={x} cy={y} r="5" fill="#FFE7B3" />
            <path d={`M${x} ${y - 5}v-4`} stroke="#A58ACF" strokeWidth="2" />
          </g>
        );
      })}

      {/* wall frames */}
      <g transform="translate(64 142) rotate(-4)">
        <rect width="88" height="104" rx="10" fill="#FFF9F3" stroke="#D9C9F2" strokeWidth="5" />
        <rect x="11" y="12" width="66" height="58" rx="5" fill="#EEE7FA" />
        {/* tiny cat doodle */}
        <path d="M27 56c0-14 7-24 17-24s17 10 17 24Z" fill="#F4CEDB" />
        <path d="M31 36l4-10 7 7 6-7 4 10" fill="#F4CEDB" stroke="#F4CEDB" strokeWidth="3" strokeLinejoin="round" />
        <circle cx="39" cy="45" r="2" fill="#443052" /><circle cx="49" cy="45" r="2" fill="#443052" />
        <path d="M40 50c2 2 5 2 8 0" stroke="#443052" strokeWidth="1.6" strokeLinecap="round" fill="none" />
        <path d="M20 80c14-4 34-4 48 0" stroke="#E7A9C0" strokeWidth="3" strokeLinecap="round" fill="none" />
      </g>
      <g transform="translate(70 274) rotate(3)">
        <rect width="78" height="62" rx="9" fill="#FFF9F3" stroke="#D9C9F2" strokeWidth="5" />
        <text x="39" y="30" textAnchor="middle" fontFamily="Caveat, cursive" fontSize="22" fill="#77568E">stay a</text>
        <text x="39" y="50" textAnchor="middle" fontFamily="Caveat, cursive" fontSize="22" fill="#77568E">while</text>
        <path d="M20 55c10 3 28 3 38 0" stroke="#F4CEDB" strokeWidth="2.5" strokeLinecap="round" fill="none" />
      </g>
      <g transform="translate(500 154) rotate(5)">
        <rect width="58" height="72" rx="9" fill="#FFF9F3" stroke="#D9C9F2" strokeWidth="5" />
        <path d="M29 50c-10-7-15-12-15-19 0-5 4-8 8-8 3 0 5 1 7 4 2-3 4-4 7-4 4 0 8 3 8 8 0 7-5 12-15 19Z" fill="#F4CEDB" />
      </g>

      {/* floor */}
      <path d="M18 500c72-44 512-44 584 0v6H18Z" fill={`url(#floor-${id})`} />
      <ellipse cx="310" cy="466" rx="196" ry="26" fill="#B79FD8" opacity="0.35" />
      <ellipse cx="310" cy="462" rx="170" ry="22" fill="#FFF4E9" opacity="0.7" />

      {/* window seat */}
      <path d="M176 400h268v56c0 9-7 16-16 16H192c-9 0-16-7-16-16Z" fill={`url(#seat-${id})`} />
      <path d="M176 400h268v14c-74 12-196 12-268 0Z" fill="#F4CEDB" opacity="0.55" />
      <rect x="156" y="466" width="18" height="28" rx="7" fill="#B79FD8" />
      <rect x="446" y="466" width="18" height="28" rx="7" fill="#B79FD8" />

      {/* cushions */}
      <g transform="translate(182 342) rotate(-8)">
        <rect width="66" height="64" rx="22" fill="#F4CEDB" />
        <rect x="7" y="7" width="52" height="50" rx="17" fill="none" stroke="#FBE4EB" strokeWidth="2" strokeDasharray="5 5" />
        <path d="M33 41c-9-6-13-10-13-16 0-4 3-7 7-7 2 0 4 1 6 3 2-2 4-3 6-3 4 0 7 3 7 7 0 6-4 10-13 16Z" fill="#FFF9F3" />
      </g>
      <g transform="translate(414 352) rotate(9)">
        <rect width="62" height="58" rx="20" fill="#C9CBF1" />
        <path d="M16 20c8-6 22-6 30 0M16 32c8-6 22-6 30 0M16 44c8-6 22-6 30 0" stroke="#EEEFFC" strokeWidth="3" strokeLinecap="round" fill="none" opacity="0.85" />
      </g>

      {/* plant */}
      <g transform="translate(512 350)">
        <path d="M16 52h40l-6 46H22Z" fill="#C9A6D8" />
        <path d="M16 52h40l-2 10H18Z" fill="#B78FC9" />
        <path d="M36 52c-2-22-12-36-26-42 2 18 10 32 26 42Z" fill="#8FAF96" />
        <path d="M36 52c2-24 12-40 28-46-2 20-12 36-28 46Z" fill="#A8C3A0" />
        <path d="M36 52c0-24 2-40 10-58 8 18 6 38-10 58Z" fill="#7D9F88" />
      </g>

      {/* stack of books */}
      <g transform="translate(136 438)">
        <rect x="0" y="26" width="74" height="14" rx="5" fill="#B9BCEB" />
        <rect x="6" y="14" width="62" height="14" rx="5" fill="#F4CEDB" />
        <rect x="12" y="2" width="52" height="14" rx="5" fill="#FFF9F3" stroke="#D9C9F2" strokeWidth="2" />
      </g>

      {/* laptop on the seat */}
      <g transform="translate(256 300)">
        <rect x="8" y="0" width="104" height="74" rx="9" fill={`url(#laptop-${id})`} />
        <rect x="14" y="6" width="92" height="60" rx="5" fill="#F8F0FC" />
        <circle cx="24" cy="17" r="5" fill="#F4CEDB" />
        <rect x="32" y="13" width="30" height="7" rx="3.5" fill="#D9C9F2" />
        <rect x="30" y="28" width="48" height="11" rx="5.5" fill="#A58ACF" />
        <rect x="40" y="43" width="56" height="11" rx="5.5" fill="#F4CEDB" />
        <circle cx="24" cy="52" r="2.5" fill="#E7A9C0" />
        <path d="M2 76h116l8 12H-6Z" fill="#D9C9F2" />
        <rect x="44" y="78" width="34" height="4" rx="2" fill="#B79FD8" />
      </g>

      {/* sleeping cat */}
      <g transform="translate(160 376)">
        <ellipse cx="50" cy="48" rx="48" ry="22" fill="#FFF3E4" />
        <path d="M12 48c18-16 56-16 76 0" fill="#FBE8D3" opacity="0.7" />
        <circle cx="72" cy="36" r="22" fill="#FFF3E4" />
        <path d="M57 20l3-15 13 10Z" fill="#FFF3E4" />
        <path d="M87 20l-3-15-13 10Z" fill="#FFF3E4" />
        <path d="M60 21l2-8 7 6Z" fill="#F4CEDB" />
        <path d="M84 21l-2-8-7 6Z" fill="#F4CEDB" />
        <path d="M62 36c2-2 5-2 7 0M76 36c2-2 5-2 7 0" stroke="#443052" strokeWidth="2" strokeLinecap="round" fill="none" />
        <path d="M71 41l-2 2h4Z" fill="#E7A9C0" />
        <path d="M70 44c-1 2-3 2-4 1M72 44c1 2 3 2 4 1" stroke="#443052" strokeWidth="1.2" strokeLinecap="round" fill="none" />
        <path d="M94 42c6-16 22-14 22-2 0 8-10 10-16 6" stroke="#FFF3E4" strokeWidth="11" strokeLinecap="round" fill="none" />
        <path d="M28 40c8-4 20-4 28 0" stroke="#EAD4BC" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        <ellipse cx="62" cy="41" rx="4" ry="2.2" fill="#F4CEDB" opacity="0.6" />
        <ellipse cx="84" cy="41" rx="4" ry="2.2" fill="#F4CEDB" opacity="0.6" />
      </g>

      {/* tea cup & steam */}
      <g transform="translate(382 382)">
        <ellipse cx="26" cy="28" rx="26" ry="6" fill="#D9C9F2" opacity="0.7" />
        <path d="M6 4h36v16c0 7-6 11-18 11S6 27 6 20Z" fill="#FFF9F3" stroke="#D9C9F2" strokeWidth="3" />
        <path d="M42 8c9 0 10 12 0 13" stroke="#FFF9F3" strokeWidth="4" fill="none" />
        <path d="M16 0c-3-5 3-7 0-12M26 0c-3-5 3-7 0-12" stroke="#FFF9F3" strokeWidth="2.5" strokeLinecap="round" fill="none" opacity="0.75" />
        <path d="M11 9h26" stroke="#F4CEDB" strokeWidth="3" strokeLinecap="round" />
      </g>

      {/* small scattered sparkles */}
      <g fill="#FFF9F3">
        <path d="M92 32l2 4.8 4.8 2-4.8 2-2 4.8-2-4.8-4.8-2 4.8-2z" opacity="0.9" />
        <path d="M530 38l1.6 4 4 1.6-4 1.6-1.6 4-1.6-4-4-1.6 4-1.6z" opacity="0.9" />
      </g>
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/*  Empty states                                                       */
/* ------------------------------------------------------------------ */

export function EmptyNestArt({ className }: { className?: string }) {
  const id = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 420 300" className={cn('h-auto w-full', className)} role="img" aria-label="A sealed lilac envelope with a heart, beside a sleeping cat and a cup of tea">
      <defs>
        <radialGradient id={`blob-${id}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#EEE7FA" />
          <stop offset="70%" stopColor="#F8F1FC" />
          <stop offset="100%" stopColor="#FFF9F3" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`env-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F1E8FC" />
          <stop offset="100%" stopColor="#D9C9F2" />
        </linearGradient>
        <linearGradient id={`flap-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#CDBBEA" />
          <stop offset="100%" stopColor="#B79EDD" />
        </linearGradient>
      </defs>

      <ellipse cx="210" cy="158" rx="190" ry="132" fill={`url(#blob-${id})`} />
      <ellipse cx="206" cy="256" rx="142" ry="17" fill="#D9C9F2" opacity="0.45" />

      {/* little florals */}
      <g opacity="0.9">
        <path d="M78 98c0-16 12-26 26-22-2 15-12 24-26 22Z" fill="#B9BCEB" />
        <path d="M80 96c-14 2-24-6-26-18 14-2 24 4 26 18Z" fill="#D9C9F2" />
        <path d="M322 84c8-14 22-16 32-8-8 12-20 16-32 8Z" fill="#F4CEDB" />
        <path d="M334 116c2-14 14-22 26-18-2 13-12 21-26 18Z" fill="#A58ACF" opacity="0.7" />
        <path d="M84 214c3-16 16-24 28-20-3 15-14 23-28 20Z" fill="#A8C3A0" />
        <path d="M88 214c-12 4-22-2-26-12 12-4 22 0 26 12Z" fill="#C6DDC9" />
      </g>

      {/* envelope */}
      <g transform="translate(146 118) rotate(-6 64 42)">
        <rect x="0" y="8" width="132" height="88" rx="14" fill={`url(#env-${id})`} />
        <path d="M4 24L66 68l62-44" fill="none" stroke="#B79EDD" strokeWidth="3" strokeLinejoin="round" />
        <path d="M8 14h116c5 0 8 4 8 9L66 64 4 23c0-5 2-9 4-9Z" fill={`url(#flap-${id})`} />
        <path d="M8 88l44-32M124 88L82 56" stroke="#C6B3E7" strokeWidth="3" strokeLinecap="round" opacity="0.8" />
        <circle cx="66" cy="66" r="17" fill="#F4CEDB" />
        <circle cx="66" cy="66" r="12.5" fill="#FBE3EA" />
        <path d="M66 73c-7-4.5-10-7.5-10-12 0-3 2.3-5 5-5 2 0 3.8 1 5 2.6 1.2-1.6 3-2.6 5-2.6 2.7 0 5 2 5 5 0 4.5-3 7.5-10 12Z" fill="#E7A9C0" />
      </g>

      {/* sleeping cat */}
      <g transform="translate(238 184)">
        <ellipse cx="72" cy="54" rx="64" ry="28" fill="#FFF3E4" stroke="#EADBCB" strokeWidth="2" />
        <circle cx="108" cy="40" r="27" fill="#FFF3E4" stroke="#EADBCB" strokeWidth="2" />
        <path d="M89 20l3-17 15 12Z" fill="#FFF3E4" stroke="#EADBCB" strokeWidth="2" strokeLinejoin="round" />
        <path d="M122 20l-3-17-14 12Z" fill="#FFF3E4" stroke="#EADBCB" strokeWidth="2" strokeLinejoin="round" />
        <path d="M92 21l2-8 7 6Z" fill="#F4CEDB" /><path d="M119 21l-2-8-7 6Z" fill="#F4CEDB" />
        <path d="M96 39c2.5-2.5 6-2.5 8.5 0M111 39c2.5-2.5 6-2.5 8.5 0" stroke="#443052" strokeWidth="2.2" strokeLinecap="round" fill="none" />
        <path d="M107 44l-2.4 2.4h4.8Z" fill="#E7A9C0" />
        <path d="M105 48c-1.5 2.2-4 2.2-5.5 1M109 48c1.5 2.2 4 2.2 5.5 1" stroke="#443052" strokeWidth="1.3" strokeLinecap="round" fill="none" />
        <path d="M134 46c8-18 24-15 24-3 0 9-10 12-18 7" stroke="#FFF3E4" strokeWidth="12" strokeLinecap="round" fill="none" />
        <path d="M40 46c12-6 28-6 40 0M30 60c10-5 24-5 34 0" stroke="#EAD4BC" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        <ellipse cx="95" cy="46" rx="5" ry="2.6" fill="#F4CEDB" opacity="0.6" />
        <ellipse cx="122" cy="46" rx="5" ry="2.6" fill="#F4CEDB" opacity="0.6" />
      </g>

      {/* tea cup */}
      <g transform="translate(78 190)">
        <ellipse cx="28" cy="32" rx="30" ry="7" fill="#D9C9F2" opacity="0.6" />
        <path d="M6 6h40v17c0 8-7 12-20 12S6 31 6 23Z" fill="#FFF9F3" stroke="#D9C9F2" strokeWidth="3" />
        <path d="M46 10c10 0 11 13 0 14" stroke="#D9C9F2" strokeWidth="4.5" fill="none" />
        <path d="M12 11h28" stroke="#F4CEDB" strokeWidth="3" strokeLinecap="round" />
        <path d="M17 0c-3-5 3-8 0-13M28 0c-3-5 3-8 0-13" stroke="#C8B1D8" strokeWidth="2.5" strokeLinecap="round" fill="none" opacity="0.8" />
      </g>

      {/* sparkles */}
      {[
        [118, 62, 5], [308, 54, 4], [350, 166, 5], [72, 146, 4], [278, 100, 3.4], [150, 246, 3.4],
      ].map(([x, y, s], i) => (
        <path key={i} d={`M${x} ${y - s}c.5 3.4 2.6 5.5 6 6-3.4.5-5.5 2.6-6 6-.5-3.4-2.6-5.5-6-6 3.4-.5 5.5-2.6 6-6Z`} fill={i % 2 ? '#F4CEDB' : '#FFE7B3'} stroke="#A58ACF" strokeOpacity="0.25" strokeWidth="0.8" />
      ))}
    </svg>
  );
}

export function TinyCat({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 44" className={cn('h-8 w-8', className)} aria-hidden="true">
      <path d="M8 24C8 12 16 6 24 6s16 6 16 18c0 9-7 15-16 15S8 33 8 24Z" fill="#FFF3E4" stroke="#443052" strokeOpacity="0.12" />
      <path d="M11 15L10 4l9 7M37 15l1-11-9 7" fill="#FFF3E4" stroke="#443052" strokeOpacity="0.12" strokeLinejoin="round" />
      <path d="M13 15l-.4-6 5 4M35 15l.4-6-5 4" fill="#F4CEDB" />
      <path d="M17 23c1.5-1.5 3.5-1.5 5 0M26 23c1.5-1.5 3.5-1.5 5 0" stroke="#443052" strokeWidth="1.8" strokeLinecap="round" fill="none" />
      <path d="M24 26l-1.6 1.6h3.2Z" fill="#E7A9C0" />
      <path d="M22.6 29.4c-.8 1.3-2.2 1.3-3 .6M25.4 29.4c.8 1.3 2.2 1.3 3 .6" stroke="#443052" strokeWidth="1.1" strokeLinecap="round" fill="none" />
      <path d="M7 27l-5-1M8 31l-5 2M41 27l5-1M40 31l5 2" stroke="#443052" strokeOpacity="0.3" strokeWidth="1.3" strokeLinecap="round" />
      <ellipse cx="15" cy="28" rx="3" ry="1.6" fill="#F4CEDB" opacity="0.7" />
      <ellipse cx="33" cy="28" rx="3" ry="1.6" fill="#F4CEDB" opacity="0.7" />
    </svg>
  );
}

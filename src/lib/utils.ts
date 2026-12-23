import {
  ALLOWED_PHOTO_TYPES,
  MAX_PHOTO_BYTES,
} from './supabase';
import type { AvatarKey } from './types';

export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(' ');
}

export const AVATAR_KEYS: AvatarKey[] = ['luna', 'maya', 'jun', 'elodie', 'sora', 'nina'];

export const AVATAR_LABELS: Record<AvatarKey, string> = {
  luna: 'Lilac',
  maya: 'Rose',
  jun: 'Midnight',
  elodie: 'Honey',
  sora: 'Teal',
  nina: 'Cocoa',
};

export function isAvatarKey(value: unknown): value is AvatarKey {
  return typeof value === 'string' && (AVATAR_KEYS as string[]).includes(value);
}

export function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

export function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' });
}

export function formatShortDate(iso: string) {
  const date = new Date(iso);
  const now = new Date();
  const sameYear = date.getFullYear() === now.getFullYear();
  return date.toLocaleDateString([], {
    month: 'short',
    day: 'numeric',
    ...(sameYear ? {} : { year: 'numeric' }),
  });
}

export function formatRelative(iso: string) {
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return '';
  const diff = Math.max(0, Math.floor((Date.now() - then) / 1000));
  if (diff < 45) return 'just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
  return formatShortDate(iso);
}

export function formatListTime(iso: string) {
  const date = new Date(iso);
  const now = new Date();
  if (date.toDateString() === now.toDateString()) return formatTime(iso);
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (date.toDateString() === yesterday.toDateString()) return 'Yesterday';
  return formatShortDate(iso);
}

export function formatDayLabel(iso: string) {
  const date = new Date(iso);
  const now = new Date();
  if (date.toDateString() === now.toDateString()) return 'Today';
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (date.toDateString() === yesterday.toDateString()) return 'Yesterday';
  return date.toLocaleDateString([], {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    ...(date.getFullYear() === now.getFullYear() ? {} : { year: 'numeric' }),
  });
}

export function formatLastSeen(iso: string | null | undefined) {
  if (!iso) return 'Offline';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Offline';
  const now = new Date();
  const time = formatTime(iso);
  if (date.toDateString() === now.toDateString()) return `Last seen today at ${time}`;
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (date.toDateString() === yesterday.toDateString()) return `Last seen yesterday at ${time}`;
  return `Last seen ${formatShortDate(iso)}`;
}

export function dayKey(iso: string) {
  const d = new Date(iso);
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
}

export function isSameDay(a: string, b: string) {
  return dayKey(a) === dayKey(b);
}

export function initials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .map((word) => word[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

export function truncate(text: string, max = 64) {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  return `${clean.slice(0, max - 1).trimEnd()}…`;
}

export function messagePreview(message: { content: string; image_url?: string | null } | null) {
  if (!message) return 'No messages yet — say hello';
  const text = message.content.trim();
  if (text) return text;
  if (message.image_url) return 'Shared a photo';
  return 'New message';
}

export function readFileAsDataURL(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error('We could not read that photo. Please try another one.'));
    reader.readAsDataURL(file);
  });
}

export function validatePhoto(file: File): string | null {
  if (!(ALLOWED_PHOTO_TYPES as readonly string[]).includes(file.type)) {
    return 'Please choose a JPG, PNG, WebP or GIF image.';
  }
  if (file.size > MAX_PHOTO_BYTES) {
    return 'That photo is a little too big. Please keep it under 5 MB.';
  }
  if (file.size === 0) {
    return 'That file looks empty. Please choose another photo.';
  }
  return null;
}

export function photoExtension(file: File) {
  const fromName = file.name.split('.').pop()?.toLowerCase() ?? '';
  if (['jpg', 'jpeg', 'png', 'webp', 'gif'].includes(fromName)) return fromName === 'jpeg' ? 'jpg' : fromName;
  switch (file.type) {
    case 'image/png':
      return 'png';
    case 'image/webp':
      return 'webp';
    case 'image/gif':
      return 'gif';
    default:
      return 'jpg';
  }
}

export function friendlyAuthError(message: string) {
  const lower = message.toLowerCase();
  if (lower.includes('invalid login credentials')) return 'That email and password don’t quite match. Give it another try.';
  if (lower.includes('email not confirmed')) return 'Please confirm your email first — we sent you a little letter with a link.';
  if (lower.includes('user already registered') || lower.includes('already been registered')) return 'An account with this email already exists. Try logging in instead.';
  if (lower.includes('password should be at least')) return 'Your password needs at least 8 characters.';
  if (lower.includes('rate limit') || lower.includes('too many')) return 'A few too many tries. Take a tiny pause, then try again.';
  if (lower.includes('unable to validate email') || lower.includes('invalid email')) return 'That email address doesn’t look quite right.';
  if (lower.includes('network') || lower.includes('fetch')) return 'We couldn’t reach the server. Check your connection and try again.';
  return message;
}

export function errorMessage(error: unknown, fallback = 'Something went wrong. Please try again.') {
  if (error instanceof Error && error.message) return error.message;
  if (typeof error === 'string' && error) return error;
  if (error && typeof error === 'object' && 'message' in error) {
    const msg = (error as { message?: unknown }).message;
    if (typeof msg === 'string' && msg) return msg;
  }
  return fallback;
}

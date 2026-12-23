import { useCallback, useEffect, useRef, useState } from 'react';

export type NotificationPermissionState = NotificationPermission | 'unsupported';

export function useNotifications() {
  const supported = typeof window !== 'undefined' && 'Notification' in window;
  const [permission, setPermission] = useState<NotificationPermissionState>(() =>
    supported ? Notification.permission : 'unsupported',
  );
  const permissionRef = useRef<NotificationPermissionState>(permission);

  useEffect(() => {
    permissionRef.current = permission;
  }, [permission]);

  const requestPermission = useCallback(async (): Promise<NotificationPermissionState> => {
    if (!supported) {
      setPermission('unsupported');
      return 'unsupported';
    }
    try {
      const result = await Notification.requestPermission();
      setPermission(result);
      permissionRef.current = result;
      return result;
    } catch {
      setPermission(Notification.permission);
      return Notification.permission;
    }
  }, [supported]);

  const notify = useCallback(
    (title: string, options?: NotificationOptions) => {
      if (!supported || permissionRef.current !== 'granted') return;
      try {
        const note = new Notification(title, {
          icon: '/favicon.svg',
          badge: '/favicon.svg',
          ...options,
        });
        note.onclick = () => {
          window.focus();
          note.close();
        };
      } catch {
        // Some browsers only allow notifications from a service worker; silently skip.
      }
    },
    [supported],
  );

  return { supported, permission, requestPermission, notify };
}

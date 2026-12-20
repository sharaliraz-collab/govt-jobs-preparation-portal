'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import Link from 'next/link';
import axios from 'axios';

interface PortalNotificationItem {
  id: string;
  type: 'job' | 'news' | 'daily' | 'tool';
  badge: string;
  title: string;
  body: string;
  url: string;
  createdAt: string;
}

const SEEN_OS_KEY = 'govtjobs_os_notified_ids_v1';
const READ_INBOX_KEY = 'govtjobs_inbox_read_ids_v1';
const ENABLED_KEY = 'govtjobs_browser_alerts_enabled_v1';

function loadIdSet(key: string): Set<string> {
  if (typeof window === 'undefined') return new Set();
  try {
    const raw = window.localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(parsed) ? parsed : []);
  } catch {
    return new Set();
  }
}

function saveIdSet(key: string, set: Set<string>) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(Array.from(set).slice(-80)));
  } catch {
    /* ignore */
  }
}

export default function BrowserNotificationManager() {
  const [supported, setSupported] = useState(false);
  const [permission, setPermission] = useState<NotificationPermission>('default');
  const [enabled, setEnabled] = useState(false);
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<PortalNotificationItem[]>([]);
  const [readIds, setReadIds] = useState<Set<string>>(() => new Set());
  const [statusMsg, setStatusMsg] = useState('');

  const panelRef = useRef<HTMLDivElement | null>(null);
  const swRegRef = useRef<ServiceWorkerRegistration | null>(null);

  const showNativeNotification = useCallback(
    async (title: string, body: string, url: string, tag?: string) => {
      if (typeof window === 'undefined' || !('Notification' in window)) return;
      if (Notification.permission !== 'granted') return;

      const options: NotificationOptions = {
        body,
        icon: '/android-chrome-192x192.png',
        badge: '/favicon-48x48.png',
        tag: tag || `govtjobs-${Date.now()}`,
        data: { url },
      };

      try {
        const reg =
          swRegRef.current ||
          ('serviceWorker' in navigator ? await navigator.serviceWorker.ready : null);
        if (reg && 'showNotification' in reg) {
          await reg.showNotification(title, options);
          return;
        }
      } catch {
        /* fallback */
      }

      try {
        const n = new Notification(title, options);
        n.onclick = () => {
          window.focus();
          if (url) window.location.href = url;
          n.close();
        };
      } catch {
        /* blocked */
      }
    },
    []
  );

  const fetchAndDispatchLatest = useCallback(
    async (shouldNotifyOs: boolean) => {
      try {
        const res = await axios.get('/api/notifications/latest', { timeout: 8000 });
        const list: PortalNotificationItem[] = Array.isArray(res.data?.notifications)
          ? res.data.notifications
          : [];
        setItems(list);

        if (shouldNotifyOs && typeof window !== 'undefined' && Notification.permission === 'granted') {
          const seen = loadIdSet(SEEN_OS_KEY);
          const unseen = list.filter((item) => !seen.has(item.id));
          if (unseen.length > 0) {
            const top = unseen[0];
            await showNativeNotification(
              `GovtJobs.pk · ${top.badge}`,
              `${top.title} — ${top.body}`,
              top.url,
              top.id
            );
            for (const item of list) seen.add(item.id);
            saveIdSet(SEEN_OS_KEY, seen);
          }
        }
      } catch {
        /* non-blocking */
      }
    },
    [showNativeNotification]
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const isSupported = 'Notification' in window;
    setSupported(isSupported);
    setReadIds(loadIdSet(READ_INBOX_KEY));

    const perm = isSupported ? Notification.permission : 'denied';
    setPermission(perm);

    const userEnabled =
      perm === 'granted' && window.localStorage.getItem(ENABLED_KEY) !== '0';
    setEnabled(userEnabled);

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker
        .register('/sw.js')
        .then((reg) => {
          swRegRef.current = reg;
        })
        .catch(() => {});
    }

    fetchAndDispatchLatest(userEnabled);

    const intervalId = window.setInterval(() => {
      const stillEnabled =
        'Notification' in window &&
        Notification.permission === 'granted' &&
        window.localStorage.getItem(ENABLED_KEY) !== '0';
      fetchAndDispatchLatest(stillEnabled);
    }, 15 * 60 * 1000);

    return () => window.clearInterval(intervalId);
  }, [fetchAndDispatchLatest]);

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, [open]);

  const handleEnableBrowserAlerts = async () => {
    if (!supported) {
      setStatusMsg('Desktop notifications are not supported by this browser.');
      return;
    }
    try {
      const result = await Notification.requestPermission();
      setPermission(result);
      if (result === 'granted') {
        window.localStorage.setItem(ENABLED_KEY, '1');
        setEnabled(true);
        setStatusMsg('Browser notifications enabled.');

        const seen = loadIdSet(SEEN_OS_KEY);
        for (const it of items) seen.add(it.id);
        saveIdSet(SEEN_OS_KEY, seen);

        await showNativeNotification(
          'GovtJobs.pk Alerts Enabled',
          'You will receive new government job postings and official exam notices here.',
          '/jobs',
          'govtjobs-welcome-alert'
        );
      } else if (result === 'denied') {
        setEnabled(false);
        setStatusMsg('Notifications are blocked in your browser address bar settings.');
      }
    } catch {
      setStatusMsg('Could not request notification permission.');
    }
  };

  const handleSendTestAlert = async () => {
    const sample = items[0];
    await showNativeNotification(
      sample ? `GovtJobs.pk · ${sample.badge}` : 'GovtJobs.pk Alert',
      sample
        ? sample.title
        : 'Browser alerts are active for new government jobs and announcements.',
      sample?.url || '/jobs',
      `govtjobs-test-${Date.now()}`
    );
    setStatusMsg('Test notification sent.');
  };

  const markAllRead = () => {
    const next = new Set(readIds);
    for (const it of items) next.add(it.id);
    setReadIds(next);
    saveIdSet(READ_INBOX_KEY, next);
  };

  const markOneRead = (id: string) => {
    const next = new Set(readIds);
    next.add(id);
    setReadIds(next);
    saveIdSet(READ_INBOX_KEY, next);
    setOpen(false);
  };

  const unreadCount = items.filter((it) => !readIds.has(it.id)).length;

  return (
    <div ref={panelRef} className="relative flex items-center shrink-0">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label="Updates and notifications"
        className="inline-flex items-center gap-1.5 text-[13px] font-medium text-slate-600 hover:text-slate-950 transition-colors whitespace-nowrap"
      >
        <span>Alerts</span>
        {unreadCount > 0 && (
          <span
            className="w-1.5 h-1.5 rounded-full bg-emerald-700 shrink-0"
            aria-label={`${unreadCount} unread updates`}
          />
        )}
      </button>

      {open && (
        <div className="fixed sm:absolute right-3 sm:right-0 top-14 sm:top-full sm:mt-3 w-[calc(100vw-1.5rem)] sm:w-[360px] max-w-[380px] bg-white text-slate-900 rounded-lg border border-slate-200 shadow-lg z-[120] overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between gap-2">
            <div>
              <p className="text-[13px] font-semibold text-slate-900">Recent Updates</p>
              <p className="text-[11.5px] text-slate-500">
                {enabled
                  ? 'Browser alerts active for new notices.'
                  : 'Enable browser alerts for new jobs and notices.'}
              </p>
            </div>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllRead}
                className="shrink-0 text-[11.5px] font-medium text-slate-600 hover:text-slate-950 underline underline-offset-2"
              >
                Mark read
              </button>
            )}
          </div>

          <div className="px-4 py-2.5 border-b border-slate-100 bg-slate-50/70 flex items-center justify-between gap-2">
            {permission === 'granted' ? (
              <>
                <span className="text-[11.5px] font-medium text-emerald-800">
                  Browser alerts active
                </span>
                <button
                  type="button"
                  onClick={handleSendTestAlert}
                  className="text-[11.5px] font-medium text-slate-700 hover:text-slate-950 underline underline-offset-2"
                >
                  Send test
                </button>
              </>
            ) : (
              <>
                <span className="text-[11.5px] text-slate-500">
                  {permission === 'denied' ? 'Blocked in browser settings' : 'Desktop & mobile browser alerts'}
                </span>
                {supported && (
                  <button
                    type="button"
                    onClick={handleEnableBrowserAlerts}
                    className="px-2.5 py-1 rounded-md bg-slate-900 hover:bg-slate-800 text-white text-[11.5px] font-medium transition-colors"
                  >
                    Allow alerts
                  </button>
                )}
              </>
            )}
          </div>

          {statusMsg && (
            <div className="px-4 py-2 bg-slate-900 text-white text-[11.5px]">{statusMsg}</div>
          )}

          <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
            {items.length === 0 ? (
              <p className="px-4 py-6 text-center text-xs text-slate-500">
                No recent updates right now.
              </p>
            ) : (
              items.map((item) => {
                const unread = !readIds.has(item.id);
                return (
                  <Link
                    key={item.id}
                    href={item.url}
                    onClick={() => markOneRead(item.id)}
                    className="block px-4 py-3 hover:bg-slate-50 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10.5px] font-medium uppercase tracking-wider text-slate-400">
                        {item.badge}
                      </span>
                      {unread && (
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-700 shrink-0" />
                      )}
                    </div>
                    <p className="mt-1 text-[13px] font-medium text-slate-900 line-clamp-1">
                      {item.title}
                    </p>
                    <p className="text-[12px] text-slate-500 line-clamp-2 mt-0.5 leading-snug">
                      {item.body}
                    </p>
                  </Link>
                );
              })
            )}
          </div>

          <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-[12px]">
            <Link
              href="/news"
              onClick={() => setOpen(false)}
              className="font-medium text-slate-700 hover:text-slate-950"
            >
              All announcements →
            </Link>
            <Link
              href="/jobs"
              onClick={() => setOpen(false)}
              className="font-medium text-slate-700 hover:text-slate-950"
            >
              All jobs →
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

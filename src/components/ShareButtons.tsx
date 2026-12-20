'use client';

import React, { useState, useEffect, useRef } from 'react';
import { SITE_URL } from '@/lib/seo';

export interface ShareButtonsProps {
  url?: string;
  title: string;
  description?: string;
  className?: string;
  compact?: boolean;
}

function resolveFullUrl(url?: string): string {
  if (typeof window !== 'undefined') {
    if (!url) return window.location.href;
    if (url.startsWith('http://') || url.startsWith('https://')) return url;
    const origin = window.location.origin || SITE_URL;
    return `${origin}${url.startsWith('/') ? url : `/${url}`}`;
  }
  if (!url) return SITE_URL;
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  return `${SITE_URL}${url.startsWith('/') ? url : `/${url}`}`;
}

export default function ShareButtons({
  url,
  title,
  description = '',
  className = '',
  compact = false,
}: ShareButtonsProps) {
  const [copied, setCopied] = useState(false);
  const [fullUrl, setFullUrl] = useState(() => resolveFullUrl(url));

  useEffect(() => {
    setFullUrl(resolveFullUrl(url));
  }, [url]);

  const encodedUrl = encodeURIComponent(fullUrl);
  const encodedTitle = encodeURIComponent(title);
  const encodedText = encodeURIComponent(
    `${title}${description ? `\n\n${description}` : ''}\n\n`
  );

  const shareLinks = [
    {
      label: 'WhatsApp',
      href: `https://wa.me/?text=${encodedText}${encodedUrl}`,
    },
    {
      label: 'Facebook',
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
    },
    {
      label: 'X',
      href: `https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`,
    },
  ];

  const handleCopy = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(fullUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* ignore */
    }
  };

  const handleNativeShare = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({ title, text: description || title, url: fullUrl });
      } catch {
        /* cancelled */
      }
    }
  };

  return (
    <div className={`flex flex-wrap items-center gap-3 text-[12.5px] ${className}`}>
      {!compact && <span className="text-slate-400">Share:</span>}

      {shareLinks.map(({ label, href }) => (
        <a
          key={label}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          className="text-slate-600 hover:text-slate-950 transition-colors"
        >
          {label}
        </a>
      ))}

      <button
        type="button"
        onClick={handleCopy}
        className="text-slate-600 hover:text-slate-950 font-medium transition-colors"
      >
        {copied ? 'Link copied' : 'Copy link'}
      </button>

      {typeof navigator !== 'undefined' && 'share' in navigator && (
        <button
          type="button"
          onClick={handleNativeShare}
          className="text-slate-600 hover:text-slate-950 transition-colors"
        >
          More
        </button>
      )}
    </div>
  );
}

/* ─── Quiet Quick-Share Popover ─── */

export interface QuickShareButtonProps {
  path: string;
  title: string;
  description?: string;
  badge?: string;
}

export function QuickShareButton({
  path,
  title,
  description = 'Official portal for Pakistan government jobs, forms and MCQ prep.',
}: QuickShareButtonProps) {
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onClickOutside = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, [open]);

  const fullUrl = resolveFullUrl(path);

  return (
    <div ref={wrapperRef} className="relative inline-block" onClick={(e) => e.stopPropagation()}>
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setOpen((v) => !v);
        }}
        aria-label={`Share ${title}`}
        className="text-[12px] font-medium text-slate-500 hover:text-slate-950 transition-colors"
      >
        Share
      </button>

      {open && (
        <div
          className="absolute right-0 bottom-full mb-2 w-64 bg-white rounded-md border border-slate-200 shadow-lg p-3 z-50 text-left space-y-2.5"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
          }}
        >
          <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-2">
            <p className="text-xs font-medium text-slate-900 line-clamp-2">{title}</p>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="text-xs text-slate-400 hover:text-slate-700 shrink-0"
              aria-label="Close"
            >
              ×
            </button>
          </div>
          <ShareButtons url={fullUrl} title={title} description={description} compact />
        </div>
      )}
    </div>
  );
}

/* ─── Minimal Inline Section Share Strip ─── */

export interface SectionShareBarProps {
  path: string;
  title: string;
  description: string;
  badge?: string;
}

export function SectionShareBar({
  path,
  title,
  description,
}: SectionShareBarProps) {
  const [fullUrl, setFullUrl] = useState(() => resolveFullUrl(path));

  useEffect(() => {
    setFullUrl(resolveFullUrl(path));
  }, [path]);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 py-2.5 border-y border-slate-200 text-[12.5px] no-print">
      <span className="text-slate-500 truncate max-w-xl">{title}</span>
      <ShareButtons url={fullUrl} title={title} description={description} />
    </div>
  );
}

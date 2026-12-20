'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const items = [
  { href: '/', label: 'Home' },
  { href: '/quizzes', label: 'Subjects' },
  { href: '/forms', label: 'Forms' },
  { href: '/mock-tests', label: 'Mocks' },
  { href: '/jobs', label: 'Jobs' },
];

export default function MobileBottomNav() {
  const pathname = usePathname();

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    if (href === '/forms') return Boolean(pathname?.startsWith('/forms') || pathname?.startsWith('/employees-corner'));
    return Boolean(pathname?.startsWith(href));
  };

  return (
    <nav
      aria-label="Mobile quick navigation"
      className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-slate-200 no-print"
    >
      <div className="grid grid-cols-5 h-12 max-w-md mx-auto">
        {items.map((item) => {
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center justify-center text-[12px] border-t-2 -mt-px transition-colors ${
                active
                  ? 'border-emerald-800 text-slate-950 font-semibold'
                  : 'border-transparent text-slate-500 hover:text-slate-950 font-medium'
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

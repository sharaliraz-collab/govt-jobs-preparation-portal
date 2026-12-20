'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export interface SubjectNavItem {
  name: string;
  href: string;
  count: string;
  matchPrefix?: string;
}

export interface SubjectNavGroup {
  category: string;
  items: SubjectNavItem[];
}

export const SUBJECT_NAV_GROUPS: SubjectNavGroup[] = [
  {
    category: 'Practice Modes',
    items: [
      { name: 'All Subjects', href: '/quizzes', count: '15,677' },
      { name: '100-MCQ Screening', href: '/quizzes/screening-test', count: '100' },
      { name: 'Daily & Random', href: '/quizzes/random-test', count: 'Mix' },
    ],
  },
  {
    category: 'Humanities & GK',
    items: [
      { name: 'Pakistan Studies', href: '/quizzes/pak-studies', count: '3,305' },
      { name: 'Islamic Studies', href: '/quizzes/islamic-studies', count: '1,711' },
      { name: 'World GK', href: '/quizzes/world-info', count: '420' },
      { name: 'English Grammar', href: '/quizzes/english-grammar', count: '400' },
    ],
  },
  {
    category: 'Science & STEM',
    items: [
      { name: 'General Science', href: '/quizzes/subject/general-science', count: '2,130' },
      { name: 'Biology', href: '/quizzes/biology', count: '1,547' },
      { name: 'Chemistry', href: '/quizzes/subject/chemistry', count: '1,518' },
      { name: 'Physics', href: '/quizzes/physics', count: '941' },
      { name: 'Computer Science', href: '/quizzes/subject/computer-science', count: 'Core' },
      { name: 'Mathematics', href: '/quizzes/subject/mathematics', count: 'Core' },
    ],
  },
  {
    category: 'Reasoning',
    items: [
      {
        name: 'Quantitative Aptitude',
        href: '/quizzes/aptitude',
        matchPrefix: '/quizzes/aptitude',
        count: '3,702',
      },
    ],
  },
];

export default function SubjectSidebar() {
  const pathname = usePathname() || '';
  const [mobileOpen, setMobileOpen] = useState(false);

  const isItemActive = (item: SubjectNavItem) => {
    if (item.href === '/quizzes') return pathname === '/quizzes';
    if (item.matchPrefix) {
      return pathname === item.href || pathname.startsWith(`${item.matchPrefix}/`);
    }
    return pathname === item.href;
  };

  const activeItem =
    SUBJECT_NAV_GROUPS.flatMap((g) => g.items).find((item) => isItemActive(item)) ||
    SUBJECT_NAV_GROUPS[0].items[0];

  return (
    <>
      {/* Mobile Compact Subject Switcher */}
      <div className="lg:hidden mb-6 border-b border-slate-200 pb-4">
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="w-full flex items-center justify-between text-left"
        >
          <div className="min-w-0">
            <span className="block text-[11px] font-medium uppercase tracking-[0.12em] text-slate-400">
              Subject
            </span>
            <span className="block text-sm font-semibold text-slate-900 truncate mt-0.5">
              {activeItem.name}
            </span>
          </div>
          <span className="text-xs font-medium text-slate-600 border border-slate-300 px-3 py-1 rounded-md">
            {mobileOpen ? 'Close' : 'Switch'}
          </span>
        </button>

        {mobileOpen && (
          <div className="mt-4 pt-4 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-5">
            {SUBJECT_NAV_GROUPS.map((group) => (
              <div key={group.category}>
                <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-slate-400 mb-2">
                  {group.category}
                </p>
                <ul className="space-y-1.5">
                  {group.items.map((item) => {
                    const active = isItemActive(item);
                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          onClick={() => setMobileOpen(false)}
                          className={`flex items-baseline justify-between py-1 text-[13px] transition-colors ${
                            active
                              ? 'text-emerald-800 font-semibold'
                              : 'text-slate-600 hover:text-slate-950'
                          }`}
                        >
                          <span className="truncate">{item.name}</span>
                          <span className="text-[11.5px] text-slate-400 tabular-nums ml-2">
                            {item.count}
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Desktop Quiet Editorial Rail */}
      <aside className="hidden lg:block lg:sticky lg:top-[88px] lg:self-start w-56 shrink-0 border-r border-slate-200 pr-6">
        <div className="max-h-[calc(100vh-112px)] overflow-y-auto no-scrollbar">
          <nav className="space-y-6" aria-label="Subject navigation">
            {SUBJECT_NAV_GROUPS.map((group) => (
              <div key={group.category}>
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400 mb-2">
                  {group.category}
                </p>
                <ul className="space-y-0.5 border-l border-slate-200">
                  {group.items.map((item) => {
                    const active = isItemActive(item);
                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          className={`flex items-baseline justify-between gap-2 pl-3 py-1.5 -ml-px border-l-2 text-[13px] transition-colors ${
                            active
                              ? 'border-emerald-800 text-slate-950 font-semibold'
                              : 'border-transparent text-slate-600 hover:text-slate-950 hover:border-slate-300'
                          }`}
                        >
                          <span className="truncate">{item.name}</span>
                          <span className="text-[11px] text-slate-400 tabular-nums shrink-0">
                            {item.count}
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </nav>
        </div>
      </aside>
    </>
  );
}

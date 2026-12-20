'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  APTITUDE_GROUPS,
  APTITUDE_PER_PAGE,
  APTITUDE_TOPICS,
  APTITUDE_TOTAL_QUESTIONS,
  AptitudeGroupId,
} from '@/data/aptitudeTopics';
import { SectionShareBar } from '@/components/ShareButtons';

export default function AptitudeHub() {
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState<AptitudeGroupId | 'all'>('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return APTITUDE_TOPICS.filter(
      (t) => (group === 'all' || t.group === group) && (!q || t.title.toLowerCase().includes(q))
    );
  }, [query, group]);

  return (
    <div className="space-y-9">
      {/* Header */}
      <div className="border-b border-slate-200 pb-6">
        <p className="text-[11.5px] font-semibold uppercase tracking-[0.14em] text-emerald-800">
          Quantitative Reasoning · FPSC · PPSC · SPSC · NTS · CSS
        </p>
        <h1 className="mt-2 text-2xl sm:text-3xl font-semibold tracking-tight text-slate-950">
          Aptitude Test MCQs
        </h1>
        <p className="mt-2 max-w-2xl text-[14.5px] text-slate-600 leading-relaxed">
          {APTITUDE_TOTAL_QUESTIONS.toLocaleString()} worked questions across{' '}
          {APTITUDE_TOPICS.length} chapters — {APTITUDE_PER_PAGE} per page with step-by-step
          solutions revealed on click.
        </p>
      </div>

      {/* Category tabs + search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div className="flex items-center gap-6 overflow-x-auto no-scrollbar text-[13.5px] font-medium">
          <button
            type="button"
            onClick={() => setGroup('all')}
            className={`whitespace-nowrap pb-1 transition-colors ${
              group === 'all'
                ? 'text-slate-950 font-semibold border-b-2 border-slate-950'
                : 'text-slate-500 hover:text-slate-950'
            }`}
          >
            All ({APTITUDE_TOPICS.length})
          </button>
          {APTITUDE_GROUPS.map((g) => {
            const active = group === g.id;
            const n = APTITUDE_TOPICS.filter((t) => t.group === g.id).length;
            return (
              <button
                key={g.id}
                type="button"
                onClick={() => setGroup(g.id)}
                title={g.blurb}
                className={`whitespace-nowrap pb-1 transition-colors ${
                  active
                    ? 'text-slate-950 font-semibold border-b-2 border-slate-950'
                    : 'text-slate-500 hover:text-slate-950'
                }`}
              >
                {g.label} ({n})
              </button>
            );
          })}
        </div>

        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search chapter, e.g. Trains, Algebra..."
          aria-label="Search aptitude topics"
          className="w-full md:w-64 h-9 px-3.5 rounded-md border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-slate-950"
        />
      </div>

      {/* Clean 2-Column Chapter Directory */}
      {filtered.length === 0 ? (
        <div className="py-12 text-center border-b border-slate-200 space-y-2">
          <p className="text-sm text-slate-600">No chapters match “{query}”.</p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setGroup('all');
            }}
            className="text-sm font-medium text-emerald-800 hover:underline underline-offset-4"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-10 border-t border-slate-200">
          {filtered.map((t) => {
            const pages = Math.ceil(t.count / APTITUDE_PER_PAGE);
            return (
              <li key={t.slug} className="border-b border-slate-200">
                <Link
                  href={`/quizzes/aptitude/${t.slug}`}
                  className="group py-4 flex items-baseline justify-between gap-4 hover:bg-slate-50/70 -mx-2 px-2 rounded transition-colors"
                >
                  <div className="min-w-0">
                    <span className="mr-3 text-[12px] text-slate-400 tabular-nums">
                      {String(t.id).padStart(2, '0')}
                    </span>
                    <span className="text-[15px] font-medium text-slate-950 group-hover:text-emerald-800 transition-colors">
                      {t.title}
                    </span>
                  </div>
                  <span className="text-[12.5px] text-slate-500 tabular-nums shrink-0">
                    {t.count} MCQs · {pages} {pages === 1 ? 'page' : 'pages'}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}

      <SectionShareBar
        path="/quizzes/aptitude"
        title={`Aptitude Test MCQs — ${APTITUDE_TOTAL_QUESTIONS.toLocaleString()} Solved Questions Across 43 Chapters`}
        description="Quantitative reasoning practice with 10 questions per page and step-by-step solutions."
      />
    </div>
  );
}

'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import axios from 'axios';
import { APTITUDE_TOPICS } from '@/data/aptitudeTopics';
import { IJob, INews } from '@/lib/types';

/* ─── Content Data ─── */

interface SubjectBank {
  id: string;
  name: string;
  count: string;
  href: string;
  desc: string;
}

const OFFICIAL_FORMS = [
  {
    meta: 'NADRA / UC · Bilingual · Direct A4 PDF',
    title: 'Birth Registration Application Form',
    desc: 'Fill the computerized NADRA / Union Council birth registration form (پیدائش رجسٹریشن فارم) with 15-box CNIC cells and download A4 PDF.',
    href: '/forms/birth-registration',
    cta: 'Open Birth Form →',
    blinking: true,
  },
  {
    meta: 'Form 3 (Pen.) · 16 A4 Pages · Direct PDF',
    title: 'Government Pension Papers Studio',
    desc: 'Fill employee particulars once to generate all 16 official sheets, qualifying service, commutation, DDO certificates, and A.T.C.5 LPC.',
    href: '/forms/pension-papers',
    cta: 'Open Pension Studio →',
    blinking: false,
  },
  {
    meta: 'FORM: PAY02 · A4 Landscape · Direct PDF',
    title: 'FO-2 Payroll Amendment Form',
    desc: 'Official PIFRA / SAP single employee payroll amendment with boxed DDO cost center, personnel number, wage types, and right-aligned amounts.',
    href: '/forms/fo2',
    cta: 'Open FO-2 Studio →',
    blinking: false,
  },
  {
    meta: 'FO-1 · FO-2 · FO-3 · Challans · Sindh Solar',
    title: "Employees' Corner & Official Forms",
    desc: 'Downloadable field office circulars, pay scale notices, application challans, and the Sindh Solar Energy registration portal.',
    href: '/employees-corner',
    cta: 'Browse all forms →',
    blinking: false,
  },
];

const SUBJECT_BANKS: SubjectBank[] = [
  {
    id: 'aptitude',
    name: 'Quantitative Aptitude',
    count: '3,702 MCQs',
    href: '/quizzes/aptitude',
    desc: '43 chapters with worked step-by-step solutions covering arithmetic, algebra, and reasoning.',
  },
  {
    id: 'pak-studies',
    name: 'Pakistan Studies',
    count: '3,305 MCQs',
    href: '/quizzes/pak-studies',
    desc: 'Pakistan Movement, 1973 Constitution, geography, defense, economy, and Sindhi bilingual MCQs.',
  },
  {
    id: 'general-science',
    name: 'General Science & Ability',
    count: '2,130 MCQs',
    href: '/quizzes/subject/general-science',
    desc: 'Everyday science, human biology, space, and environment for FPSC, PPSC, and CSS screening.',
  },
  {
    id: 'islamic-studies',
    name: 'Islamic Studies',
    count: '1,711 MCQs',
    href: '/quizzes/islamic-studies',
    desc: 'Holy Quran, Hadith, Seerah, Khulafa-e-Rashideen, Islamic history, and jurisprudence.',
  },
  {
    id: 'biology',
    name: 'Biology',
    count: '1,547 MCQs',
    href: '/quizzes/biology',
    desc: 'Board and MDCAT aligned chapters from cell biology and enzymes to genetics and physiology.',
  },
  {
    id: 'chemistry',
    name: 'Chemistry',
    count: '1,518 MCQs',
    href: '/quizzes/subject/chemistry',
    desc: 'Physical, organic, and inorganic chemistry organized for board and medical entry tests.',
  },
  {
    id: 'physics',
    name: 'Physics',
    count: '941 MCQs',
    href: '/quizzes/physics',
    desc: 'Kinematics, dynamics, electricity, magnetism, optics, and modern physics across 19 topics.',
  },
  {
    id: 'world-info',
    name: 'World General Knowledge',
    count: '420 MCQs',
    href: '/quizzes/world-info',
    desc: 'World capitals, national currencies, and current leaders organized by continent.',
  },
  {
    id: 'english',
    name: 'English Grammar & Composition',
    count: '400 MCQs',
    href: '/quizzes/english-grammar',
    desc: 'Parts of speech, synonyms, antonyms, sentence correction, and reading comprehension.',
  },
];

const MOCK_EXAMS = [
  {
    title: '100-MCQ One-Paper Screening Pattern',
    board: 'FPSC · PPSC · SPSC',
    meta: '100 MCQs · 90 min',
    href: '/quizzes/screening-test',
  },
  {
    title: 'MDCAT Full-Length Medical Entry Exam',
    board: 'SIBA / PMDC Pattern',
    meta: '200 MCQs · 180 min',
    href: '/mock-papers/mdcat',
  },
  {
    title: 'Sindh Police Constable (BPS-07)',
    board: 'STS SIBA Pattern',
    meta: '100 MCQs · 80 min',
    href: '/mock-papers/police-constable',
  },
  {
    title: 'Ministry of Defence (MOD) Written Paper',
    board: 'Federal Screening',
    meta: '100 MCQs · 90 min',
    href: '/mock-papers/ministry-of-defence',
  },
  {
    title: 'SALU Khairpur University Entry Test',
    board: 'Admission Paper',
    meta: '50 MCQs · 60 min',
    href: '/mock-papers/salu-entry-test',
  },
];

function stripHtml(input: string): string {
  return String(input || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

export default function Home() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const [jobs, setJobs] = useState<IJob[]>([]);
  const [news, setNews] = useState<INews[]>([]);
  const [search, setSearch] = useState('');
  const [searchMode, setSearchMode] = useState<'mcqs' | 'jobs'>('mcqs');
  const [loading, setLoading] = useState(true);

  const isUr = i18n.language === 'ur';
  const dateLocale = isUr ? 'ur-PK' : 'en-GB';

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [jobsRes, newsRes] = await Promise.all([
          axios.get('/api/jobs?limit=5'),
          axios.get('/api/news?limit=4'),
        ]);
        setJobs(Array.isArray(jobsRes.data) ? jobsRes.data : []);
        setNews(Array.isArray(newsRes.data) ? newsRes.data : []);
      } catch (err) {
        console.error('Error fetching home data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const mcqSuggestions = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q || searchMode !== 'mcqs') return [];

    const subjectMatches = SUBJECT_BANKS.filter(
      (s) => s.name.toLowerCase().includes(q) || s.desc.toLowerCase().includes(q)
    ).map((s) => ({ label: s.name, meta: s.count, href: s.href }));

    const topicMatches = APTITUDE_TOPICS.filter((tp) => tp.title.toLowerCase().includes(q))
      .slice(0, 6)
      .map((tp) => ({
        label: `Aptitude — ${tp.title}`,
        meta: `${tp.count} MCQs`,
        href: `/quizzes/aptitude/${tp.slug}`,
      }));

    return [...subjectMatches, ...topicMatches].slice(0, 7);
  }, [search, searchMode]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = search.trim();
    if (!trimmed) {
      router.push(searchMode === 'mcqs' ? '/quizzes' : '/jobs');
      return;
    }
    if (searchMode === 'mcqs') {
      router.push(mcqSuggestions.length > 0 ? mcqSuggestions[0].href : '/quizzes');
    } else {
      router.push(`/jobs?search=${encodeURIComponent(trimmed)}`);
    }
  };

  const formatDate = (value?: string) =>
    value
      ? new Date(value).toLocaleDateString(dateLocale, {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        })
      : '';

  return (
    <div className="bg-white text-slate-900">
      {/* ─── 1. Hero ─── */}
      <section className="border-b border-slate-200" aria-label="Introduction">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 pt-12 pb-12 sm:pt-16 sm:pb-16">
          <p className="text-[11.5px] font-semibold uppercase tracking-[0.14em] text-emerald-800">
            Pakistan Government Portal · FPSC · PPSC · SPSC · NTS · STS
          </p>

          <h1 className="mt-3.5 max-w-3xl text-3xl sm:text-[2.55rem] leading-[1.16] font-semibold tracking-tight text-slate-950">
            Government jobs, official digital forms, and 15,600+ solved MCQs in one place.
          </h1>

          <p className="mt-4 max-w-2xl text-[15.5px] leading-relaxed text-slate-600">
            Practice subject-wise question banks and timed mock exams, check verified public-sector
            vacancies, or fill and download official Pension Papers and FO-2 payroll PDFs directly.
          </p>

          {/* Search */}
          <div className="mt-8 max-w-xl relative">
            <div className="flex items-center gap-6 text-[13px] font-medium border-b border-slate-200" role="tablist">
              {[
                { id: 'mcqs' as const, label: 'Subjects & Topics' },
                { id: 'jobs' as const, label: 'Government Jobs' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={searchMode === tab.id}
                  onClick={() => setSearchMode(tab.id)}
                  className={`pb-2.5 -mb-px border-b-2 transition-colors ${
                    searchMode === tab.id
                      ? 'border-slate-950 text-slate-950'
                      : 'border-transparent text-slate-500 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <form onSubmit={handleSearchSubmit} className="mt-4 flex items-center gap-2.5" id="hero-search-form">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={
                  searchMode === 'mcqs'
                    ? 'Search a subject or chapter, e.g. Percentage, Biology, Constitution'
                    : t('home.searchJobs')
                }
                className="flex-1 min-w-0 h-11 rounded-md border border-slate-300 bg-white px-4 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-slate-950 transition-colors"
                id="hero-search-input"
                aria-label="Search"
              />
              <button
                type="submit"
                className="h-11 px-5 rounded-md bg-slate-950 hover:bg-slate-800 text-white text-sm font-medium transition-colors shrink-0"
                id="hero-search-btn"
              >
                {searchMode === 'mcqs' ? 'Search' : t('common.search')}
              </button>
            </form>

            {mcqSuggestions.length > 0 && (
              <div className="absolute left-0 right-0 top-full mt-2 bg-white rounded-md border border-slate-200 shadow-lg py-1 z-30">
                {mcqSuggestions.map((item) => (
                  <Link
                    key={item.href + item.label}
                    href={item.href}
                    className="flex items-baseline justify-between gap-4 px-4 py-2.5 text-sm text-slate-800 hover:bg-slate-50"
                  >
                    <span className="truncate">{item.label}</span>
                    <span className="text-xs text-slate-400 tabular-nums shrink-0">{item.meta}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Quiet Key Figures Strip */}
          <dl className="mt-10 pt-7 border-t border-slate-200 grid grid-cols-2 sm:grid-cols-4 gap-6">
            {[
              { value: '15,600+', label: 'Solved MCQs' },
              { value: '43', label: 'Aptitude Chapters' },
              { value: '16 A4', label: 'Official Pension Forms' },
              { value: 'Daily', label: 'Federal & Provincial Jobs' },
            ].map((stat) => (
              <div key={stat.label}>
                <dd className="text-xl sm:text-2xl font-semibold tracking-tight text-slate-950 tabular-nums">
                  {stat.value}
                </dd>
                <dt className="mt-1 text-[13px] text-slate-500">{stat.label}</dt>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* ─── 2. Official Government Digital Forms ─── */}
      <section className="border-b border-slate-200" aria-label="Official Government Digital Forms">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-14 sm:py-16">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div className="max-w-2xl">
              <p className="text-[11.5px] font-semibold uppercase tracking-[0.14em] text-emerald-800">
                Digital Document Studios
              </p>
              <h2 className="mt-2 text-2xl sm:text-[1.75rem] font-semibold tracking-tight text-slate-950">
                Official Government Forms
              </h2>
              <p className="mt-2 text-[14.5px] text-slate-600 leading-relaxed">
                Fill once on screen and download clean, print-ready A4 PDFs directly from the server.
              </p>
            </div>
            <Link
              href="/forms"
              className="shrink-0 text-sm font-medium text-slate-900 underline underline-offset-4 decoration-slate-300 hover:decoration-slate-950 transition-colors"
            >
              All forms &amp; challans →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-t border-l border-slate-200">
            {OFFICIAL_FORMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="group border-r border-b border-slate-200 p-6 flex flex-col hover:bg-slate-50/70 transition-colors"
              >
                <div className="flex items-center gap-2 flex-wrap">
                  {item.blinking && <span className="form-new-blink">New</span>}
                  <span className="text-[11.5px] font-medium text-slate-500">{item.meta}</span>
                </div>
                <h3 className="mt-2.5 text-[16.5px] font-semibold text-slate-950 group-hover:text-emerald-800 transition-colors">
                  {item.title}
                </h3>
                <p className="mt-2 text-[13.5px] text-slate-600 leading-relaxed">{item.desc}</p>
                <span className="mt-auto pt-5 text-[13.5px] font-medium text-emerald-800">
                  {item.cta}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ─── 3. Subject Question Banks ─── */}
      <section className="border-b border-slate-200" aria-label="Subject question banks">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-14 sm:py-16">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div className="max-w-2xl">
              <p className="text-[11.5px] font-semibold uppercase tracking-[0.14em] text-emerald-800">
                MCQ Question Banks
              </p>
              <h2 className="mt-2 text-2xl sm:text-[1.75rem] font-semibold tracking-tight text-slate-950">
                Practice by subject
              </h2>
              <p className="mt-2 text-[14.5px] text-slate-600 leading-relaxed">
                Verified multiple-choice banks organized by syllabus chapter, with explanations and
                instant answer review.
              </p>
            </div>
            <Link
              href="/quizzes"
              className="shrink-0 text-sm font-medium text-slate-900 underline underline-offset-4 decoration-slate-300 hover:decoration-slate-950 transition-colors"
            >
              View all subjects →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 border-t border-l border-slate-200">
            {SUBJECT_BANKS.map((s) => (
              <Link
                key={s.id}
                href={s.href}
                className="group border-r border-b border-slate-200 p-6 flex flex-col hover:bg-slate-50/70 transition-colors"
              >
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="text-[16px] font-semibold text-slate-950 group-hover:text-emerald-800 transition-colors">
                    {s.name}
                  </h3>
                  <span className="text-[12px] text-slate-400 tabular-nums shrink-0">{s.count}</span>
                </div>
                <p className="mt-2 text-[13.5px] text-slate-600 leading-relaxed">{s.desc}</p>
                <span className="mt-auto pt-4 text-[13px] font-medium text-slate-900 group-hover:text-emerald-800 transition-colors">
                  Practice →
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ─── 4. Timed Mock Exams ─── */}
      <section className="border-b border-slate-200" aria-label="Timed mock exams">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-14 sm:py-16">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div className="max-w-2xl">
              <p className="text-[11.5px] font-semibold uppercase tracking-[0.14em] text-emerald-800">
                Full-Length Papers
              </p>
              <h2 className="mt-2 text-2xl sm:text-[1.75rem] font-semibold tracking-tight text-slate-950">
                Timed mock examinations
              </h2>
              <p className="mt-2 text-[14.5px] text-slate-600 leading-relaxed">
                Attempt exam-weighted papers with countdown timers, subject breakdowns, and complete
                answer keys.
              </p>
            </div>
            <Link
              href="/mock-tests"
              className="shrink-0 text-sm font-medium text-slate-900 underline underline-offset-4 decoration-slate-300 hover:decoration-slate-950 transition-colors"
            >
              All mock exams →
            </Link>
          </div>

          <div className="border-t border-slate-200 divide-y divide-slate-200">
            {MOCK_EXAMS.map((exam) => (
              <Link
                key={exam.href}
                href={exam.href}
                className="group py-4 sm:py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-6 hover:bg-slate-50/70 -mx-3 px-3 rounded transition-colors"
              >
                <div className="min-w-0">
                  <h3 className="text-[15.5px] font-medium text-slate-950 group-hover:text-emerald-800 transition-colors">
                    {exam.title}
                  </h3>
                  <p className="text-[13px] text-slate-500 mt-0.5">{exam.board}</p>
                </div>
                <div className="flex items-center gap-6 shrink-0 text-[13px]">
                  <span className="text-slate-500 tabular-nums">{exam.meta}</span>
                  <span className="font-medium text-emerald-800">Start →</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ─── 5. Latest Jobs & Official Notices ─── */}
      <section className="border-b border-slate-200" aria-label="Latest jobs and announcements">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-14 sm:py-16 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14">
          {/* Jobs Column */}
          <div className="lg:col-span-7">
            <div className="flex items-baseline justify-between gap-4 pb-4 border-b border-slate-200">
              <div>
                <p className="text-[11.5px] font-semibold uppercase tracking-[0.14em] text-emerald-800">
                  Careers
                </p>
                <h2 className={`mt-1.5 text-xl sm:text-2xl font-semibold tracking-tight text-slate-950 ${isUr ? 'font-urdu' : ''}`}>
                  {t('home.featuredJobs')}
                </h2>
              </div>
              <Link
                href="/jobs"
                className="text-sm font-medium text-slate-700 hover:text-slate-950 underline underline-offset-4 decoration-slate-300"
              >
                {t('home.viewAll')}
              </Link>
            </div>

            <div className="divide-y divide-slate-200">
              {loading ? (
                [1, 2, 3, 4].map((i) => (
                  <div key={i} className="py-4">
                    <div className="h-4 w-3/4 bg-slate-100 rounded animate-pulse" />
                    <div className="mt-2 h-3 w-1/3 bg-slate-100 rounded animate-pulse" />
                  </div>
                ))
              ) : jobs.length === 0 ? (
                <p className="py-8 text-sm text-slate-500">{t('home.noJobs')}</p>
              ) : (
                jobs.slice(0, 5).map((job) => {
                  const title = isUr && job.titleUr ? job.titleUr : job.titleEn;
                  return (
                    <Link
                      key={job._id}
                      href={`/jobs/${job._id}`}
                      className="group py-4 flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 sm:gap-6"
                    >
                      <div className="min-w-0">
                        <p className={`text-[15px] font-medium text-slate-900 group-hover:text-emerald-800 transition-colors ${isUr ? 'font-urdu' : ''}`}>
                          {title}
                        </p>
                        <p className="mt-0.5 text-[13px] text-slate-500">
                          {[job.department, job.location].filter(Boolean).join(' · ')}
                        </p>
                      </div>
                      {job.deadline && (
                        <span className="text-[12.5px] text-slate-500 tabular-nums shrink-0">
                          {formatDate(job.deadline)}
                        </span>
                      )}
                    </Link>
                  );
                })
              )}
            </div>
          </div>

          {/* Announcements Column */}
          <div className="lg:col-span-5">
            <div className="flex items-baseline justify-between gap-4 pb-4 border-b border-slate-200">
              <div>
                <p className="text-[11.5px] font-semibold uppercase tracking-[0.14em] text-emerald-800">
                  Announcements
                </p>
                <h2 className={`mt-1.5 text-xl sm:text-2xl font-semibold tracking-tight text-slate-950 ${isUr ? 'font-urdu' : ''}`}>
                  {t('home.latestNews')}
                </h2>
              </div>
              <Link
                href="/news"
                className="text-sm font-medium text-slate-700 hover:text-slate-950 underline underline-offset-4 decoration-slate-300"
              >
                {t('home.viewAll')}
              </Link>
            </div>

            <div className="divide-y divide-slate-200">
              {loading ? (
                [1, 2, 3].map((i) => (
                  <div key={i} className="py-4">
                    <div className="h-3 w-24 bg-slate-100 rounded animate-pulse" />
                    <div className="mt-2 h-4 w-5/6 bg-slate-100 rounded animate-pulse" />
                  </div>
                ))
              ) : news.length === 0 ? (
                <p className="py-8 text-sm text-slate-500">{t('news.noNews')}</p>
              ) : (
                news.slice(0, 4).map((item) => {
                  const title = isUr && item.titleUr ? item.titleUr : item.titleEn;
                  const body = stripHtml(isUr && item.bodyUr ? item.bodyUr : item.bodyEn);
                  return (
                    <Link key={item._id} href={`/news/${item._id}`} className="group block py-4">
                      <p className="text-[12px] text-slate-400">
                        {formatDate(item.publishedAt || item.createdAt)}
                        {item.category ? ` · ${item.category}` : ''}
                      </p>
                      <h3 className={`mt-1 text-[14.5px] font-medium text-slate-900 group-hover:text-emerald-800 transition-colors line-clamp-2 ${isUr ? 'font-urdu leading-relaxed' : ''}`}>
                        {title}
                      </h3>
                      {body && (
                        <p className="mt-1 text-[13px] text-slate-500 leading-relaxed line-clamp-2">
                          {body}
                        </p>
                      )}
                    </Link>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ─── 6. Quiet Practice Band ─── */}
      <section className="bg-slate-50/70" aria-label="Start practicing">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-14 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-xl">
            <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-slate-950">
              Start a quick practice session.
            </h2>
            <p className="mt-2 text-[14.5px] text-slate-600 leading-relaxed">
              No sign-up required. Choose today&apos;s daily challenge, a randomized screening paper,
              or any of the 43 quantitative aptitude chapters.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href="/quizzes/random-test?mode=daily"
              id="cta-start-quiz"
              className="h-10 inline-flex items-center px-5 rounded-md bg-slate-950 hover:bg-slate-800 text-white text-sm font-medium transition-colors"
            >
              Today&apos;s Challenge
            </Link>
            <Link
              href="/quizzes/aptitude"
              className="h-10 inline-flex items-center px-5 rounded-md border border-slate-300 bg-white hover:border-slate-950 text-slate-900 text-sm font-medium transition-colors"
            >
              Aptitude (43 Topics)
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

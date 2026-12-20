'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import axios from 'axios';
import Loader from '@/components/Loader';
import { SectionShareBar } from '@/components/ShareButtons';
import { IQuiz } from '@/lib/types';

interface SubjectEntry {
  id: string;
  name: string;
  alias: string;
  category: 'aptitude' | 'science' | 'humanities';
  count: string;
  description: string;
  subLinks: { label: string; href: string }[];
}

const PREP_SUBJECTS: SubjectEntry[] = [
  {
    id: 'aptitude',
    name: 'Quantitative Aptitude',
    alias: 'Aptitude',
    category: 'aptitude',
    count: '3,702 MCQs · 43 chapters',
    description:
      'Average, Percentage, Ratio, Time & Work, Trains, Algebra, and Geometry with worked step-by-step solutions.',
    subLinks: [
      { label: 'Average', href: '/quizzes/aptitude/average' },
      { label: 'Percentage', href: '/quizzes/aptitude/percentage' },
      { label: 'Profit & Loss', href: '/quizzes/aptitude/profit-and-loss' },
      { label: 'Time & Work', href: '/quizzes/aptitude/time-and-work' },
      { label: 'Algebra', href: '/quizzes/aptitude/algebra' },
    ],
  },
  {
    id: 'pak-studies',
    name: 'Pakistan Studies & Affairs',
    alias: 'Pakistan',
    category: 'humanities',
    count: '3,305 MCQs · 9 topics',
    description:
      'Pakistan Movement, 1973 Constitution, Geography, Defense, Economy, Foreign Relations, and Sindhi bilingual questions.',
    subLinks: [
      { label: 'Pakistan Movement', href: '/quizzes/pak-studies' },
      { label: 'Constitution', href: '/quizzes/pak-studies' },
      { label: 'Geography', href: '/quizzes/pak-studies' },
      { label: 'Economy', href: '/quizzes/pak-studies' },
    ],
  },
  {
    id: 'general-science',
    name: 'General Science & Ability',
    alias: 'Science',
    category: 'science',
    count: '2,130+ MCQs',
    description:
      'Everyday science, analytical reasoning, astronomy, human biology, and environmental science for FPSC and CSS screening.',
    subLinks: [
      { label: 'Everyday Science', href: '/quizzes/subject/general-science' },
      { label: 'Astronomy', href: '/quizzes/subject/general-science' },
      { label: 'Environment', href: '/quizzes/subject/general-science' },
    ],
  },
  {
    id: 'islamic-studies',
    name: 'Islamic Studies (Islamiat)',
    alias: 'Islamic',
    category: 'humanities',
    count: '1,711 MCQs · 9 categories',
    description:
      'Holy Quran, Hadith & Sunnah, Seerah, Khulafa-e-Rashideen, Islamic History, and Fiqh.',
    subLinks: [
      { label: 'Holy Quran', href: '/quizzes/islamic-studies' },
      { label: 'Hadith', href: '/quizzes/islamic-studies' },
      { label: 'Seerah', href: '/quizzes/islamic-studies' },
      { label: 'Khulafa', href: '/quizzes/islamic-studies' },
    ],
  },
  {
    id: 'biology',
    name: 'Biology (Board & MDCAT)',
    alias: 'Biology',
    category: 'science',
    count: '1,547 MCQs · 14 chapters',
    description:
      'Cell biology, biological molecules, enzymes, bioenergetics, genetics, physiology, and ecology.',
    subLinks: [
      { label: 'Cell Biology', href: '/quizzes/biology' },
      { label: 'Enzymes', href: '/quizzes/biology' },
      { label: 'Genetics', href: '/quizzes/biology' },
    ],
  },
  {
    id: 'chemistry',
    name: 'Chemistry',
    alias: 'Chemistry',
    category: 'science',
    count: '1,518 MCQs',
    description:
      'Organic chemistry, inorganic compounds, periodic table, electrochemistry, and chemical reactions.',
    subLinks: [
      { label: 'Organic', href: '/quizzes/subject/chemistry' },
      { label: 'Inorganic', href: '/quizzes/subject/chemistry' },
      { label: 'Periodic Table', href: '/quizzes/subject/chemistry' },
    ],
  },
  {
    id: 'physics',
    name: 'Physics (Board & Entry Tests)',
    alias: 'Physics',
    category: 'science',
    count: '941 MCQs · 19 topics',
    description:
      'Kinematics, dynamics, electricity, magnetism, optics, quantum and nuclear physics.',
    subLinks: [
      { label: 'Kinematics', href: '/quizzes/physics' },
      { label: 'Electrostatics', href: '/quizzes/physics' },
      { label: 'Optics', href: '/quizzes/physics' },
    ],
  },
  {
    id: 'world-info',
    name: 'World General Knowledge',
    alias: 'World',
    category: 'humanities',
    count: '420 MCQs · 5 continents',
    description:
      '195 world capitals, 195 currencies, and current world leaders organized by continent.',
    subLinks: [
      { label: 'Capitals', href: '/quizzes/world-info' },
      { label: 'Currencies', href: '/quizzes/world-info' },
      { label: 'World Leaders', href: '/quizzes/world-info' },
    ],
  },
  {
    id: 'english',
    name: 'English Grammar & Composition',
    alias: 'English',
    category: 'humanities',
    count: '400 MCQs · 4 sections',
    description:
      'Parts of speech, synonyms, antonyms, sentence correction, prepositions, and comprehension.',
    subLinks: [
      { label: 'Parts of Speech', href: '/quizzes/english-grammar' },
      { label: 'Synonyms', href: '/quizzes/english-grammar' },
      { label: 'Antonyms', href: '/quizzes/english-grammar' },
    ],
  },
  {
    id: 'computer-science',
    name: 'Computer Science & IT',
    alias: 'Computer',
    category: 'science',
    count: 'Core bank',
    description:
      'MS Office shortcuts, networking, cybersecurity, operating systems, and database fundamentals.',
    subLinks: [
      { label: 'MS Office', href: '/quizzes/subject/computer-science' },
      { label: 'Networking', href: '/quizzes/subject/computer-science' },
      { label: 'DBMS & OS', href: '/quizzes/subject/computer-science' },
    ],
  },
  {
    id: 'mathematics',
    name: 'General Mathematics',
    alias: 'Math',
    category: 'aptitude',
    count: 'Core bank',
    description:
      'Basic arithmetic, algebra, geometry, ratios, percentages, and numerical problem solving.',
    subLinks: [
      { label: 'Arithmetic', href: '/quizzes/subject/mathematics' },
      { label: 'Algebra', href: '/quizzes/subject/mathematics' },
      { label: 'Geometry', href: '/quizzes/subject/mathematics' },
    ],
  },
];

export default function QuizzesPage() {
  const { t, i18n } = useTranslation();
  const isUr = i18n.language === 'ur';

  const [quizzes, setQuizzes] = useState<IQuiz[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'all' | 'aptitude' | 'science' | 'humanities'>('all');
  const [subjectSearch, setSubjectSearch] = useState('');

  useEffect(() => {
    const fetchQuizzes = async () => {
      setLoading(true);
      try {
        const res = await axios.get('/api/quizzes');
        setQuizzes(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        console.error('Error fetching quizzes:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchQuizzes();
  }, []);

  const visibleSubjects = PREP_SUBJECTS.filter((subj) => {
    const matchesTab = activeTab === 'all' || subj.category === activeTab;
    const term = subjectSearch.trim().toLowerCase();
    const matchesSearch =
      !term ||
      subj.name.toLowerCase().includes(term) ||
      subj.description.toLowerCase().includes(term) ||
      subj.subLinks.some((s) => s.label.toLowerCase().includes(term));
    return matchesTab && matchesSearch;
  });

  const getSubjectHref = (id: string) => {
    if (id === 'aptitude') return '/quizzes/aptitude';
    if (id === 'english') return '/quizzes/english-grammar';
    if (id === 'world-info') return '/quizzes/world-info';
    if (id === 'pak-studies') return '/quizzes/pak-studies';
    if (id === 'physics') return '/quizzes/physics';
    if (id === 'biology') return '/quizzes/biology';
    if (id === 'islamic-studies') return '/quizzes/islamic-studies';
    return `/quizzes/subject/${id}`;
  };

  return (
    <div className="space-y-10">
      {/* Header */}
      <div className="border-b border-slate-200 pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="max-w-2xl">
          <p className="text-[11.5px] font-semibold uppercase tracking-[0.14em] text-emerald-800">
            15,600+ Solved MCQs
          </p>
          <h1 className={`mt-2 text-2xl sm:text-3xl font-semibold tracking-tight text-slate-950 ${isUr ? 'font-urdu' : ''}`}>
            {t('quizzes.title')}
          </h1>
          <p className="mt-2 text-[14.5px] text-slate-600 leading-relaxed">
            Choose a subject bank, open a timed 100-MCQ screening paper, or start today&apos;s daily
            challenge.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Link
            href="/quizzes/screening-test"
            className="h-9 inline-flex items-center px-4 rounded-md bg-slate-950 hover:bg-slate-800 text-white text-[13px] font-medium transition-colors"
          >
            100-MCQ Screening Test
          </Link>
          <Link
            href="/quizzes/random-test?mode=daily"
            className="h-9 inline-flex items-center px-4 rounded-md border border-slate-300 hover:border-slate-950 text-slate-900 text-[13px] font-medium transition-colors"
          >
            Daily Challenge
          </Link>
        </div>
      </div>

      {/* Category Tabs + Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div className="flex items-center gap-6 overflow-x-auto no-scrollbar text-[13.5px] font-medium">
          {[
            { id: 'all' as const, label: 'All subjects (11)' },
            { id: 'aptitude' as const, label: 'Aptitude & Math' },
            { id: 'science' as const, label: 'Science & STEM' },
            { id: 'humanities' as const, label: 'GK, English & Arts' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`whitespace-nowrap pb-1 transition-colors ${
                activeTab === tab.id
                  ? 'text-slate-950 font-semibold border-b-2 border-slate-950'
                  : 'text-slate-500 hover:text-slate-950'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <input
          type="text"
          placeholder="Filter subjects or topics..."
          value={subjectSearch}
          onChange={(e) => setSubjectSearch(e.target.value)}
          className="w-full sm:w-64 h-9 px-3.5 rounded-md border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-slate-950"
        />
      </div>

      {/* Spacious 2-Column Editorial Grid (Wide Readable Measure beside Sidebar) */}
      <div className="grid grid-cols-1 md:grid-cols-2 border-t border-l border-slate-200">
        {visibleSubjects.map((subj) => {
          const href = getSubjectHref(subj.id);
          return (
            <div
              key={subj.id}
              className="border-r border-b border-slate-200 p-6 flex flex-col justify-between hover:bg-slate-50/60 transition-colors"
            >
              <div>
                <div className="flex items-baseline justify-between gap-3">
                  <Link
                    href={href}
                    className="text-[17px] font-semibold text-slate-950 hover:text-emerald-800 transition-colors"
                  >
                    {subj.name}
                  </Link>
                  <span className="text-[12px] text-slate-400 tabular-nums shrink-0">
                    {subj.count}
                  </span>
                </div>

                <p className="mt-2 text-[13.5px] text-slate-600 leading-relaxed">
                  {subj.description}
                </p>

                <p className="mt-3 text-[12.5px] text-slate-500 leading-relaxed">
                  {subj.subLinks.map((sub, i) => (
                    <React.Fragment key={sub.label}>
                      {i > 0 && <span className="mx-1.5 text-slate-300">·</span>}
                      <Link
                        href={sub.href}
                        className="hover:text-emerald-800 hover:underline underline-offset-4"
                      >
                        {sub.label}
                      </Link>
                    </React.Fragment>
                  ))}
                </p>
              </div>

              <div className="mt-5 pt-3 border-t border-slate-100">
                <Link
                  href={href}
                  className="text-[13.5px] font-medium text-emerald-800 hover:underline underline-offset-4"
                >
                  Open question bank →
                </Link>
              </div>
            </div>
          );
        })}
      </div>

      {/* Custom Timed Quizzes (Only displayed if database has custom quizzes) */}
      {!loading && quizzes.length > 0 && (
        <section className="space-y-4 pt-4">
          <div className="border-b border-slate-200 pb-3">
            <h2 className="text-lg font-semibold text-slate-950">Timed Practice Sets</h2>
          </div>

          <div className="divide-y divide-slate-200 border-b border-slate-200">
            {quizzes.map((quiz) => {
              const title = isUr && quiz.titleUr ? quiz.titleUr : quiz.titleEn;
              const qCount = quiz.questions?.length || 0;
              return (
                <Link
                  key={quiz._id}
                  href={`/quizzes/${quiz._id}`}
                  className="group py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-slate-50/70 -mx-2 px-2 rounded transition-colors"
                >
                  <div className="min-w-0">
                    <p className={`text-[15px] font-medium text-slate-950 group-hover:text-emerald-800 ${isUr ? 'font-urdu' : ''}`}>
                      {title}
                    </p>
                    <p className="text-[13px] text-slate-500 mt-0.5">
                      {quiz.subject} · {qCount} questions · {quiz.timeLimitMinutes} min · Pass {quiz.passPercentage}%
                    </p>
                  </div>
                  <span className="text-[13px] font-medium text-emerald-800 shrink-0">
                    {t('quizzes.startQuiz')} →
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {loading && <Loader />}

      <SectionShareBar
        path="/quizzes"
        title="Free MCQ Practice Tests — 11 Subjects & 43 Aptitude Chapters"
        description="Practice solved MCQs for FPSC, PPSC, SPSC, STS, MDCAT & CSS with step-by-step solutions."
      />
    </div>
  );
}

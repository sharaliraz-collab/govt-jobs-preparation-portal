'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import axios from 'axios';
import NewsCard from '@/components/NewsCard';
import Loader from '@/components/Loader';
import PoliceConstableMockTest from '@/components/PoliceConstableMockTest';
import { SectionShareBar } from '@/components/ShareButtons';
import { INews } from '@/lib/types';

const FEATURED_MOCKS = [
  {
    board: 'One-Paper Screening · FPSC / PPSC / SPSC',
    title: '100-MCQ Screening Exam Pattern',
    desc: 'Randomized English, Pakistan Studies, General Science, Islamiat, Quantitative Aptitude, and World GK weighted like real commission screening papers.',
    questions: '100 MCQs',
    duration: '90 min',
    href: '/quizzes/screening-test',
  },
  {
    board: 'SIBA Testing Service · Medical Entry',
    title: 'MDCAT Full Mock Exam',
    desc: 'Full 200-question medical entry test covering Biology (80), Chemistry (60), Physics (40), and English (20) with subject-wise scoring.',
    questions: '200 MCQs',
    duration: '180 min',
    href: '/mock-papers/mdcat',
  },
  {
    board: 'Shah Abdul Latif University Khairpur',
    title: 'SALU Khairpur Entry Test',
    desc: 'Model admission paper covering English (10), General Knowledge (10), Islamic Studies (10), Biology (10), and Physics (10) with complete answer key.',
    questions: '50 MCQs',
    duration: '60 min',
    href: '/mock-papers/salu-entry-test',
  },
  {
    board: 'Sindh Police · STS SIBA Pattern',
    title: 'Police Constable (BPS-07)',
    desc: 'Written practice paper covering English (10%), Sindhi (20%), Mathematics (20%), General Knowledge & IQ (20%), and Reasoning (30%).',
    questions: '100 MCQs',
    duration: '80 min',
    href: '/mock-papers/police-constable',
  },
  {
    board: 'Federal Defence Screening',
    title: 'Ministry of Defence (MOD) Written Exam',
    desc: '100-question model paper covering English, Pakistan Studies, Islamiat, Current Affairs, Everyday Science, and Mathematics.',
    questions: '100 MCQs',
    duration: '90 min',
    href: '/mock-papers/ministry-of-defence',
  },
  {
    board: 'Sindh Public Service Commission',
    title: 'SPSC Town Officer & BMO (BPS-16/17)',
    desc: 'Preparation paper covering Municipal Administration, Pakistan Affairs, General Knowledge, and Current Affairs.',
    questions: '100 MCQs',
    duration: '90 min',
    href: '/quizzes/world-info',
  },
  {
    board: 'Federal Public Service Commission',
    title: 'FPSC Assistant Director (BPS-17)',
    desc: 'Federal screening practice covering English Vocabulary, Grammar, Arithmetic, Everyday Science, and Current Affairs.',
    questions: '100 MCQs',
    duration: '100 min',
    href: '/quizzes/english-grammar',
  },
  {
    board: 'School Education Department',
    title: 'PST & JEST School Teacher (BPS-14)',
    desc: 'Written exam preparation covering Pedagogy, Elementary Science, Mathematics, Social Studies, and English.',
    questions: '100 MCQs',
    duration: '90 min',
    href: '/quizzes/physics',
  },
  {
    board: 'Daily Practice Mode',
    title: 'Daily Challenge & Custom Random Quiz',
    desc: 'Generate custom 10, 20, 50, or 100-question mixed papers from all subjects with instant explanations.',
    questions: 'Custom',
    duration: 'Flexible',
    href: '/quizzes/random-test',
  },
];

export default function MockTestsClient() {
  const { i18n } = useTranslation();
  const isUr = i18n.language === 'ur';

  const [news, setNews] = useState<INews[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('');
  const [search, setSearch] = useState('');
  const [showPoliceMock, setShowPoliceMock] = useState(false);

  const categories = ['Result', 'Notification', 'Deadline Extension', 'General'];

  useEffect(() => {
    fetchNews();
  }, [category]);

  const fetchNews = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (category) params.append('category', category);
      if (search.trim()) params.append('search', search.trim());

      const res = await axios.get(`/api/news?${params.toString()}`);
      setNews(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error('Error fetching mock papers:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchNews();
  };

  if (showPoliceMock) {
    return (
      <div className="py-6">
        <div className="max-w-5xl mx-auto px-5 mb-4">
          <button
            type="button"
            onClick={() => setShowPoliceMock(false)}
            className="text-sm font-medium text-slate-700 hover:text-slate-950"
          >
            ← Back to Mock Exams
          </button>
        </div>
        <PoliceConstableMockTest onClose={() => setShowPoliceMock(false)} />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-5 sm:px-8 py-10 sm:py-12 space-y-12">
      {/* Header */}
      <div className="max-w-2xl">
        <p className="text-[11.5px] font-semibold uppercase tracking-[0.14em] text-emerald-800">
          Timed Practice Papers
        </p>
        <h1 className={`mt-2 text-2xl sm:text-3xl font-semibold tracking-tight text-slate-950 ${isUr ? 'font-urdu' : ''}`}>
          {isUr ? 'ماک ٹیسٹ و مشقی پرچا جات' : 'Mock Exams & Model Papers'}
        </h1>
        <p className="mt-2 text-[14.5px] text-slate-600 leading-relaxed">
          {isUr
            ? 'سرکاری ملازمتی امتحانات، سندھ پولیس، شاہ عبداللطیف یونیورسٹی خیرپور، منسٽري آف ڊيفينس ۽ اينٽري ٽيسٽ جا آن لائن مڪمل ماڪ ٽيسٽ ڏيو'
            : 'Attempt full-length recruitment papers and university entry tests with timers, instant grading, and complete answer keys.'}
        </p>
      </div>

      {/* Featured Mock Exams — Clean White Hairline Grid */}
      <section aria-label="Featured Mock Exams">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 border-t border-l border-slate-200">
          {FEATURED_MOCKS.map((exam) => (
            <Link
              key={exam.href + exam.title}
              href={exam.href}
              className="group border-r border-b border-slate-200 p-6 flex flex-col hover:bg-slate-50/70 transition-colors"
            >
              <span className="text-[11.5px] font-medium text-slate-500">{exam.board}</span>
              <h2 className="mt-2 text-[16.5px] font-semibold text-slate-950 group-hover:text-emerald-800 transition-colors">
                {exam.title}
              </h2>
              <p className="mt-2 text-[13.5px] text-slate-600 leading-relaxed">{exam.desc}</p>
              <div className="mt-auto pt-5 flex items-baseline justify-between gap-3 text-[13px]">
                <span className="text-slate-500 tabular-nums">
                  {exam.questions} · {exam.duration}
                </span>
                <span className="font-medium text-emerald-800">Start →</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Official Exam Announcements & Gazettes */}
      <section className="space-y-6 pt-2" aria-label="Official Exam Announcements">
        <div className="border-t border-slate-200 pt-10">
          <h2 className="text-lg font-semibold text-slate-950">Exam Schedules &amp; Official Notices</h2>
          <p className="text-[13.5px] text-slate-500 mt-0.5">
            Search published exam announcements, result notices, and deadline updates.
          </p>
        </div>

        <form
          onSubmit={handleSearchSubmit}
          className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3"
        >
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search announcements or exam schedules..."
            className="flex-1 h-10 px-3.5 text-sm border border-slate-300 rounded-md bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-slate-950"
          />

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            aria-label="Filter announcements"
            className="sm:w-52 h-10 px-3 text-sm border border-slate-300 rounded-md bg-white text-slate-900 focus:outline-none focus:border-slate-950"
          >
            <option value="">All categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>

          <button
            type="submit"
            className="h-10 px-5 rounded-md bg-slate-950 hover:bg-slate-800 text-white text-sm font-medium transition-colors shrink-0"
          >
            Search
          </button>
        </form>

        {loading ? (
          <Loader />
        ) : news.length === 0 ? (
          <div className="py-12 text-center border-t border-b border-slate-200">
            <p className="text-sm text-slate-500">No announcements matched your search.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {news.map((item) => (
              <NewsCard key={item._id || item.id} news={item} />
            ))}
          </div>
        )}
      </section>

      <SectionShareBar
        path="/mock-tests"
        title="Official Timed Mock Exams & Entry Papers — MDCAT, Police Constable, MOD & SALU"
        description="Attempt full-length timed mock exams with subject breakdowns and answer keys."
      />
    </div>
  );
}

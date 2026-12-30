'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { toggleLanguage } from '@/i18n/i18n';
import { useAuth } from '@/context/AuthContext';
import BrowserNotificationManager from '@/components/BrowserNotificationManager';

/* ─── Navigation Data ─── */

const mcqCoreSubjects = [
  {
    name: '100-MCQ Screening Pattern',
    href: '/quizzes/screening-test',
    desc: 'Randomized FPSC, PPSC & SPSC one-paper blueprint',
  },
  {
    name: 'Daily Random Quiz',
    href: '/quizzes/random-test',
    desc: 'Daily practice set and customizable mixed tests',
  },
  {
    name: 'Pakistan Studies',
    href: '/quizzes/pak-studies',
    desc: 'History, constitution, geography, economy & Sindhi MCQs',
  },
  {
    name: 'Islamic Studies',
    href: '/quizzes/islamic-studies',
    desc: 'Quran, Hadith, Seerah, Khulafa and Islamic history',
  },
  {
    name: 'English Grammar & Composition',
    href: '/quizzes/english-grammar',
    desc: 'Parts of speech, vocabulary and comprehension',
  },
  {
    name: 'World General Knowledge',
    href: '/quizzes/world-info',
    desc: 'Capitals, currencies and current world leaders',
  },
];

const mcqScienceSubjects = [
  {
    name: 'General Science & Ability',
    href: '/quizzes/subject/general-science',
    desc: '2,130+ everyday science, space and biology MCQs',
  },
  {
    name: 'Biology',
    href: '/quizzes/biology',
    desc: 'Board & MDCAT chapters from cell biology to ecology',
  },
  {
    name: 'Chemistry',
    href: '/quizzes/subject/chemistry',
    desc: 'Organic, inorganic, periodic table and reactions',
  },
  {
    name: 'Physics',
    href: '/quizzes/physics',
    desc: 'Mechanics, optics, electricity and modern physics',
  },
  {
    name: 'Computer Science & IT',
    href: '/quizzes/subject/computer-science',
    desc: 'MS Office, networking, OS and databases',
  },
  {
    name: 'General Mathematics',
    href: '/quizzes/subject/mathematics',
    desc: 'Arithmetic, algebra, geometry and problem solving',
  },
];

const mockTestsSubPages = [
  {
    label: '100-MCQ Screening Pattern',
    href: '/quizzes/screening-test',
    desc: 'FPSC, PPSC & SPSC weighted screening blueprint',
  },
  {
    label: 'MDCAT Full Mock Exam',
    href: '/mock-papers/mdcat',
    desc: '200 MCQs · Biology, Chemistry, Physics & English',
  },
  {
    label: 'SALU Khairpur Entry Test',
    href: '/mock-papers/salu-entry-test',
    desc: '50 MCQs · 60-minute university admission paper',
  },
  {
    label: 'Sindh Police Constable (BPS-07)',
    href: '/mock-papers/police-constable',
    desc: '100 MCQs · STS SIBA syllabus and reasoning',
  },
  {
    label: 'Ministry of Defence (MOD)',
    href: '/mock-papers/ministry-of-defence',
    desc: '100 MCQs · Federal screening written paper',
  },
];

const officialFormsSubPages = [
  {
    label: 'NADRA Birth Registration Form',
    href: '/forms/birth-registration',
    desc: 'Bilingual Union Council computerized birth registration A4 PDF',
    blinking: true,
  },
  {
    label: 'Pension Papers Studio (16 A4 Pages)',
    href: '/forms/pension-papers',
    desc: 'Form 3 (Pen.), commutation, DDO certificates & A.T.C.5 LPC PDF',
    blinking: false,
  },
  {
    label: 'FO-2 Payroll Amendment (FORM: PAY02)',
    href: '/forms/fo2',
    desc: 'Official A4 Landscape single employee PIFRA/SAP payroll PDF',
    blinking: false,
  },
  {
    label: 'Sindh Solar Energy Program',
    href: '/forms/sindh-solar',
    desc: 'Online eligibility and application portal',
    blinking: false,
  },
  {
    label: 'Application & Challan Forms',
    href: '/forms',
    desc: 'Fee challans, verification and departmental downloads',
    blinking: false,
  },
  {
    label: "Employees' Service Corner",
    href: '/employees-corner',
    desc: 'FO1, FO2, FO3 circulars, notifications & subsidies',
    blinking: false,
  },
];

const jobsResourcesSubPages = [
  {
    label: 'Government Jobs',
    href: '/jobs',
    desc: 'Verified federal and provincial vacancies',
  },
  {
    label: 'Past Papers & Syllabus PDFs',
    href: '/materials',
    desc: 'Downloadable FPSC, PPSC, SPSC & NTS study materials',
  },
  {
    label: 'Official News & Results',
    href: '/news',
    desc: 'Exam schedules, merit lists and policy updates',
  },
  {
    label: "Employees' Corner",
    href: '/employees-corner',
    desc: 'Circulars, pay scales, FO1–FO3 and welfare schemes',
  },
];

type DropdownId = 'mcqs' | 'mocks' | 'forms' | 'jobs' | null;

const Navbar = () => {
  const { t, i18n } = useTranslation();
  const { user, isAdmin, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const [activeDropdown, setActiveDropdown] = useState<DropdownId>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileSection, setMobileSection] = useState<string | null>(null);
  const closeTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const isUr = i18n.language === 'ur';

  useEffect(() => {
    setActiveDropdown(null);
    setMobileOpen(false);
  }, [pathname]);

  const handleMouseEnter = (id: DropdownId) => {
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = null;
    }
    setActiveDropdown(id);
  };

  const handleMouseLeave = () => {
    closeTimeoutRef.current = setTimeout(() => {
      setActiveDropdown(null);
    }, 150);
  };

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname?.startsWith(href);
  };

  const toggleMobileAccordion = (section: string) => {
    setMobileSection((prev) => (prev === section ? null : section));
  };

  const navItems: { key: DropdownId; href: string; label: string; active: boolean }[] = [
    { key: null, href: '/', label: t('nav.home'), active: isActive('/') },
    {
      key: 'mcqs',
      href: '/quizzes',
      label: 'Subjects',
      active: activeDropdown === 'mcqs' || pathname === '/quizzes' || Boolean(pathname?.startsWith('/quizzes/')),
    },
    {
      key: 'mocks',
      href: '/mock-tests',
      label: 'Mock Exams',
      active: activeDropdown === 'mocks' || isActive('/mock-tests') || isActive('/mock-papers'),
    },
    {
      key: 'forms',
      href: '/forms',
      label: 'Official Forms',
      active: activeDropdown === 'forms' || isActive('/forms') || isActive('/employees-corner'),
    },
    {
      key: 'jobs',
      href: '/jobs',
      label: 'Jobs & Papers',
      active: activeDropdown === 'jobs' || isActive('/jobs') || isActive('/materials') || isActive('/news'),
    },
  ];

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-slate-200">
      <div className="relative" onMouseLeave={handleMouseLeave}>
        <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-6">
          {/* Brand */}
          <Link href="/" className="flex items-center gap-2.5 shrink-0" aria-label="Go to homepage">
            <img
              src="/logo.png"
              alt="GovtJobs.pk"
              width={26}
              height={26}
              className="w-[26px] h-[26px] rounded object-cover shrink-0"
            />
            <span
              className={`text-[15.5px] font-semibold tracking-tight text-slate-950 whitespace-nowrap ${
                isUr ? 'font-urdu' : ''
              }`}
            >
              {t('nav.title')}
            </span>
          </Link>

          {/* Primary Navigation — Pure Text Links */}
          <nav
            className="hidden lg:flex items-center gap-7 text-[13.5px] whitespace-nowrap"
            aria-label="Main navigation"
          >
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onMouseEnter={() => handleMouseEnter(item.key)}
                className={`relative py-5 inline-flex items-center gap-1.5 transition-colors ${
                  item.active
                    ? 'text-slate-950 font-semibold'
                    : 'text-slate-600 hover:text-slate-950 font-medium'
                }`}
              >
                <span>{item.label}</span>
                {item.key === 'forms' && <span className="form-new-blink">New</span>}
                {item.active && (
                  <span
                    className="absolute inset-x-0 bottom-0 h-[2px] bg-emerald-800"
                    aria-hidden="true"
                  />
                )}
              </Link>
            ))}
          </nav>

          {/* Utilities & Account */}
          <div className="hidden lg:flex items-center gap-4 shrink-0 whitespace-nowrap text-[13px]">
            <BrowserNotificationManager />
            <button
              type="button"
              onClick={toggleLanguage}
              aria-label="Toggle language"
              className="text-slate-600 hover:text-slate-950 font-medium transition-colors"
            >
              {isUr ? 'English' : 'اردو'}
            </button>

            <span className="h-4 w-px bg-slate-200" aria-hidden="true" />

            {user ? (
              <>
                <Link
                  href={isAdmin ? '/admin/dashboard' : '/my-account'}
                  className="text-slate-900 hover:text-emerald-800 font-medium transition-colors"
                >
                  {isAdmin ? `Admin · ${user.name}` : user.name}
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  aria-label="Logout"
                  className="text-slate-500 hover:text-slate-950 transition-colors"
                >
                  {t('nav.logout')}
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="text-slate-600 hover:text-slate-950 font-medium transition-colors"
                >
                  {t('nav.login')}
                </Link>
                <Link
                  href="/register"
                  className="h-8 inline-flex items-center px-3.5 rounded-md bg-slate-900 hover:bg-slate-800 text-white text-[13px] font-medium transition-colors"
                >
                  {t('nav.register')}
                </Link>
              </>
            )}
          </div>

          {/* Mobile Controls */}
          <div className="flex lg:hidden items-center gap-3">
            <BrowserNotificationManager />
            <button
              type="button"
              onClick={toggleLanguage}
              aria-label="Toggle language"
              className="text-[12.5px] font-medium text-slate-600 hover:text-slate-950"
            >
              {isUr ? 'EN' : 'اردو'}
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              className="h-8 px-3 rounded-md border border-slate-300 text-[13px] font-medium text-slate-900 hover:border-slate-900 transition-colors"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? 'Close' : 'Menu'}
            </button>
          </div>
        </div>

        {/* ─── DROPDOWN: SUBJECTS ─── */}
        {activeDropdown === 'mcqs' && (
          <div
            onMouseEnter={() => handleMouseEnter('mcqs')}
            className="hidden lg:block absolute top-full left-0 right-0 bg-white border-t border-b border-slate-200 shadow-sm z-[100]"
          >
            <div className="max-w-6xl mx-auto px-8 py-7 grid grid-cols-12 gap-10">
              <div className="col-span-4">
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400 pb-2.5 border-b border-slate-200">
                  General &amp; Humanities
                </p>
                <ul className="mt-2 divide-y divide-slate-100">
                  {mcqCoreSubjects.map((subj) => (
                    <li key={subj.href}>
                      <Link
                        href={subj.href}
                        onClick={() => setActiveDropdown(null)}
                        className="block py-2.5 group"
                      >
                        <div className="text-[13.5px] font-medium text-slate-900 group-hover:text-emerald-800 transition-colors">
                          {subj.name}
                        </div>
                        <div className="text-[12px] text-slate-500 mt-0.5">{subj.desc}</div>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="col-span-4">
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400 pb-2.5 border-b border-slate-200">
                  Science &amp; STEM
                </p>
                <ul className="mt-2 divide-y divide-slate-100">
                  {mcqScienceSubjects.map((subj) => (
                    <li key={subj.href}>
                      <Link
                        href={subj.href}
                        onClick={() => setActiveDropdown(null)}
                        className="block py-2.5 group"
                      >
                        <div className="text-[13.5px] font-medium text-slate-900 group-hover:text-emerald-800 transition-colors">
                          {subj.name}
                        </div>
                        <div className="text-[12px] text-slate-500 mt-0.5">{subj.desc}</div>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="col-span-4 border-l border-slate-200 pl-8 flex flex-col justify-between">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-emerald-800">
                    Quantitative Reasoning
                  </p>
                  <Link
                    href="/quizzes/aptitude"
                    onClick={() => setActiveDropdown(null)}
                    className="mt-2 block text-[15px] font-semibold text-slate-950 hover:text-emerald-800"
                  >
                    Aptitude Test (43 chapters)
                  </Link>
                  <p className="mt-1.5 text-[12.5px] text-slate-600 leading-relaxed">
                    3,702 solved numerical and reasoning problems with step-by-step explanations.
                  </p>

                  <div className="mt-5 grid grid-cols-2 gap-x-4 gap-y-2 text-[12.5px]">
                    {[
                      { label: 'Average', slug: 'average' },
                      { label: 'Percentage', slug: 'percentage' },
                      { label: 'Profit & Loss', slug: 'profit-and-loss' },
                      { label: 'Ratio', slug: 'ratio' },
                      { label: 'Time & Work', slug: 'time-and-work' },
                      { label: 'Trains', slug: 'problems-on-trains' },
                      { label: 'Number System', slug: 'number-system' },
                      { label: 'Algebra', slug: 'algebra' },
                    ].map((tp) => (
                      <Link
                        key={tp.slug}
                        href={`/quizzes/aptitude/${tp.slug}`}
                        onClick={() => setActiveDropdown(null)}
                        className="text-slate-700 hover:text-emerald-800 transition-colors"
                      >
                        {tp.label}
                      </Link>
                    ))}
                  </div>
                </div>

                <div className="pt-5 mt-5 border-t border-slate-200 flex items-center justify-between text-[12.5px] font-medium">
                  <Link
                    href="/quizzes/aptitude"
                    onClick={() => setActiveDropdown(null)}
                    className="text-slate-900 hover:text-emerald-800 underline underline-offset-4"
                  >
                    All 43 topics →
                  </Link>
                  <Link
                    href="/quizzes"
                    onClick={() => setActiveDropdown(null)}
                    className="text-slate-500 hover:text-slate-950"
                  >
                    All subjects
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ─── DROPDOWN: MOCK EXAMS ─── */}
        {activeDropdown === 'mocks' && (
          <div
            onMouseEnter={() => handleMouseEnter('mocks')}
            className="hidden lg:block absolute top-full left-0 right-0 bg-white border-t border-b border-slate-200 shadow-sm z-[100]"
          >
            <div className="max-w-6xl mx-auto px-8 py-7">
              <div className="flex items-baseline justify-between border-b border-slate-200 pb-3 mb-4">
                <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                  Full-Length Timed Mock Papers
                </span>
                <Link
                  href="/mock-tests"
                  onClick={() => setActiveDropdown(null)}
                  className="text-[13px] font-medium text-slate-900 underline underline-offset-4 hover:text-emerald-800"
                >
                  All mock exams →
                </Link>
              </div>
              <div className="grid grid-cols-3 gap-x-8 gap-y-4">
                {mockTestsSubPages.map((mock) => (
                  <Link
                    key={mock.href}
                    href={mock.href}
                    onClick={() => setActiveDropdown(null)}
                    className="group block py-2"
                  >
                    <div className="text-[13.5px] font-medium text-slate-900 group-hover:text-emerald-800 transition-colors">
                      {mock.label}
                    </div>
                    <p className="text-[12.5px] text-slate-500 mt-1 leading-relaxed">{mock.desc}</p>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ─── DROPDOWN: OFFICIAL FORMS ─── */}
        {activeDropdown === 'forms' && (
          <div
            onMouseEnter={() => handleMouseEnter('forms')}
            className="hidden lg:block absolute top-full left-0 right-0 bg-white border-t border-b border-slate-200 shadow-sm z-[100]"
          >
            <div className="max-w-6xl mx-auto px-8 py-7">
              <div className="flex items-baseline justify-between border-b border-slate-200 pb-3 mb-4">
                <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                  Official Government Digital Forms &amp; Employee Services
                </span>
                <Link
                  href="/forms"
                  onClick={() => setActiveDropdown(null)}
                  className="text-[13px] font-medium text-slate-900 underline underline-offset-4 hover:text-emerald-800"
                >
                  All forms →
                </Link>
              </div>
              <div className="grid grid-cols-3 gap-x-8 gap-y-4">
                {officialFormsSubPages.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setActiveDropdown(null)}
                    className="group block py-2"
                  >
                    <div className="flex items-center gap-2 text-[13.5px] font-medium text-slate-900 group-hover:text-emerald-800 transition-colors">
                      <span>{item.label}</span>
                      {item.blinking && <span className="form-new-blink">New</span>}
                    </div>
                    <p className="text-[12.5px] text-slate-500 mt-1 leading-relaxed">{item.desc}</p>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ─── DROPDOWN: JOBS & PAPERS ─── */}
        {activeDropdown === 'jobs' && (
          <div
            onMouseEnter={() => handleMouseEnter('jobs')}
            className="hidden lg:block absolute top-full left-0 right-0 bg-white border-t border-b border-slate-200 shadow-sm z-[100]"
          >
            <div className="max-w-6xl mx-auto px-8 py-7">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400 border-b border-slate-200 pb-3 mb-4">
                Recruitment, Past Papers &amp; Notices
              </p>
              <div className="grid grid-cols-4 gap-8">
                {jobsResourcesSubPages.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setActiveDropdown(null)}
                    className="group block py-1.5"
                  >
                    <div className="text-[13.5px] font-medium text-slate-900 group-hover:text-emerald-800 transition-colors">
                      {item.label}
                    </div>
                    <p className="text-[12.5px] text-slate-500 mt-1 leading-relaxed">{item.desc}</p>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ─── Mobile Navigation Drawer ─── */}
      {mobileOpen && (
        <div className="lg:hidden bg-white px-5 pt-2 pb-8 border-t border-slate-200 max-h-[82vh] overflow-y-auto">
          <nav className="divide-y divide-slate-200 text-sm" aria-label="Mobile navigation">
            <Link
              href="/"
              onClick={() => setMobileOpen(false)}
              className={`block py-3 font-medium ${isActive('/') ? 'text-emerald-800' : 'text-slate-900'}`}
            >
              {t('nav.home')}
            </Link>

            <div className="py-2">
              <div className="flex items-center justify-between">
                <Link
                  href="/forms"
                  onClick={() => setMobileOpen(false)}
                  className="py-1.5 font-medium text-slate-900 inline-flex items-center gap-2"
                >
                  <span>Official Forms &amp; Employees</span>
                  <span className="form-new-blink">New</span>
                </Link>
                <button
                  type="button"
                  onClick={() => toggleMobileAccordion('forms')}
                  className="px-2 py-1 text-xs text-slate-500"
                >
                  {mobileSection === 'forms' ? 'Hide' : 'Show'}
                </button>
              </div>
              {mobileSection === 'forms' && (
                <div className="grid grid-cols-1 gap-y-1.5 pt-2 pb-1 pl-3 border-l border-slate-200">
                  {officialFormsSubPages.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className="py-1 text-[13px] text-slate-600 hover:text-slate-950 inline-flex items-center gap-2"
                    >
                      <span>{item.label}</span>
                      {item.blinking && <span className="form-new-blink">New</span>}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <div className="py-2">
              <div className="flex items-center justify-between">
                <Link
                  href="/quizzes"
                  onClick={() => setMobileOpen(false)}
                  className="py-1.5 font-medium text-slate-900"
                >
                  Subjects &amp; MCQs
                </Link>
                <button
                  type="button"
                  onClick={() => toggleMobileAccordion('mcqs')}
                  className="px-2 py-1 text-xs text-slate-500"
                >
                  {mobileSection === 'mcqs' ? 'Hide' : 'Show'}
                </button>
              </div>
              {mobileSection === 'mcqs' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5 pt-2 pb-1 pl-3 border-l border-slate-200">
                  {[...mcqCoreSubjects, ...mcqScienceSubjects].map((subj) => (
                    <Link
                      key={subj.href}
                      href={subj.href}
                      onClick={() => setMobileOpen(false)}
                      className="py-1 text-[13px] text-slate-600 hover:text-slate-950"
                    >
                      {subj.name}
                    </Link>
                  ))}
                  <Link
                    href="/quizzes/aptitude"
                    onClick={() => setMobileOpen(false)}
                    className="py-1 text-[13px] font-medium text-emerald-800"
                  >
                    Aptitude Test (43 Topics) →
                  </Link>
                </div>
              )}
            </div>

            <div className="py-2">
              <div className="flex items-center justify-between">
                <Link
                  href="/mock-tests"
                  onClick={() => setMobileOpen(false)}
                  className="py-1.5 font-medium text-slate-900"
                >
                  Mock Exams
                </Link>
                <button
                  type="button"
                  onClick={() => toggleMobileAccordion('mocks')}
                  className="px-2 py-1 text-xs text-slate-500"
                >
                  {mobileSection === 'mocks' ? 'Hide' : 'Show'}
                </button>
              </div>
              {mobileSection === 'mocks' && (
                <div className="grid grid-cols-1 gap-y-1.5 pt-2 pb-1 pl-3 border-l border-slate-200">
                  {mockTestsSubPages.map((m) => (
                    <Link
                      key={m.href}
                      href={m.href}
                      onClick={() => setMobileOpen(false)}
                      className="py-1 text-[13px] text-slate-600 hover:text-slate-950"
                    >
                      {m.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <div className="py-2">
              <div className="flex items-center justify-between">
                <Link
                  href="/jobs"
                  onClick={() => setMobileOpen(false)}
                  className="py-1.5 font-medium text-slate-900"
                >
                  Jobs, Past Papers &amp; News
                </Link>
                <button
                  type="button"
                  onClick={() => toggleMobileAccordion('jobs')}
                  className="px-2 py-1 text-xs text-slate-500"
                >
                  {mobileSection === 'jobs' ? 'Hide' : 'Show'}
                </button>
              </div>
              {mobileSection === 'jobs' && (
                <div className="grid grid-cols-1 gap-y-1.5 pt-2 pb-1 pl-3 border-l border-slate-200">
                  {jobsResourcesSubPages.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className="py-1 text-[13px] text-slate-600 hover:text-slate-950"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </nav>

          {/* Mobile Account Row */}
          <div className="pt-4 mt-2 border-t border-slate-200">
            {user ? (
              <div className="flex items-center justify-between text-[13px]">
                <Link
                  href={isAdmin ? '/admin/dashboard' : '/my-account'}
                  onClick={() => setMobileOpen(false)}
                  className="font-medium text-slate-900"
                >
                  {user.name} ({isAdmin ? 'Admin' : 'Account'})
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="text-slate-500 hover:text-slate-950"
                >
                  {t('nav.logout')}
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 h-9 inline-flex items-center justify-center rounded-md border border-slate-300 text-[13px] font-medium text-slate-800"
                >
                  {t('nav.login')}
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 h-9 inline-flex items-center justify-center rounded-md bg-slate-900 text-white text-[13px] font-medium"
                >
                  {t('nav.register')}
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;

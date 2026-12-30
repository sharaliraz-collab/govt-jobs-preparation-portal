'use client';

import React from 'react';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';

const Footer = () => {
  const { t, i18n } = useTranslation();
  const isUr = i18n.language === 'ur';

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-white border-t border-slate-200 text-slate-600 mt-20 text-sm" role="contentinfo">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
        {/* Portal Info */}
        <div className="lg:col-span-5 space-y-3">
          <h3 className={`font-semibold text-slate-950 text-[15.5px] tracking-tight ${isUr ? 'font-urdu' : ''}`}>
            {t('nav.title')}
          </h3>
          <p className="text-[13.5px] text-slate-500 leading-relaxed max-w-sm">
            Pakistan government job listings, downloadable past papers, official digital employee
            forms, and subject-wise MCQ question banks.
          </p>
        </div>

        {/* Sections */}
        <div className="lg:col-span-2">
          <h4 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400 mb-3">
            Preparation
          </h4>
          <ul className="space-y-2 text-[13px]">
            {[
              { href: '/quizzes', label: 'MCQ Subjects' },
              { href: '/quizzes/aptitude', label: 'Aptitude Test' },
              { href: '/mock-tests', label: 'Mock Exams' },
              { href: '/materials', label: 'Past Papers' },
            ].map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="text-slate-600 hover:text-slate-950 transition-colors">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Official Services */}
        <div className="lg:col-span-3">
          <h4 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400 mb-3">
            Official Tools &amp; Jobs
          </h4>
          <ul className="space-y-2 text-[13px]">
            {[
              { href: '/forms/birth-registration', label: 'Birth Registration Form (NADRA)' },
              { href: '/forms/pension-papers', label: 'Pension Papers (16 A4 PDF)' },
              { href: '/forms/fo2', label: 'FO-2 Payroll Form (PAY02)' },
              { href: '/employees-corner', label: "Employees' Corner" },
              { href: '/jobs', label: 'Government Jobs' },
              { href: '/forms', label: 'All Forms & Challans' },
            ].map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="text-slate-600 hover:text-slate-950 transition-colors">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Reference */}
        <div className="lg:col-span-2">
          <h4 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400 mb-3">
            Portal
          </h4>
          <ul className="space-y-2 text-[13px]">
            {[
              { href: '/about', label: 'About' },
              { href: '/contact', label: 'Contact' },
              { href: '/privacy-policy', label: 'Privacy Policy' },
              { href: '/terms', label: 'Terms' },
              { href: '/admin/login', label: 'Admin Sign In' },
            ].map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="text-slate-600 hover:text-slate-950 transition-colors">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Bottom Copyright Line */}
      <div className="border-t border-slate-200 py-5">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-[12px] text-slate-500">
          <p>© {new Date().getFullYear()} GovtJobs.pk. Compiled for public candidate and employee reference.</p>
          <div className="flex items-center gap-5">
            <Link href="/disclaimer" className="hover:text-slate-950 transition-colors">
              Disclaimer
            </Link>
            <button
              type="button"
              onClick={scrollToTop}
              className="text-slate-700 hover:text-slate-950 font-medium transition-colors"
            >
              Back to top ↑
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

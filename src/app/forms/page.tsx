'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import axios from 'axios';
import FormCard from '@/components/FormCard';
import Loader from '@/components/Loader';
import { SectionShareBar } from '@/components/ShareButtons';
import { IFormDoc } from '@/lib/types';

const DIGITAL_STUDIOS = [
  {
    meta: 'NADRA / Union Council · English & Urdu · A4 Server PDF',
    title: 'Computerized Birth Registration Application Form',
    desc: 'Interactive bilingual NADRA / Union Council birth registration form (درخواست فارم برائے کمپیوٹرائزڈ پیدائش رجسٹریشن) with 15-box CNIC cells, attestation block, and instant A4 PDF download.',
    href: '/forms/birth-registration',
    cta: 'Open Birth Registration Form →',
    blinking: true,
  },
  {
    meta: 'Form 3 (Pen.) & A.T.C.5 · 16 A4 Pages · Server PDF',
    title: 'Government Pension Papers Studio',
    desc: 'Fill particulars once to compute qualifying service, gross/net pension, commutation lump sum, all 8 DDO/HOD certificates, Sindh Consolidated Certificate, Descriptive Roll, and A.T.C.5 Last-Pay Certificate.',
    href: '/forms/pension-papers',
    cta: 'Open Pension Studio →',
    blinking: false,
  },
  {
    meta: 'PIFRA / SAP · FORM: PAY02 · A4 Landscape · Server PDF',
    title: 'FO-2 Payroll System Amendment Form',
    desc: 'Single employee payroll entry with exact boxed DDO cost center, 8-digit personnel number, salary start/stop indicators, wage types, and right-aligned Rupees.',
    href: '/forms/fo2',
    cta: 'Open FO-2 Studio →',
    blinking: false,
  },
  {
    meta: 'Government of Sindh · Online Registration Portal',
    title: 'Sindh Solar Energy Program',
    desc: 'Submit your eligibility details online for the Sindh Solar Energy Program and receive an instant application acknowledgment slip.',
    href: '/forms/sindh-solar',
    cta: 'Open Application Portal →',
    blinking: false,
  },
];

export default function FormsPage() {
  const { t, i18n } = useTranslation();
  const isUr = i18n.language === 'ur';

  const [forms, setForms] = useState<IFormDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('');
  const [search, setSearch] = useState('');

  const categories = ['Admission', 'Scholarship', 'Verification', 'Application', 'General'];

  useEffect(() => {
    fetchForms();
  }, [category]);

  const fetchForms = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (category) params.append('category', category);
      if (search.trim()) params.append('search', search.trim());

      const res = await axios.get(`/api/forms?${params.toString()}`);
      setForms(res.data);
    } catch (err) {
      console.error('Error loading forms:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchForms();
  };

  return (
    <div className="max-w-6xl mx-auto px-5 sm:px-8 py-10 sm:py-12 space-y-12">
      {/* Page Header */}
      <div className="max-w-2xl">
        <p className="text-[11.5px] font-semibold uppercase tracking-[0.14em] text-emerald-800">
          Official Documents
        </p>
        <h1 className={`mt-2 text-2xl sm:text-3xl font-semibold tracking-tight text-slate-950 ${isUr ? 'font-urdu' : ''}`}>
          {t('forms.title')}
        </h1>
        <p className="mt-2 text-[14.5px] text-slate-600 leading-relaxed">
          {t('forms.subtitle')}
        </p>
      </div>

      {/* Interactive Digital Form Studios */}
      <section aria-label="Interactive Digital Forms">
        <h2 className="text-[11.5px] font-semibold uppercase tracking-[0.14em] text-slate-400 mb-4">
          Interactive Fill &amp; Download Studios
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 border-t border-l border-slate-200">
          {DIGITAL_STUDIOS.map((studio) => (
            <Link
              key={studio.href}
              href={studio.href}
              className="group border-r border-b border-slate-200 p-6 flex flex-col hover:bg-slate-50/70 transition-colors"
            >
              <div className="flex items-center gap-2 flex-wrap">
                {studio.blinking && <span className="form-new-blink">New</span>}
                <span className="text-[11.5px] font-medium text-slate-500">{studio.meta}</span>
              </div>
              <h3 className="mt-2.5 text-[17px] font-semibold text-slate-950 group-hover:text-emerald-800 transition-colors">
                {studio.title}
              </h3>
              <p className="mt-2 text-[13.5px] text-slate-600 leading-relaxed">{studio.desc}</p>
              <span className="mt-auto pt-5 text-[13.5px] font-medium text-emerald-800">
                {studio.cta}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Downloadable Forms & Challans Directory */}
      <section className="space-y-6" aria-label="Downloadable forms and challans">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-950">Downloadable Forms &amp; Challans</h2>
            <p className="text-[13.5px] text-slate-500 mt-0.5">
              Search application forms, verification documents, and fee challan slips.
            </p>
          </div>
        </div>

        <form
          onSubmit={handleSearchSubmit}
          className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pb-2"
        >
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search form title or challan slip..."
            className="flex-1 h-10 px-3.5 text-sm border border-slate-300 rounded-md bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-slate-950"
          />

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            aria-label="Filter by category"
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
        ) : forms.length === 0 ? (
          <div className="py-12 text-center border-t border-b border-slate-200">
            <p className="text-sm text-slate-500">{t('forms.noForms')}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {forms.map((item) => (
              <FormCard key={item._id} form={item} />
            ))}
          </div>
        )}
      </section>

      <SectionShareBar
        path="/forms"
        title="Official Government Application Forms, Pension Papers & FO-2 Studio"
        description="Fill and download official government forms, bank challans, Pension Papers, and FO-2 payroll sheets."
      />
    </div>
  );
}

'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import axios from 'axios';
import JobCard from '@/components/JobCard';
import Loader from '@/components/Loader';
import { SectionShareBar } from '@/components/ShareButtons';
import { IJob } from '@/lib/types';

export const dynamic = 'force-dynamic';

function JobsContent() {
  const { t, i18n } = useTranslation();
  const searchParams = useSearchParams();
  const router = useRouter();
  const isUr = i18n.language === 'ur';

  const [jobs, setJobs] = useState<IJob[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [location, setLocation] = useState(searchParams.get('location') || '');
  const [status, setStatus] = useState(searchParams.get('status') || '');

  const categories = ['Federal', 'Provincial', 'Education', 'Police', 'Health', 'Revenue', 'Judiciary', 'General'];
  const locations = ['Islamabad', 'Punjab', 'Sindh', 'Khyber Pakhtunkhwa', 'Balochistan', 'Gilgit-Baltistan', 'AJ&K'];

  useEffect(() => {
    fetchJobs();
  }, [searchParams]);

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const queryStr = searchParams.toString();
      const res = await axios.get(`/api/jobs?${queryStr}`);
      setJobs(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error('Error fetching jobs:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleApplyFilters = (e?: React.FormEvent) => {
    e?.preventDefault();
    const params = new URLSearchParams();
    if (search.trim()) params.set('search', search.trim());
    if (category) params.set('category', category);
    if (location) params.set('location', location);
    if (status) params.set('status', status);
    router.push(`/jobs?${params.toString()}`);
  };

  const handleClearFilters = () => {
    setSearch('');
    setCategory('');
    setLocation('');
    setStatus('');
    router.push('/jobs');
  };

  return (
    <div className="max-w-6xl mx-auto px-5 sm:px-8 py-10 sm:py-12 space-y-10">
      {/* Header */}
      <div className="max-w-2xl">
        <p className="text-[11.5px] font-semibold uppercase tracking-[0.14em] text-emerald-800">
          Public Sector Vacancies
        </p>
        <h1 className={`mt-2 text-2xl sm:text-3xl font-semibold tracking-tight text-slate-950 ${isUr ? 'font-urdu' : ''}`}>
          {t('jobs.title')}
        </h1>
        <p className="mt-2 text-[14.5px] text-slate-600 leading-relaxed">
          {t('jobs.subtitle')}
        </p>
      </div>

      {/* Filter Bar */}
      <form onSubmit={handleApplyFilters} className="border-y border-slate-200 py-5 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search job title or department..."
            className="h-10 px-3.5 text-sm border border-slate-300 rounded-md bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-slate-950"
          />

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            aria-label="Filter by category"
            className="h-10 px-3 text-sm border border-slate-300 rounded-md bg-white text-slate-900 focus:outline-none focus:border-slate-950"
          >
            <option value="">{t('jobs.filterCategory')}</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>

          <select
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            aria-label="Filter by location"
            className="h-10 px-3 text-sm border border-slate-300 rounded-md bg-white text-slate-900 focus:outline-none focus:border-slate-950"
          >
            <option value="">{t('jobs.filterLocation')}</option>
            {locations.map((loc) => (
              <option key={loc} value={loc}>{loc}</option>
            ))}
          </select>

          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            aria-label="Filter by status"
            className="h-10 px-3 text-sm border border-slate-300 rounded-md bg-white text-slate-900 focus:outline-none focus:border-slate-950"
          >
            <option value="">{t('jobs.filterStatus')}</option>
            <option value="open">{t('jobs.statusOpen')}</option>
            <option value="closing_soon">{t('jobs.statusClosing')}</option>
            <option value="closed">{t('jobs.statusClosed')}</option>
          </select>
        </div>

        <div className="flex items-center justify-end gap-3 pt-1">
          <button
            type="button"
            onClick={handleClearFilters}
            className="text-[13px] font-medium text-slate-500 hover:text-slate-950 transition-colors"
          >
            {t('common.clearFilters')}
          </button>
          <button
            type="submit"
            className="h-9 px-4 rounded-md bg-slate-950 hover:bg-slate-800 text-white text-[13px] font-medium transition-colors"
          >
            Apply filters
          </button>
        </div>
      </form>

      {/* Jobs Grid */}
      {loading ? (
        <Loader />
      ) : jobs.length === 0 ? (
        <div className="py-12 text-center border-b border-slate-200 space-y-3">
          <p className="text-sm text-slate-600">{t('jobs.noJobs')}</p>
          <button
            type="button"
            onClick={handleClearFilters}
            className="text-sm font-medium text-emerald-800 hover:underline underline-offset-4"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {jobs.map((job) => (
            <JobCard key={job._id} job={job} />
          ))}
        </div>
      )}

      <SectionShareBar
        path="/jobs"
        title="Pakistan Government Jobs 2026 — FPSC, PPSC, SPSC, STS & Federal Vacancies"
        description="Verified federal and provincial government job announcements with deadlines."
      />
    </div>
  );
}

export default function JobsPage() {
  return (
    <Suspense fallback={<Loader />}>
      <JobsContent />
    </Suspense>
  );
}

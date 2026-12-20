'use client';

import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import axios from 'axios';
import MaterialCard from '@/components/MaterialCard';
import Loader from '@/components/Loader';
import { SectionShareBar } from '@/components/ShareButtons';
import { IMaterial } from '@/lib/types';

export default function MaterialsPage() {
  const { t, i18n } = useTranslation();
  const isUr = i18n.language === 'ur';

  const [materials, setMaterials] = useState<IMaterial[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [subject, setSubject] = useState('');

  const subjects = [
    'General Knowledge',
    'English Grammar',
    'Islamiat',
    'Pakistan Studies',
    'Computer Science',
    'Mathematics & Intelligence',
    'Everyday Science',
    'Current Affairs',
  ];

  useEffect(() => {
    fetchMaterials();
  }, [subject]);

  const fetchMaterials = async (customSearch = search) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (customSearch.trim()) params.append('search', customSearch.trim());
      if (subject) params.append('subject', subject);

      const res = await axios.get(`/api/materials?${params.toString()}`);
      setMaterials(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error('Error loading test materials:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchMaterials(search);
  };

  const handleClear = () => {
    setSearch('');
    setSubject('');
    fetchMaterials('');
  };

  return (
    <div className="max-w-6xl mx-auto px-5 sm:px-8 py-10 sm:py-12 space-y-10">
      <div className="max-w-2xl">
        <p className="text-[11.5px] font-semibold uppercase tracking-[0.14em] text-emerald-800">
          Study Archive
        </p>
        <h1 className={`mt-2 text-2xl sm:text-3xl font-semibold tracking-tight text-slate-950 ${isUr ? 'font-urdu' : ''}`}>
          {t('materials.title')}
        </h1>
        <p className="mt-2 text-[14.5px] text-slate-600 leading-relaxed">
          {t('materials.subtitle')}
        </p>
      </div>

      {/* Filter Bar */}
      <form
        onSubmit={handleSearchSubmit}
        className="border-y border-slate-200 py-5 flex flex-col md:flex-row items-stretch md:items-center gap-3"
      >
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search past paper or syllabus title..."
          className="flex-1 h-10 px-3.5 text-sm border border-slate-300 rounded-md bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-slate-950"
        />

        <select
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          aria-label="Filter by subject"
          className="md:w-64 h-10 px-3 text-sm border border-slate-300 rounded-md bg-white text-slate-900 focus:outline-none focus:border-slate-950"
        >
          <option value="">{t('materials.filterSubject')}</option>
          {subjects.map((sub) => (
            <option key={sub} value={sub}>{sub}</option>
          ))}
        </select>

        <div className="flex items-center gap-3 justify-end">
          <button
            type="button"
            onClick={handleClear}
            className="text-[13px] font-medium text-slate-500 hover:text-slate-950 transition-colors"
          >
            Reset
          </button>
          <button
            type="submit"
            className="h-10 px-5 rounded-md bg-slate-950 hover:bg-slate-800 text-white text-sm font-medium transition-colors"
          >
            Search
          </button>
        </div>
      </form>

      {loading ? (
        <Loader />
      ) : materials.length === 0 ? (
        <div className="py-12 text-center border-b border-slate-200">
          <p className="text-sm text-slate-500">{t('materials.noMaterials')}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {materials.map((item) => (
            <MaterialCard key={item._id} material={item} />
          ))}
        </div>
      )}

      <SectionShareBar
        path="/materials"
        title="Solved Past Papers & Syllabus PDFs — FPSC, PPSC, SPSC & NTS"
        description="Download solved past papers, exam syllabi, and subject study notes."
      />
    </div>
  );
}

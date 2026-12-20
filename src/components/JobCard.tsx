'use client';

import React from 'react';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/context/AuthContext';
import axios from 'axios';
import { IJob } from '@/lib/types';
import { QuickShareButton } from './ShareButtons';

interface JobCardProps {
  job: IJob;
  onSaveToggle?: (jobId: string) => void;
}

const JobCard: React.FC<JobCardProps> = ({ job, onSaveToggle }) => {
  const { t, i18n } = useTranslation();
  const { user, token, toggleSaveJobInState } = useAuth();
  const isUr = i18n.language === 'ur';

  const isSaved = user?.savedJobs?.some((id: any) =>
    typeof id === 'string' ? id === job._id : id._id === job._id
  );

  const handleSave = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      alert('Please sign in to save jobs to your account.');
      return;
    }

    try {
      await axios.post(
        `/api/jobs/${job._id}/save`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toggleSaveJobInState(job._id);
      if (onSaveToggle) onSaveToggle(job._id);
    } catch (err) {
      console.error('Error saving job:', err);
    }
  };

  const title = isUr && job.titleUr ? job.titleUr : job.titleEn;
  const description = isUr && job.descriptionUr ? job.descriptionUr : job.descriptionEn;
  const deadlineFormatted = job.deadline
    ? new Date(job.deadline).toLocaleDateString(isUr ? 'ur-PK' : 'en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : 'N/A';

  const statusText =
    job.status === 'closing_soon'
      ? 'Closing soon'
      : job.status === 'closed'
      ? 'Closed'
      : 'Open';

  const statusClass =
    job.status === 'closing_soon'
      ? 'text-amber-700'
      : job.status === 'closed'
      ? 'text-slate-400'
      : 'text-emerald-800';

  return (
    <article
      className="bg-white border border-slate-200 hover:border-slate-300 rounded-lg p-5 flex flex-col justify-between transition-colors"
      id={`job-card-${job._id}`}
    >
      <div>
        <div className="flex items-center justify-between gap-2 text-[12px] mb-3">
          <div className="flex items-center gap-2 min-w-0">
            <span className={`font-semibold ${statusClass}`}>{statusText}</span>
            {job.category && (
              <>
                <span className="text-slate-300">·</span>
                <span className="text-slate-500 truncate">{job.category}</span>
              </>
            )}
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <QuickShareButton
              path={`/jobs/${job._id}`}
              title={`${title} — ${job.department}`}
              description={`${job.department} (${job.location}) · Apply before ${deadlineFormatted}`}
            />
            <button
              type="button"
              onClick={handleSave}
              className={`text-[12px] font-medium transition-colors ${
                isSaved ? 'text-emerald-800' : 'text-slate-500 hover:text-slate-950'
              }`}
            >
              {isSaved ? 'Saved' : 'Save'}
            </button>
          </div>
        </div>

        {job.adFile && (
          <Link
            href={`/jobs/${job._id}`}
            className="block mb-3.5 overflow-hidden rounded border border-slate-200 bg-slate-50"
          >
            <div className="aspect-[16/9] w-full overflow-hidden">
              <img
                src={
                  job.adFile.startsWith('/uploads') || job.adFile.startsWith('http')
                    ? job.adFile
                    : `/uploads/${job.adFile}`
                }
                alt={`${title} advertisement`}
                className="w-full h-full object-cover object-top"
                onError={(e) => {
                  (e.target as HTMLElement).parentElement!.style.display = 'none';
                }}
              />
            </div>
          </Link>
        )}

        <Link href={`/jobs/${job._id}`} className="block group">
          <h3
            className={`text-[16px] font-semibold text-slate-950 group-hover:text-emerald-800 transition-colors line-clamp-2 ${
              isUr ? 'font-urdu' : ''
            }`}
          >
            {title}
          </h3>
        </Link>

        <p className="mt-1.5 text-[13px] text-slate-500">
          {[job.department, job.location, job.vacancies > 0 ? `${job.vacancies} posts` : '']
            .filter(Boolean)
            .join(' · ')}
        </p>

        {description && (
          <p className="mt-2.5 text-[13px] text-slate-600 line-clamp-2 leading-relaxed">
            {description}
          </p>
        )}
      </div>

      <div className="mt-5 pt-3.5 border-t border-slate-100 flex items-center justify-between gap-2 text-[12.5px]">
        <span className="text-slate-500 tabular-nums">
          {t('jobs.deadline')}: {deadlineFormatted}
        </span>
        <Link
          href={`/jobs/${job._id}`}
          className="font-medium text-emerald-800 hover:underline underline-offset-4 shrink-0"
          id={`apply-btn-${job._id}`}
        >
          {t('jobs.applyDetails')} →
        </Link>
      </div>
    </article>
  );
};

export default JobCard;

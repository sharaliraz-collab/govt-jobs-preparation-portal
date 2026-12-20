'use client';

import React from 'react';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { INews } from '@/lib/types';
import { QuickShareButton } from './ShareButtons';

interface NewsCardProps {
  news: INews;
}

const NewsCard: React.FC<NewsCardProps> = ({ news }) => {
  const { t, i18n } = useTranslation();
  const isUr = i18n.language === 'ur';

  const title = isUr && news.titleUr ? news.titleUr : news.titleEn;
  const body = isUr && news.bodyUr ? news.bodyUr : news.bodyEn;
  const dateFormatted = new Date(
    news.publishedAt || news.createdAt || Date.now()
  ).toLocaleDateString(isUr ? 'ur-PK' : 'en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  return (
    <article
      className="bg-white border border-slate-200 hover:border-slate-300 rounded-lg p-5 flex flex-col justify-between transition-colors"
      id={`news-card-${news._id}`}
    >
      <div>
        <div className="flex items-center justify-between gap-2 text-[12px] text-slate-500 mb-2.5">
          <div className="flex items-center gap-2">
            <span>{news.category}</span>
            {news.pinned && (
              <>
                <span className="text-slate-300">·</span>
                <span className="text-emerald-800 font-medium">{t('news.pinned')}</span>
              </>
            )}
          </div>
          <QuickShareButton
            path={`/news/${news._id}`}
            title={title}
            description={body?.slice(0, 140)}
          />
        </div>

        <Link href={`/news/${news._id}`} className="block group">
          <h3
            className={`text-[16px] font-semibold text-slate-950 group-hover:text-emerald-800 transition-colors line-clamp-2 ${
              isUr ? 'font-urdu' : ''
            }`}
          >
            {title}
          </h3>
        </Link>

        {body && (
          <p className="text-[13.5px] text-slate-600 mt-2 line-clamp-3 leading-relaxed">
            {body}
          </p>
        )}
      </div>

      <div className="mt-5 pt-3.5 border-t border-slate-100 flex items-center justify-between text-[12.5px]">
        <span className="text-slate-400 tabular-nums">{dateFormatted}</span>
        <Link
          href={`/news/${news._id}`}
          className="font-medium text-emerald-800 hover:underline underline-offset-4"
        >
          {t('news.readMore')} →
        </Link>
      </div>
    </article>
  );
};

export default NewsCard;

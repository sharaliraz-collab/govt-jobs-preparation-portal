'use client';

import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { IFormDoc } from '@/lib/types';
import PdfViewerModal from './PdfViewerModal';
import { QuickShareButton } from './ShareButtons';

interface FormCardProps {
  form: IFormDoc;
}

const FormCard: React.FC<FormCardProps> = ({ form }) => {
  const { t, i18n } = useTranslation();
  const [downloadCount, setDownloadCount] = useState(form.downloadCount || 0);
  const [previewOpen, setPreviewOpen] = useState(false);
  const isUr = i18n.language === 'ur';

  const title = isUr && form.titleUr ? form.titleUr : form.titleEn;
  const description = isUr && form.descriptionUr ? form.descriptionUr : form.descriptionEn;

  const handleDownload = () => {
    setDownloadCount((prev) => prev + 1);
    if (form.file.startsWith('/uploads') || form.file.startsWith('http')) {
      window.open(form.file, '_blank');
    } else {
      window.open(`/api/forms/${form._id || form.id}/download`, '_blank');
    }
  };

  return (
    <>
      <div
        className="bg-white border border-slate-200 hover:border-slate-300 rounded-lg p-5 flex flex-col justify-between transition-colors"
        id={`form-card-${form._id || form.id}`}
      >
        <div>
          <div className="flex items-center justify-between gap-2 text-[12px] text-slate-500 mb-2.5">
            <span>{form.category}</span>
            <div className="flex items-center gap-3">
              <span className="tabular-nums text-slate-400">{downloadCount} downloads</span>
              <QuickShareButton
                path={`/forms?search=${encodeURIComponent(title)}`}
                title={`${title} — Official ${form.category} Form`}
                description={description || `Download official ${title} PDF document on GovtJobs.pk.`}
              />
            </div>
          </div>

          <h3 className={`text-[15.5px] font-semibold text-slate-950 line-clamp-2 ${isUr ? 'font-urdu' : ''}`}>
            {title}
          </h3>

          {description && (
            <p className="text-[13px] text-slate-600 mt-2 line-clamp-2 leading-relaxed">
              {description}
            </p>
          )}
        </div>

        <div className="mt-5 pt-3.5 border-t border-slate-100 flex items-center justify-between gap-3 text-[13px]">
          <button
            type="button"
            onClick={() => setPreviewOpen(true)}
            className="font-medium text-slate-600 hover:text-slate-950 transition-colors"
          >
            Preview
          </button>

          <button
            type="button"
            onClick={handleDownload}
            aria-label={`Download ${title}`}
            className="font-medium text-emerald-800 hover:underline underline-offset-4"
            id={`download-btn-${form._id || form.id}`}
          >
            {t('forms.downloadForm')} →
          </button>
        </div>
      </div>

      <PdfViewerModal
        fileUrl={form.file}
        title={title}
        isOpen={previewOpen}
        onClose={() => setPreviewOpen(false)}
      />
    </>
  );
};

export default FormCard;

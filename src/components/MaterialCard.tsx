'use client';

import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { IMaterial } from '@/lib/types';
import PdfViewerModal from './PdfViewerModal';
import { QuickShareButton } from './ShareButtons';

interface MaterialCardProps {
  material: IMaterial;
}

const MaterialCard: React.FC<MaterialCardProps> = ({ material }) => {
  const { t, i18n } = useTranslation();
  const [downloadCount, setDownloadCount] = useState(material.downloadCount || 0);
  const [previewOpen, setPreviewOpen] = useState(false);
  const isUr = i18n.language === 'ur';

  const title = isUr && material.titleUr ? material.titleUr : material.titleEn;
  const description = isUr && material.descriptionUr ? material.descriptionUr : material.descriptionEn;

  const handleDownload = () => {
    setDownloadCount((prev) => prev + 1);
    if (material.file.startsWith('/uploads') || material.file.startsWith('http')) {
      window.open(material.file, '_blank');
    } else {
      window.open(`/api/materials/${material._id || material.id}/download`, '_blank');
    }
  };

  return (
    <>
      <div
        className="bg-white border border-slate-200 hover:border-slate-300 rounded-lg p-5 flex flex-col justify-between transition-colors"
        id={`material-card-${material._id || material.id}`}
      >
        <div>
          <div className="flex items-center justify-between gap-2 text-[12px] text-slate-500 mb-2.5">
            <span>{material.subject}</span>
            <div className="flex items-center gap-3">
              <span className="tabular-nums text-slate-400">{downloadCount} downloads</span>
              <QuickShareButton
                path={`/materials?search=${encodeURIComponent(title)}`}
                title={`${title} — ${material.subject} Past Paper`}
                description={description || `Download ${title} PDF on GovtJobs.pk.`}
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
            id={`download-btn-${material._id || material.id}`}
          >
            {t('materials.downloadPdf')} →
          </button>
        </div>
      </div>

      <PdfViewerModal
        fileUrl={material.file}
        title={title}
        isOpen={previewOpen}
        onClose={() => setPreviewOpen(false)}
      />
    </>
  );
};

export default MaterialCard;

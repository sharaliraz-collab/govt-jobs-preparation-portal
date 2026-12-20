'use client';

import React, { Suspense, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import Loader from '@/components/Loader';
import { SectionShareBar } from '@/components/ShareButtons';
import { downloadOfficialFormPdf } from '@/lib/pdf/clientPdfDownload';

export const dynamic = 'force-dynamic';

function EmployeesCornerContent() {
  const searchParams = useSearchParams();
  const { i18n } = useTranslation();
  const isUr = i18n.language === 'ur';

  const activeTab = searchParams.get('tab') || 'notifications';
  const [downloadingId, setDownloadingId] = useState<number | null>(null);
  const [downloadErr, setDownloadErr] = useState('');

  const handleDownloadOfficialPdf = async (
    id: number,
    formType: 'fo1' | 'fo2',
    payload: Record<string, unknown>
  ) => {
    setDownloadErr('');
    setDownloadingId(id);
    try {
      await downloadOfficialFormPdf({ formType, data: payload });
    } catch (err) {
      setDownloadErr(err instanceof Error ? err.message : 'Could not download PDF from server.');
    } finally {
      setDownloadingId(null);
    }
  };

  const subPages = [
    { id: 'notifications', labelEn: 'Notifications', labelUr: 'نوٹیفیکیشنز' },
    { id: 'fo1', labelEn: 'FO-1', labelUr: 'ایف او 1' },
    { id: 'fo2', labelEn: 'FO-2', labelUr: 'ایف او 2' },
    { id: 'fo3', labelEn: 'FO-3', labelUr: 'ایف او 3' },
    { id: 'forms', labelEn: 'Departmental Forms', labelUr: 'فارم' },
    { id: 'subsidies', labelEn: 'Welfare & Subsidies', labelUr: 'سرمایہ کاری و مراعات' },
  ];

  const sampleNotifications = [
    { id: 1, titleEn: 'Revised Pay Scale & Ad-hoc Relief Allowance 2026 Notification', titleUr: 'ترمیم شدہ پے سکیل اور ایڈہاک ریلیف الائونس 2026 نوٹیفکیشن', date: '2026-07-20', ref: 'No. F.1(2)Imp/2026', cat: 'Pay & Allowances' },
    { id: 2, titleEn: 'Transfer & Posting Orders of Executive Engineers (BPS-18)', titleUr: 'ایگزیکٹو انجینئرز کی تبادلے اور تعیناتی کے احکامات', date: '2026-07-18', ref: 'No. SO(Estt)849/2026', cat: 'Transfer' },
    { id: 3, titleEn: 'Annual Confidential Report (ACR) Completion Schedule 2026', titleUr: 'سالانہ خفیہ رپورٹ (ACR) کی تکمیل کا شیڈول 2026', date: '2026-07-15', ref: 'No. 4/12/ACR/2026', cat: 'General' },
  ];

  const sampleFO1 = [
    { id: 101, titleEn: 'FO1 Guidelines: Field Office Seniority Register 2026', titleUr: 'ایف او 1 رہنما اصول: فیلڈ آفس سینیارٹی رجسٹر', date: '2026-06-10', ref: 'FO1-SEC-2026/01' },
    { id: 102, titleEn: 'FO1 Circular: Gazetted Officers Duty Roster & Attendance Verification', titleUr: 'ایف او 1 سرکولر: گزیٹڈ افسران کی حاضری کی تصدیق', date: '2026-05-22', ref: 'FO1-SEC-2026/08' },
  ];

  const sampleFO2 = [
    { id: 201, titleEn: 'FO2 Regulation: Efficiency & Discipline (E&D) Hearing Procedures', titleUr: 'ایف او 2 ضوابط: کارکردگی اور نظم و ضبط کا طریقہ کار', date: '2026-06-14', ref: 'FO2-ED-2026/12' },
    { id: 202, titleEn: 'FO2 Standing Order: Official Travel & Daily Allowance (TA/DA) Claims', titleUr: 'ایف او 2 آرڈر: سرکاری سفر اور روزانہ الائونس کلیمز', date: '2026-04-30', ref: 'FO2-FIN-2026/04' },
  ];

  const sampleFO3 = [
    { id: 301, titleEn: 'FO3 Manual: General Provident Fund (GPF) Advance Rules & Commutation', titleUr: 'ایف او 3 مینول: جنرل پراویڈنٹ فنڈ قوانین', date: '2026-05-04', ref: 'FO3-GPF-2026/09' },
    { id: 302, titleEn: 'FO3 Guidelines: Pension Gratuity Computation & Direct Bank Transfer', titleUr: 'ایف او 3 ہدایات: پنشن کی ڈائریکٹ بینک منتقلی', date: '2026-03-19', ref: 'FO3-PEN-2026/15' },
  ];

  const sampleForms = [
    { id: 401, titleEn: 'Government Employee Medical Reimbursement Claim Form (Form Med-4)', titleUr: 'سرکاری ملازمین میڈیکل بل کلیم فارم', size: '1.2 MB', cat: 'Medical' },
    { id: 402, titleEn: 'Earned Leave & Casual Leave Application Form (Form L-12)', titleUr: 'رخصت کی درخواست کا فارم', size: '450 KB', cat: 'Leave' },
    { id: 403, titleEn: 'GPF Loan & House Building Advance Application (Form HBA-1)', titleUr: 'جی پی فنڈ ایڈوانس درخواست فارم', size: '890 KB', cat: 'Loans' },
  ];

  const sampleSubsidies = [
    { id: 501, titleEn: 'Federal Employees Housing Authority (FEGHS) Apartment Allotment Scheme', titleUr: 'وفاقی ملازمین ہاؤسنگ اتھارٹی فلیٹ الاٹمنٹ سکیم', status: 'Applications Open', budget: 'Up to 30% Subsidy' },
    { id: 502, titleEn: 'Utility Stores Relief Package for Govt Servants (BPS 1-16)', titleUr: 'سرکاری ملازمین کے لیے یوٹیلیٹی سٹورز ریلیف پیکیج', status: 'Active', budget: 'Monthly Subsidy' },
    { id: 503, titleEn: 'Benevolent Fund Higher Education Scholarship Grant 2026', titleUr: 'بنیولنٹ فنڈ اعلٰی تعلیمی وظائف گرائینٹ 2026', status: 'Open for Children', budget: 'PKR 50,000 / year' },
  ];

  return (
    <div className="max-w-6xl mx-auto px-5 sm:px-8 py-10 sm:py-12 space-y-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="max-w-2xl">
          <p className="text-[11.5px] font-semibold uppercase tracking-[0.14em] text-emerald-800">
            Civil Services Desk
          </p>
          <h1 className={`mt-2 text-2xl sm:text-3xl font-semibold tracking-tight text-slate-950 ${isUr ? 'font-urdu' : ''}`}>
            {isUr ? 'ایمپلائز کارنر' : "Employees' Corner"}
          </h1>
          <p className="mt-2 text-[14.5px] text-slate-600 leading-relaxed">
            Service circulars, pay scale notices, official FO-1 / FO-2 / FO-3 documents, Pension
            Papers, and employee welfare programs.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Link
            href="/forms/pension-papers"
            className="h-9 inline-flex items-center px-4 rounded-md bg-slate-950 hover:bg-slate-800 text-white text-[13px] font-medium transition-colors"
          >
            Pension Papers (16 A4)
          </Link>
          <Link
            href="/forms/fo2"
            className="h-9 inline-flex items-center px-4 rounded-md border border-slate-300 hover:border-slate-950 text-slate-900 text-[13px] font-medium transition-colors"
          >
            FO-2 (PAY02) Form
          </Link>
        </div>
      </div>

      {/* Underline Tab Bar */}
      <nav className="flex items-center gap-6 overflow-x-auto no-scrollbar border-b border-slate-200 text-[13.5px] font-medium" aria-label="Employees corner sections">
        {subPages.map((item) => {
          const isActive = activeTab === item.id;
          const label = isUr ? item.labelUr : item.labelEn;
          return (
            <Link
              key={item.id}
              href={`/employees-corner?tab=${item.id}`}
              className={`pb-3 -mb-px border-b-2 whitespace-nowrap transition-colors ${
                isActive
                  ? 'border-slate-950 text-slate-950 font-semibold'
                  : 'border-transparent text-slate-500 hover:text-slate-950'
              }`}
            >
              <span className={isUr ? 'font-urdu' : ''}>{label}</span>
            </Link>
          );
        })}
      </nav>

      {downloadErr && (
        <div className="p-3.5 rounded-md bg-rose-50 border border-rose-200 text-sm text-rose-800">
          {downloadErr}
        </div>
      )}

      {/* Active Tab Content */}
      <section className="space-y-6">
        {activeTab === 'notifications' && (
          <div className="divide-y divide-slate-200 border-t border-b border-slate-200">
            {sampleNotifications.map((n) => (
              <div key={n.id} className="py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1 min-w-0">
                  <p className="text-[12px] text-slate-500">
                    {n.cat} · <span className="font-mono">{n.ref}</span> · {n.date}
                  </p>
                  <h2 className={`text-[15.5px] font-medium text-slate-950 ${isUr ? 'font-urdu' : ''}`}>
                    {isUr ? n.titleUr : n.titleEn}
                  </h2>
                </div>
                <span className="text-[13px] font-medium text-slate-500 shrink-0">Reference Circular</span>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'fo1' && (
          <div className="divide-y divide-slate-200 border-t border-b border-slate-200">
            {sampleFO1.map((item) => (
              <div key={item.id} className="py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1 min-w-0">
                  <p className="text-[12px] text-slate-500">
                    <span className="font-mono">{item.ref}</span> · {item.date}
                  </p>
                  <h2 className={`text-[15.5px] font-medium text-slate-950 ${isUr ? 'font-urdu' : ''}`}>
                    {isUr ? item.titleUr : item.titleEn}
                  </h2>
                </div>
                <button
                  type="button"
                  disabled={downloadingId === item.id}
                  onClick={() =>
                    handleDownloadOfficialPdf(item.id, 'fo1', {
                      title: item.titleEn,
                      refNo: item.ref,
                      date: item.date,
                      remarks: 'Official FO-1 (PAY01) blank field office entry sheet generated on GovtJobs.pk',
                    })
                  }
                  className="h-9 px-4 rounded-md bg-emerald-800 hover:bg-emerald-900 text-white text-[13px] font-medium disabled:opacity-60 transition-colors shrink-0"
                >
                  {downloadingId === item.id ? 'Generating PDF...' : 'Download FO-1 PDF'}
                </button>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'fo2' && (
          <div className="space-y-6">
            <div className="p-5 rounded-md border border-slate-200 bg-slate-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-[15.5px] font-semibold text-slate-950">
                  FO-2 (FORM: PAY02) Interactive Studio
                </h2>
                <p className="text-[13.5px] text-slate-600 mt-0.5">
                  Fill DDO cost center, personnel number, wage types, and download exact A4 Landscape PDF.
                </p>
              </div>
              <Link
                href="/forms/fo2"
                className="h-9 inline-flex items-center px-4 rounded-md bg-slate-950 hover:bg-slate-800 text-white text-[13px] font-medium transition-colors shrink-0"
              >
                Open FO-2 Studio →
              </Link>
            </div>

            <div className="divide-y divide-slate-200 border-t border-b border-slate-200">
              {sampleFO2.map((item) => (
                <div key={item.id} className="py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1 min-w-0">
                    <p className="text-[12px] text-slate-500">
                      <span className="font-mono">{item.ref}</span> · {item.date}
                    </p>
                    <h3 className={`text-[15.5px] font-medium text-slate-950 ${isUr ? 'font-urdu' : ''}`}>
                      {isUr ? item.titleUr : item.titleEn}
                    </h3>
                  </div>
                  <button
                    type="button"
                    disabled={downloadingId === item.id}
                    onClick={() =>
                      handleDownloadOfficialPdf(item.id, 'fo2', {
                        officeOf: item.titleEn.toUpperCase(),
                      })
                    }
                    className="h-9 px-4 rounded-md bg-emerald-800 hover:bg-emerald-900 text-white text-[13px] font-medium disabled:opacity-60 transition-colors shrink-0"
                  >
                    {downloadingId === item.id ? 'Generating PDF...' : 'Download FO-2 PDF'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'fo3' && (
          <div className="divide-y divide-slate-200 border-t border-b border-slate-200">
            {sampleFO3.map((item) => (
              <div key={item.id} className="py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1 min-w-0">
                  <p className="text-[12px] text-slate-500">
                    <span className="font-mono">{item.ref}</span> · {item.date}
                  </p>
                  <h2 className={`text-[15.5px] font-medium text-slate-950 ${isUr ? 'font-urdu' : ''}`}>
                    {isUr ? item.titleUr : item.titleEn}
                  </h2>
                </div>
                <Link
                  href="/forms/pension-papers"
                  className="text-[13px] font-medium text-emerald-800 hover:underline underline-offset-4 shrink-0"
                >
                  Open Pension Papers →
                </Link>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'forms' && (
          <div className="divide-y divide-slate-200 border-t border-b border-slate-200">
            {sampleForms.map((f) => (
              <div key={f.id} className="py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1 min-w-0">
                  <p className="text-[12px] text-slate-500">
                    {f.cat} · PDF ({f.size})
                  </p>
                  <h2 className={`text-[15.5px] font-medium text-slate-950 ${isUr ? 'font-urdu' : ''}`}>
                    {isUr ? f.titleUr : f.titleEn}
                  </h2>
                </div>
                <Link
                  href="/forms"
                  className="text-[13px] font-medium text-emerald-800 hover:underline underline-offset-4 shrink-0"
                >
                  View in Forms →
                </Link>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'subsidies' && (
          <div className="grid grid-cols-1 md:grid-cols-3 border-t border-l border-slate-200">
            {sampleSubsidies.map((sub) => (
              <div key={sub.id} className="border-r border-b border-slate-200 p-6 flex flex-col justify-between">
                <div>
                  <span className="text-[11.5px] font-medium text-emerald-800">{sub.status}</span>
                  <h2 className={`mt-2 text-[16px] font-semibold text-slate-950 ${isUr ? 'font-urdu' : ''}`}>
                    {isUr ? sub.titleUr : sub.titleEn}
                  </h2>
                </div>
                <p className="mt-5 pt-3 border-t border-slate-100 text-[13px] font-medium text-slate-600">
                  {sub.budget}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      <SectionShareBar
        path={`/employees-corner?tab=${activeTab}`}
        title="Employees' Corner — Official Circulars, FO-1, FO-2, FO-3 & Welfare Schemes"
        description="Official service desk for civil servants and pensioners on GovtJobs.pk."
      />
    </div>
  );
}

export default function EmployeesCornerPage() {
  return (
    <Suspense fallback={<Loader />}>
      <EmployeesCornerContent />
    </Suspense>
  );
}

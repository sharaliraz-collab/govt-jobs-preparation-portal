'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import {
  BIRTH_DISABILITY_OPTIONS,
  BIRTH_PROVINCE_HEADERS,
  BirthRegistrationFormData,
  SAMPLE_BIRTH_REGISTRATION_DATA,
  createBlankBirthRegistrationData,
  sanitizeBirthRegistrationData,
} from '@/lib/birthRegistrationEngine';
import { downloadOfficialFormPdf } from '@/lib/pdf/clientPdfDownload';

const DRAFT_STORAGE_KEY = 'govtjobs_birth_registration_draft_v1';

type BoxFieldKey =
  | 'applicantCnic'
  | 'fatherCnic'
  | 'motherCnic'
  | 'grandFatherCnic'
  | 'dateOfBirth'
  | 'attesterCnic'
  | 'officeRegBoxes';

interface CharacterBoxesProps {
  field: BoxFieldKey;
  values: string[];
  length: number;
  kind?: 'cnic' | 'dob' | 'raw';
  onChangeBoxes: (field: BoxFieldKey, next: string[]) => void;
  ariaLabel: string;
}

function CharacterBoxes({
  field,
  values,
  length,
  kind = 'raw',
  onChangeBoxes,
  ariaLabel,
}: CharacterBoxesProps) {
  const refs = useRef<Array<HTMLInputElement | null>>([]);

  const dashPositions =
    kind === 'cnic' ? [5, 13] : kind === 'dob' ? [2, 5] : [];

  const handleInput = (idx: number, rawVal: string) => {
    const ch = Array.from(rawVal).slice(-1)[0] ?? '';
    const next = [...values];

    // If user types a digit directly on a CNIC/DOB dash slot, place '-' and advance digit to next box
    if (ch && ch !== '-' && dashPositions.includes(idx) && idx + 1 < length) {
      next[idx] = '-';
      next[idx + 1] = ch;
      onChangeBoxes(field, next);
      const after = idx + 2;
      if (after < length) {
        refs.current[after]?.focus();
      }
      return;
    }

    next[idx] = ch;

    // Auto-insert separator dash right after completing digit group (5th/13th on CNIC, 2nd/5th on DOB)
    if (ch && dashPositions.includes(idx + 1) && idx + 2 < length) {
      if (!next[idx + 1]) next[idx + 1] = '-';
      onChangeBoxes(field, next);
      refs.current[idx + 2]?.focus();
      return;
    }

    onChangeBoxes(field, next);
    if (ch && idx + 1 < length) {
      refs.current[idx + 1]?.focus();
    }
  };

  const handleKeyDown = (idx: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !values[idx] && idx > 0) {
      e.preventDefault();
      refs.current[idx - 1]?.focus();
    } else if (e.key === 'ArrowLeft' && idx > 0) {
      e.preventDefault();
      refs.current[idx - 1]?.focus();
    } else if (e.key === 'ArrowRight' && idx + 1 < length) {
      e.preventDefault();
      refs.current[idx + 1]?.focus();
    }
  };

  const handlePaste = (idx: number, e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    let pasted = e.clipboardData.getData('text').trim();
    if (!pasted) return;

    if (idx === 0 && kind === 'cnic' && /^\d{13}$/.test(pasted)) {
      pasted = `${pasted.slice(0, 5)}-${pasted.slice(5, 12)}-${pasted.slice(12, 13)}`;
    } else if (idx === 0 && kind === 'dob' && /^\d{8}$/.test(pasted)) {
      pasted = `${pasted.slice(0, 2)}-${pasted.slice(2, 4)}-${pasted.slice(4, 8)}`;
    }

    const chars = Array.from(pasted);
    const next = [...values];
    let cursor = idx;
    for (const c of chars) {
      if (cursor >= length) break;
      next[cursor] = c;
      cursor++;
    }
    onChangeBoxes(field, next);
    refs.current[Math.min(cursor, length - 1)]?.focus();
  };

  return (
    <span className="br-boxes" role="group" aria-label={ariaLabel}>
      {Array.from({ length }, (_, i) => {
        const isDashHint = dashPositions.includes(i);
        return (
          <input
            key={i}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="text"
            maxLength={1}
            placeholder={isDashHint ? '-' : ''}
            value={values[i] ?? ''}
            onChange={(e) => handleInput(i, e.target.value)}
            onKeyDown={(e) => handleKeyDown(i, e)}
            onPaste={(e) => handlePaste(i, e)}
            aria-label={`${ariaLabel} box ${i + 1}`}
          />
        );
      })}
    </span>
  );
}

interface PrintTickProps {
  checked: boolean;
  onClick: () => void;
  children: React.ReactNode;
}

function PrintTick({ checked, onClick, children }: PrintTickProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      role="checkbox"
      aria-checked={checked}
      className="br-tick-btn"
    >
      <span className="br-tick-box" aria-hidden="true">
        {checked ? '✓' : ''}
      </span>
      <span>{children}</span>
    </button>
  );
}

export default function BirthRegistrationFormPage() {
  const [data, setData] = useState<BirthRegistrationFormData>(() =>
    createBlankBirthRegistrationData()
  );
  const [hydrated, setHydrated] = useState(false);
  const [clearArmed, setClearArmed] = useState(false);
  const [pdfLoading, setPdfLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [sheetZoom, setSheetZoom] = useState(1);

  const stageRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(DRAFT_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        setData(sanitizeBirthRegistrationData(parsed));
      }
    } catch {
      /* ignore */
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(data));
    } catch {
      /* ignore */
    }
  }, [data, hydrated]);

  useEffect(() => {
    const computeZoom = () => {
      const avail = stageRef.current?.clientWidth || window.innerWidth;
      setSheetZoom(Math.min(1, Math.max(0.38, (avail - 20) / 810)));
    };
    computeZoom();
    window.addEventListener('resize', computeZoom);
    return () => window.removeEventListener('resize', computeZoom);
  }, []);

  const updateText = useCallback(
    <K extends keyof BirthRegistrationFormData>(
      key: K,
      value: BirthRegistrationFormData[K]
    ) => {
      setClearArmed(false);
      setData((prev) => ({ ...prev, [key]: value }));
    },
    []
  );

  const updateBoxes = useCallback((field: BoxFieldKey, next: string[]) => {
    setClearArmed(false);
    setData((prev) => ({ ...prev, [field]: next }));
  }, []);

  const toggleDisability = (option: string) => {
    setClearArmed(false);
    setData((prev) => {
      const exists = prev.disability.includes(option);
      if (exists) {
        return {
          ...prev,
          disability: prev.disability.filter((x) => x !== option),
        };
      }
      if (option === 'No') {
        return { ...prev, disability: ['No'] };
      }
      return {
        ...prev,
        disability: [...prev.disability.filter((x) => x !== 'No'), option],
      };
    });
  };

  const handleClear = () => {
    if (!clearArmed) {
      setClearArmed(true);
      return;
    }
    setData(createBlankBirthRegistrationData());
    setClearArmed(false);
    setErrorMsg('');
    try {
      window.localStorage.removeItem(DRAFT_STORAGE_KEY);
    } catch {
      /* ignore */
    }
  };

  const handleLoadSample = () => {
    setClearArmed(false);
    setErrorMsg('');
    setData({
      ...SAMPLE_BIRTH_REGISTRATION_DATA,
      applicantCnic: [...SAMPLE_BIRTH_REGISTRATION_DATA.applicantCnic],
      fatherCnic: [...SAMPLE_BIRTH_REGISTRATION_DATA.fatherCnic],
      motherCnic: [...SAMPLE_BIRTH_REGISTRATION_DATA.motherCnic],
      grandFatherCnic: [...SAMPLE_BIRTH_REGISTRATION_DATA.grandFatherCnic],
      dateOfBirth: [...SAMPLE_BIRTH_REGISTRATION_DATA.dateOfBirth],
      attesterCnic: [...SAMPLE_BIRTH_REGISTRATION_DATA.attesterCnic],
      officeRegBoxes: [...SAMPLE_BIRTH_REGISTRATION_DATA.officeRegBoxes],
      disability: [...SAMPLE_BIRTH_REGISTRATION_DATA.disability],
    });
  };

  const handleDownloadPdf = async () => {
    setErrorMsg('');
    setPdfLoading(true);
    try {
      await downloadOfficialFormPdf({
        formType: 'birth-registration',
        data,
        fallbackFilename: 'NADRA-Birth-Registration-Form-GovtJobs-pk.pdf',
      });
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Could not generate PDF on server. Please try again.'
      );
    } finally {
      setPdfLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#d8dce0] pb-16">
      <style jsx global>{`
        @font-face {
          font-family: 'Jameel Noori Nastaleeq';
          src: local('Jameel Noori Nastaleeq'),
               local('Jameel Noori Nastaleeq Regular'),
               url('/fonts/JameelNooriNastaleeq.woff2') format('woff2');
          font-weight: 400 700;
          font-style: normal;
          font-display: swap;
        }
        @font-face {
          font-family: 'Courier Prime';
          src: local('Courier Prime Bold Italic'),
               url('/fonts/CourierPrime-BoldItalic.woff2') format('woff2');
          font-weight: 700;
          font-style: italic;
          font-display: swap;
        }

        /* ─── Authentic Offset-Printed A4 Paper Sheet ─── */
        #birth-reg-sheet {
          width: 794px;
          min-height: 1122px;
          margin: 0 auto;
          background: #ffffff;
          color: #000000;
          padding: 20px 26px 18px;
          font-family: 'Times New Roman', Georgia, serif;
          box-sizing: border-box;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.16);
          border: 1px solid #94a3b8;
        }
        #birth-reg-sheet * {
          box-sizing: border-box;
        }
        #birth-reg-sheet .br-paper-frame {
          border: 1.4px solid #000000;
          padding: 12px 16px 12px;
        }

        /* ─── Authentic Jameel Noori Nastaleeq Urdu Typography ─── */
        #birth-reg-sheet .br-u {
          font-family: 'Jameel Noori Nastaleeq', 'Noto Nastaliq Urdu', serif;
          direction: rtl;
          line-height: 1.7;
          letter-spacing: 0;
        }

        /* ─── Printed Official Masthead ─── */
        #birth-reg-sheet .br-top {
          text-align: center;
          border-bottom: 2.4px double #000000;
          padding-bottom: 6px;
          margin-bottom: 6px;
        }
        #birth-reg-sheet .br-disclaimer {
          display: block;
          font-family: 'Times New Roman', Georgia, serif;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.03em;
          text-transform: uppercase;
          border-bottom: 0.8px solid #000000;
          padding-bottom: 4px;
          margin-bottom: 5px;
        }
        #birth-reg-sheet .br-org {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
        }
        #birth-reg-sheet .br-nadra-seal {
          border: 1.2px solid #000000;
          padding: 3px 9px;
          text-align: center;
          font-family: 'Times New Roman', Georgia, serif;
          font-weight: 700;
          line-height: 1.15;
          flex-shrink: 0;
        }
        #birth-reg-sheet .br-nadra-seal .n-top {
          display: block;
          font-size: 14px;
          letter-spacing: 0.08em;
        }
        #birth-reg-sheet .br-nadra-seal .n-bot {
          display: block;
          font-size: 10px;
          letter-spacing: 0.12em;
          border-top: 0.8px solid #000000;
          margin-top: 2px;
          padding-top: 1px;
        }
        #birth-reg-sheet .br-top h1 {
          font-size: 24px;
          font-weight: 700;
          margin: 0;
          line-height: 1.45;
        }
        #birth-reg-sheet .br-govt-ur {
          font-size: 16.5px;
          font-weight: 700;
          flex-shrink: 0;
        }
        #birth-reg-sheet .br-sub-ur {
          font-size: 14px;
          margin: 2px 0 0;
          line-height: 1.55;
        }

        /* ─── Aligned Bilingual Form Rows ─── */
        #birth-reg-sheet .br-r {
          display: flex;
          align-items: center;
          gap: 8px;
          min-height: 33px;
        }
        #birth-reg-sheet .br-en {
          width: 152px;
          font-family: 'Times New Roman', Georgia, serif;
          font-size: 12px;
          font-weight: 700;
          color: #000000;
          text-align: left;
          white-space: nowrap;
          flex-shrink: 0;
        }
        #birth-reg-sheet .br-mid {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          font-size: 12.5px;
          min-width: 0;
        }
        #birth-reg-sheet .br-ur {
          width: 196px;
          font-size: 15.5px;
          font-weight: 400;
          color: #000000;
          text-align: right;
          white-space: nowrap;
          flex-shrink: 0;
        }

        /* ─── Bold Italic Typewriter Filled Inputs & Character Boxes ─── */
        #birth-reg-sheet input.br-line {
          border: 0;
          border-bottom: 1px solid #000000;
          background: transparent;
          font-family: 'Courier Prime', 'Courier New', Courier, 'Jameel Noori Nastaleeq', monospace;
          font-size: 13.5px;
          font-weight: 700;
          font-style: italic;
          letter-spacing: 0.02em;
          color: #000000;
          width: 100%;
          min-width: 0;
          padding: 1px 4px 2px;
          border-radius: 0;
        }
        #birth-reg-sheet input.br-line:focus,
        #birth-reg-sheet .br-boxes input:focus {
          background: #fef9c3;
          outline: 0;
        }
        #birth-reg-sheet .br-boxes {
          display: inline-flex;
          direction: ltr;
        }
        #birth-reg-sheet .br-boxes input {
          width: 24px;
          height: 25px;
          border: 1.1px solid #000000;
          border-right: 0;
          border-radius: 0;
          background: transparent;
          color: #000000;
          text-align: center;
          font-family: 'Courier Prime', 'Courier New', Courier, monospace;
          font-size: 14.5px;
          font-weight: 700;
          font-style: italic;
          padding: 0;
        }
        #birth-reg-sheet .br-boxes input::placeholder {
          color: #94a3b8;
          font-style: normal;
          font-weight: 400;
        }
        #birth-reg-sheet .br-boxes input:last-child {
          border-right: 1.1px solid #000000;
        }

        /* ─── Printed Paper Square Check-Boxes (No Web Radio Circles) ─── */
        #birth-reg-sheet .br-tick-btn {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          background: transparent;
          border: 0;
          padding: 0;
          margin: 0;
          cursor: pointer;
          color: #000000;
          font-family: 'Times New Roman', Georgia, serif;
          font-size: 12.5px;
          font-weight: 700;
        }
        #birth-reg-sheet .br-tick-box {
          width: 15px;
          height: 15px;
          border: 1.2px solid #000000;
          background: #ffffff;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          font-family: 'Courier Prime', 'Courier New', Courier, monospace;
          font-size: 13px;
          font-weight: 700;
          font-style: italic;
          line-height: 1;
          flex-shrink: 0;
        }

        /* ─── Address 3-Column Sub-Row (Union Council / Tehsil / District) ─── */
        #birth-reg-sheet .br-addr-cols {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 10px;
          padding: 2px 0 3px;
          align-items: center;
        }
        #birth-reg-sheet .br-addr-cell {
          display: flex;
          align-items: center;
          gap: 5px;
          min-width: 0;
        }
        #birth-reg-sheet .br-addr-lbl-en {
          font-family: 'Times New Roman', Georgia, serif;
          font-size: 11.5px;
          font-weight: 700;
          white-space: nowrap;
        }
        #birth-reg-sheet .br-addr-lbl-ur {
          font-size: 14.5px;
          white-space: nowrap;
        }

        /* ─── Attestation Table Box ─── */
        #birth-reg-sheet .br-att {
          border: 1.2px solid #000000;
          margin-top: 6px;
          font-size: 14.5px;
        }
        #birth-reg-sheet .br-att > div {
          border-bottom: 1px solid #000000;
          padding: 2px 8px;
        }
        #birth-reg-sheet .br-att > div:last-child {
          border-bottom: 0;
        }
        #birth-reg-sheet .br-split {
          display: flex;
          direction: rtl;
          align-items: center;
          gap: 8px;
        }

        /* ─── Office Use Section ─── */
        #birth-reg-sheet .br-office-head {
          display: flex;
          align-items: center;
          gap: 10px;
          margin: 7px 0 3px;
        }
        #birth-reg-sheet .br-office-head::before,
        #birth-reg-sheet .br-office-head::after {
          content: '';
          flex: 1;
          border-top: 1px dashed #000000;
        }
        #birth-reg-sheet h2.br-office-h2 {
          font-size: 17px;
          font-weight: 700;
          margin: 0;
          line-height: 1.4;
        }
      `}</style>

      {/* Studio Top Control Bar */}
      <div className="bg-white border-b border-slate-200 sticky top-16 z-30">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/forms"
              className="text-[13px] font-medium text-slate-600 hover:text-slate-950 shrink-0"
            >
              ← Forms
            </Link>
            <span className="text-slate-300">|</span>
            <div className="min-w-0">
              <p className="text-[13.5px] font-semibold text-slate-950 truncate">
                NADRA Computerized Birth Registration Form
              </p>
              <p className="text-[11.5px] text-slate-500 hidden sm:block">
                Jameel Noori Nastaleeq Urdu · Bold-Italic Typewriter Fill · 1-Page Official A4 PDF
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={data.govtHeaderUr}
              onChange={(e) => updateText('govtHeaderUr', e.target.value)}
              aria-label="Province / Government header"
              className="h-9 px-2.5 rounded-md border border-slate-300 bg-white text-[12.5px] text-slate-800 focus:outline-none focus:border-slate-950"
            >
              {BIRTH_PROVINCE_HEADERS.map((p) => (
                <option key={p.ur} value={p.ur}>
                  {p.label}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={handleLoadSample}
              className="h-9 px-3 rounded-md border border-slate-300 bg-white hover:border-slate-950 text-[12.5px] font-medium text-slate-700 transition-colors"
            >
              Sample Printout
            </button>

            <button
              type="button"
              onClick={handleClear}
              className={`h-9 px-3 rounded-md border text-[12.5px] font-medium transition-colors ${
                clearArmed
                  ? 'border-rose-600 bg-rose-50 text-rose-800'
                  : 'border-slate-300 bg-white hover:border-slate-950 text-slate-700'
              }`}
            >
              {clearArmed ? 'Tap again to clear' : 'Clear form'}
            </button>

            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={pdfLoading}
              className="h-9 px-4 rounded-md bg-emerald-800 hover:bg-emerald-900 disabled:opacity-60 text-white text-[13px] font-medium transition-colors"
            >
              {pdfLoading ? 'Generating A4 PDF...' : 'Download Official A4 PDF'}
            </button>
          </div>
        </div>

        {errorMsg && (
          <div className="max-w-6xl mx-auto px-4 sm:px-8 pb-3">
            <p className="px-3 py-2 rounded border border-rose-200 bg-rose-50 text-xs text-rose-800">
              {errorMsg}
            </p>
          </div>
        )}
      </div>

      {/* Realistic Printed A4 Sheet Canvas */}
      <div ref={stageRef} className="max-w-6xl mx-auto px-2 sm:px-6 pt-5 overflow-x-auto">
        <form
          id="birth-reg-sheet"
          autoComplete="off"
          onSubmit={(e) => e.preventDefault()}
          style={{ zoom: sheetZoom } as React.CSSProperties}
        >
          <div className="br-paper-frame">
            {/* Official Masthead */}
            <div className="br-top">
              <span className="br-disclaimer">
                THIS FORM IS FOR OFFICE RECORD ONLY AND WILL NOT BE USED AS BIRTH REGISTRATION
                CERTIFICATE
              </span>
              <div className="br-org">
                <div className="br-nadra-seal">
                  <span className="n-top">NADRA</span>
                  <span className="n-bot">PAKISTAN</span>
                </div>
                <h1 className="br-u">درخواست فارم برائے، کمپیوٹرائزڈ پیدائش رجسٹریشن</h1>
                <span className="br-u br-govt-ur">{data.govtHeaderUr}</span>
              </div>
              <p className="br-u br-sub-ur">
                کمپیوٹرائزڈ پیدائش رجسٹریشن کے حصول کے لئے درج ذیل فارم پُر کر کے متعلقہ یونین کونسل
                سے رابطہ کریں
              </p>
            </div>

            {/* 19 Numbered Bilingual Form Items */}
            <div>
              {/* 1. Applicant Name */}
              <div className="br-r">
                <div className="br-en">1. Applicant Name</div>
                <div className="br-mid">
                  <input
                    type="text"
                    dir="auto"
                    className="br-line"
                    value={data.applicantName}
                    onChange={(e) => updateText('applicantName', e.target.value)}
                    aria-label="Applicant Name"
                  />
                </div>
                <div className="br-ur br-u">1: درخواست دہندہ کا نام</div>
              </div>

              {/* 2. Applicant CNIC No. */}
              <div className="br-r">
                <div className="br-en">2. Applicant CNIC No.</div>
                <div className="br-mid">
                  <CharacterBoxes
                    field="applicantCnic"
                    values={data.applicantCnic}
                    length={15}
                    kind="cnic"
                    onChangeBoxes={updateBoxes}
                    ariaLabel="Applicant CNIC"
                  />
                </div>
                <div className="br-ur br-u">2: درخواست دہندہ کا شناختی کارڈ نمبر</div>
              </div>

              {/* 3. Child Name */}
              <div className="br-r">
                <div className="br-en">3. Child Name</div>
                <div className="br-mid">
                  <input
                    type="text"
                    dir="auto"
                    className="br-line"
                    value={data.childName}
                    onChange={(e) => updateText('childName', e.target.value)}
                    aria-label="Child Name"
                  />
                </div>
                <div className="br-ur br-u">3: بچے کا نام</div>
              </div>

              {/* 4. Relationship with Child (distinct from Religion!) */}
              <div className="br-r">
                <div className="br-en">4. Relationship with Child</div>
                <div className="br-mid">
                  <input
                    type="text"
                    dir="auto"
                    className="br-line"
                    value={data.relation}
                    onChange={(e) => updateText('relation', e.target.value)}
                    aria-label="Relationship with child"
                  />
                </div>
                <div className="br-ur br-u">4: بچے کا درخواست دہندہ سے رشتہ</div>
              </div>

              {/* 5. Gender */}
              <div className="br-r">
                <div className="br-en">5. Gender</div>
                <div className="br-mid" style={{ gap: '24px' }}>
                  {(['Male مرد', 'Female عورت'] as const).map((opt) => {
                    const [enLbl, urLbl] = opt.split(' ');
                    return (
                      <PrintTick
                        key={opt}
                        checked={data.gender === opt}
                        onClick={() => updateText('gender', data.gender === opt ? '' : opt)}
                      >
                        {enLbl}{' '}
                        <span className="br-u" style={{ fontSize: '15px', fontWeight: 400 }}>
                          {urLbl}
                        </span>
                      </PrintTick>
                    );
                  })}
                </div>
                <div className="br-ur br-u">5: جنس</div>
              </div>

              {/* 6. Religion */}
              <div className="br-r">
                <div className="br-en">6. Religion</div>
                <div className="br-mid">
                  <input
                    type="text"
                    dir="auto"
                    className="br-line"
                    value={data.religion}
                    onChange={(e) => updateText('religion', e.target.value)}
                    aria-label="Religion"
                  />
                </div>
                <div className="br-ur br-u">6: مذہب</div>
              </div>

              {/* 7. Father Name */}
              <div className="br-r">
                <div className="br-en">7. Father Name</div>
                <div className="br-mid">
                  <input
                    type="text"
                    dir="auto"
                    className="br-line"
                    value={data.fatherName}
                    onChange={(e) => updateText('fatherName', e.target.value)}
                    aria-label="Father Name"
                  />
                </div>
                <div className="br-ur br-u">7: والد کا نام</div>
              </div>

              {/* 8. Father CNIC No. */}
              <div className="br-r">
                <div className="br-en">8. Father CNIC No.</div>
                <div className="br-mid">
                  <CharacterBoxes
                    field="fatherCnic"
                    values={data.fatherCnic}
                    length={15}
                    kind="cnic"
                    onChangeBoxes={updateBoxes}
                    ariaLabel="Father CNIC"
                  />
                </div>
                <div className="br-ur br-u">8: والد کا شناختی کارڈ نمبر</div>
              </div>

              {/* 9. Mother Name */}
              <div className="br-r">
                <div className="br-en">9. Mother Name</div>
                <div className="br-mid">
                  <input
                    type="text"
                    dir="auto"
                    className="br-line"
                    value={data.motherName}
                    onChange={(e) => updateText('motherName', e.target.value)}
                    aria-label="Mother Name"
                  />
                </div>
                <div className="br-ur br-u">9: والدہ کا نام</div>
              </div>

              {/* 10. Mother CNIC No. */}
              <div className="br-r">
                <div className="br-en">10. Mother CNIC No.</div>
                <div className="br-mid">
                  <CharacterBoxes
                    field="motherCnic"
                    values={data.motherCnic}
                    length={15}
                    kind="cnic"
                    onChangeBoxes={updateBoxes}
                    ariaLabel="Mother CNIC"
                  />
                </div>
                <div className="br-ur br-u">10: والدہ کا شناختی کارڈ نمبر</div>
              </div>

              {/* 11. Grand Father Name */}
              <div className="br-r">
                <div className="br-en">11. Grand Father Name</div>
                <div className="br-mid">
                  <input
                    type="text"
                    dir="auto"
                    className="br-line"
                    value={data.grandFatherName}
                    onChange={(e) => updateText('grandFatherName', e.target.value)}
                    aria-label="Grand Father Name"
                  />
                </div>
                <div className="br-ur br-u">11: دادا کا نام</div>
              </div>

              {/* 12. Grand Father CNIC */}
              <div className="br-r">
                <div className="br-en">12. Grand Father CNIC</div>
                <div className="br-mid">
                  <CharacterBoxes
                    field="grandFatherCnic"
                    values={data.grandFatherCnic}
                    length={15}
                    kind="cnic"
                    onChangeBoxes={updateBoxes}
                    ariaLabel="Grand Father CNIC"
                  />
                </div>
                <div className="br-ur br-u">12: دادا کا شناختی کارڈ نمبر</div>
              </div>

              {/* 13. District of Birth */}
              <div className="br-r">
                <div className="br-en">13. District of Birth</div>
                <div className="br-mid">
                  <input
                    type="text"
                    dir="auto"
                    className="br-line"
                    value={data.districtOfBirth}
                    onChange={(e) => updateText('districtOfBirth', e.target.value)}
                    aria-label="District of Birth"
                  />
                </div>
                <div className="br-ur br-u">13: پیدائش کا ضلع</div>
              </div>

              {/* 14. Date of Birth & Vaccination */}
              <div className="br-r">
                <div className="br-en">14. Date of Birth</div>
                <div className="br-mid" style={{ justifyContent: 'space-between', gap: '8px' }}>
                  <CharacterBoxes
                    field="dateOfBirth"
                    values={data.dateOfBirth}
                    length={10}
                    kind="dob"
                    onChangeBoxes={updateBoxes}
                    ariaLabel="Date of Birth"
                  />
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '11.5px', fontWeight: 700 }}>Vaccinated:</span>
                    {(['Yes', 'No'] as const).map((opt) => (
                      <PrintTick
                        key={opt}
                        checked={data.vaccinated === opt}
                        onClick={() => updateText('vaccinated', data.vaccinated === opt ? '' : opt)}
                      >
                        {opt}
                      </PrintTick>
                    ))}
                  </span>
                </div>
                <div className="br-ur br-u">14: تاریخ پیدائش / حفاظتی ٹیکے</div>
              </div>

              {/* 15. Place of Birth */}
              <div className="br-r">
                <div className="br-en">15. Place of Birth</div>
                <div className="br-mid" style={{ gap: '18px' }}>
                  {(
                    [
                      { val: 'ہسپتال', en: 'Hospital' },
                      { val: 'گھر', en: 'Home' },
                      { val: 'ہیلتھ سنٹر', en: 'Health Center' },
                    ] as const
                  ).map((item) => (
                    <PrintTick
                      key={item.val}
                      checked={data.placeOfBirth === item.val}
                      onClick={() =>
                        updateText(
                          'placeOfBirth',
                          data.placeOfBirth === item.val ? '' : item.val
                        )
                      }
                    >
                      {item.en}{' '}
                      <span className="br-u" style={{ fontSize: '15px', fontWeight: 400 }}>
                        {item.val}
                      </span>
                    </PrintTick>
                  ))}
                </div>
                <div className="br-ur br-u">15: جائے پیدائش</div>
              </div>

              {/* 16. Doctor / Midwife Name */}
              <div className="br-r">
                <div className="br-en">16. Doctor / Midwife</div>
                <div className="br-mid">
                  <input
                    type="text"
                    dir="auto"
                    className="br-line"
                    value={data.doctorMidwifeName}
                    onChange={(e) => updateText('doctorMidwifeName', e.target.value)}
                    aria-label="Doctor or Midwife Name"
                  />
                </div>
                <div className="br-ur br-u">16: ڈاکٹر / دائی کا نام</div>
              </div>

              {/* 17. Disability */}
              <div className="br-r">
                <div className="br-en">17. Disability</div>
                <div className="br-mid">
                  <span
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: '9px',
                      justifyContent: 'center',
                    }}
                  >
                    {BIRTH_DISABILITY_OPTIONS.map((opt) => (
                      <PrintTick
                        key={opt}
                        checked={data.disability.includes(opt)}
                        onClick={() => toggleDisability(opt)}
                      >
                        <span style={{ fontSize: '11.5px' }}>{opt}</span>
                      </PrintTick>
                    ))}
                  </span>
                </div>
                <div className="br-ur br-u">17: معذوری</div>
              </div>

              {/* 18. Address + 3-Column Sub-Row (Union Council | Tehsil | District) */}
              <div className="br-r">
                <div className="br-en">18. Address</div>
                <div className="br-mid">
                  <input
                    type="text"
                    dir="auto"
                    className="br-line"
                    value={data.address}
                    onChange={(e) => updateText('address', e.target.value)}
                    aria-label="Street Address"
                  />
                </div>
                <div className="br-ur br-u">18: مکمل پتہ</div>
              </div>

              <div className="br-addr-cols">
                <div className="br-addr-cell">
                  <span className="br-addr-lbl-en">Union Council:</span>
                  <input
                    type="text"
                    dir="auto"
                    className="br-line"
                    value={data.unionCouncil}
                    onChange={(e) => updateText('unionCouncil', e.target.value)}
                    aria-label="Union Council"
                  />
                  <span className="br-u br-addr-lbl-ur">یونین کونسل</span>
                </div>
                <div className="br-addr-cell">
                  <span className="br-addr-lbl-en">Tehsil:</span>
                  <input
                    type="text"
                    dir="auto"
                    className="br-line"
                    value={data.tehsil}
                    onChange={(e) => updateText('tehsil', e.target.value)}
                    aria-label="Tehsil"
                  />
                  <span className="br-u br-addr-lbl-ur">تحصیل</span>
                </div>
                <div className="br-addr-cell">
                  <span className="br-addr-lbl-en">District:</span>
                  <input
                    type="text"
                    dir="auto"
                    className="br-line"
                    value={data.district}
                    onChange={(e) => updateText('district', e.target.value)}
                    aria-label="District"
                  />
                  <span className="br-u br-addr-lbl-ur">ضلع</span>
                </div>
              </div>

              {/* 19. Applicant Signature / Thumb & Date */}
              <div className="br-r">
                <div className="br-en">19. Signature / Thumb</div>
                <div className="br-mid" style={{ gap: '10px' }}>
                  <input
                    type="text"
                    dir="auto"
                    className="br-line"
                    style={{ flex: 1 }}
                    value={data.signatureThumb}
                    onChange={(e) => updateText('signatureThumb', e.target.value)}
                    aria-label="Applicant Signature or Thumb"
                  />
                  <span
                    style={{
                      fontFamily: "'Times New Roman', Georgia, serif",
                      fontSize: '12px',
                      fontWeight: 700,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    Date:
                  </span>
                  <input
                    type="text"
                    dir="auto"
                    className="br-line"
                    style={{ width: '110px' }}
                    value={data.formDate}
                    onChange={(e) => updateText('formDate', e.target.value)}
                    aria-label="Application Date"
                  />
                  <span className="br-u" style={{ fontSize: '15px', whiteSpace: 'nowrap' }}>
                    تاریخ
                  </span>
                </div>
                <div className="br-ur br-u">19: دستخط / نشان انگوٹھا درخواست دہندہ</div>
              </div>
            </div>

            {/* Attestation Box */}
            <div className="br-att br-u">
              <div>
                گزیٹیڈ افسران اس فارم کو تصدیق کر سکتے ہیں۔ عوام کے منتخب نمائندے اور نمبردار صرف
                اپنے حلقے یا گاؤں کے افراد کی تصدیق کر سکتے ہیں۔
              </div>
              <div>
                تصدیق: میں تصدیق کرتا / کرتی ہوں کہ درخواست دہندہ کو ذاتی طور پر جانتا ہوں اور جو
                کوائف اس فارم میں درج ہیں میرے علم کے مطابق درست ہیں
              </div>
              <div className="br-split">
                <span>تصدیق کنندہ کا نام اور عہدہ:</span>
                <input
                  type="text"
                  dir="auto"
                  className="br-line"
                  style={{ flex: 1 }}
                  value={data.attesterNameDesig}
                  onChange={(e) => updateText('attesterNameDesig', e.target.value)}
                  aria-label="Attester Name and Designation"
                />
              </div>
              <div className="br-split" style={{ paddingTop: '3px', paddingBottom: '3px' }}>
                <span>تصدیق کنندہ کا شناختی کارڈ نمبر:</span>
                <CharacterBoxes
                  field="attesterCnic"
                  values={data.attesterCnic}
                  length={15}
                  kind="cnic"
                  onChangeBoxes={updateBoxes}
                  ariaLabel="Attester CNIC"
                />
              </div>
              <div
                className="br-split"
                style={{ height: '48px', alignItems: 'flex-end', paddingBottom: '4px' }}
              >
                <span style={{ flex: 1, borderLeft: '1px solid #000', paddingRight: '4px' }}>
                  تصدیق کنندہ کے دستخط: ______________________
                </span>
                <span style={{ flex: 1, paddingRight: '8px' }}>
                  تصدیق کنندہ کی مہر (Official Stamp):
                </span>
              </div>
            </div>

            {/* Office Use Only Section */}
            <div className="br-office-head">
              <h2 className="br-office-h2 br-u">برائے دفتری استعمال (FOR OFFICE USE ONLY)</h2>
            </div>

            <div className="br-split br-u" style={{ fontSize: '15px' }}>
              <span>دستخط و مہر سیکرٹری یونین کونسل:</span>
              <input
                type="text"
                dir="auto"
                className="br-line"
                style={{ flex: 1 }}
                value={data.secretarySignStamp}
                onChange={(e) => updateText('secretarySignStamp', e.target.value)}
                aria-label="Union Council Secretary signature"
              />
              <span>تاریخ (Date):</span>
              <input
                type="text"
                dir="auto"
                className="br-line"
                style={{ width: '130px' }}
                value={data.officeDate}
                onChange={(e) => updateText('officeDate', e.target.value)}
                aria-label="Office Date"
              />
            </div>

            <div
              className="br-split br-u"
              style={{ fontSize: '15px', marginTop: '6px', justifyContent: 'space-between' }}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ whiteSpace: 'nowrap' }}>اندراج:</span>
                {(['نارمل', 'لیٹ'] as const).map((opt) => (
                  <PrintTick
                    key={opt}
                    checked={data.entryType === opt}
                    onClick={() =>
                      updateText('entryType', data.entryType === opt ? '' : opt)
                    }
                  >
                    <span
                      className="br-u"
                      style={{ fontSize: '15px', fontWeight: 400, whiteSpace: 'nowrap' }}
                    >
                      {opt}
                    </span>
                  </PrintTick>
                ))}
                <CharacterBoxes
                  field="officeRegBoxes"
                  values={data.officeRegBoxes}
                  length={15}
                  onChangeBoxes={updateBoxes}
                  ariaLabel="Office registration number"
                />
              </span>

              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ whiteSpace: 'nowrap' }}>نام:</span>
                <input
                  type="text"
                  dir="auto"
                  className="br-line"
                  style={{ width: '135px' }}
                  value={data.officeOfficialName}
                  onChange={(e) => updateText('officeOfficialName', e.target.value)}
                  aria-label="Official Name"
                />
              </span>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

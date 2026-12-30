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

  const handleInput = (idx: number, rawVal: string) => {
    const ch = Array.from(rawVal).slice(-1)[0] ?? '';
    const next = [...values];
    next[idx] = ch;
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

    // Smart format when pasting unformatted 13-digit CNIC or 8-digit DOB at box 0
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
    const focusIdx = Math.min(cursor, length - 1);
    refs.current[focusIdx]?.focus();
  };

  return (
    <span className="br-boxes" role="group" aria-label={ariaLabel}>
      {Array.from({ length }, (_, i) => (
        <input
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
          type="text"
          inputMode={kind === 'cnic' || kind === 'dob' ? 'text' : undefined}
          maxLength={1}
          value={values[i] ?? ''}
          onChange={(e) => handleInput(i, e.target.value)}
          onKeyDown={(e) => handleKeyDown(i, e)}
          onPaste={(e) => handlePaste(i, e)}
          aria-label={`${ariaLabel} box ${i + 1}`}
        />
      ))}
    </span>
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

  // Hydrate saved draft from localStorage
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(DRAFT_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        setData(sanitizeBirthRegistrationData(parsed));
      }
    } catch {
      /* ignore corrupt storage */
    } finally {
      setHydrated(true);
    }
  }, []);

  // Auto-save draft whenever fields change
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(data));
    } catch {
      /* ignore quota errors */
    }
  }, [data, hydrated]);

  // Responsive fit zoom on narrow screens (identical behavior to `Math.min(1, innerWidth / 800)`)
  useEffect(() => {
    const computeZoom = () => {
      const avail = stageRef.current?.clientWidth || window.innerWidth;
      setSheetZoom(Math.min(1, Math.max(0.38, (avail - 16) / 800)));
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

  // Mutual exclusion logic matching the original form:
  // Checking 'No' (index 0) unchecks all other disability checkboxes;
  // Checking any other disability checkbox unchecks 'No'.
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
    const blank = createBlankBirthRegistrationData();
    setData(blank);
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
    <div className="min-h-screen bg-[#e9ecef] pb-14">
      <style jsx global>{`
        @font-face {
          font-family: 'Noto Nastaliq Urdu';
          src: url('/fonts/NotoNastaliqUrdu.woff2') format('woff2');
          font-weight: 400 700;
          font-style: normal;
          font-display: swap;
        }
        #birth-reg-sheet {
          width: 794px;
          margin: 0 auto;
          background: #ffffff;
          color: #111111;
          padding: 22px 30px;
          font-family: Arial, Helvetica, sans-serif;
          box-sizing: border-box;
          box-shadow: 0 2px 12px rgba(15, 23, 42, 0.08);
          border: 1px solid #cbd5e1;
        }
        #birth-reg-sheet * {
          box-sizing: border-box;
        }
        #birth-reg-sheet .br-u {
          font-family: 'Noto Nastaliq Urdu', 'Jameel Noori Nastaleeq', serif;
          direction: rtl;
          line-height: 2;
        }
        #birth-reg-sheet .br-top {
          text-align: center;
        }
        #birth-reg-sheet .br-top b {
          font-size: 12.5px;
          letter-spacing: 0.01em;
        }
        #birth-reg-sheet .br-top h1 {
          font-size: 20px;
          font-weight: 700;
          margin: 0;
        }
        #birth-reg-sheet .br-top p {
          font-size: 13px;
          margin: 0;
        }
        #birth-reg-sheet .br-org {
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-weight: 700;
          font-size: 14px;
          margin-top: 2px;
        }
        #birth-reg-sheet .br-r {
          display: flex;
          align-items: center;
          gap: 10px;
          min-height: 37px;
        }
        #birth-reg-sheet .br-en {
          width: 120px;
          font-size: 12px;
          font-weight: 700;
          text-align: left;
          flex-shrink: 0;
        }
        #birth-reg-sheet .br-mid {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 14px;
          font-size: 13px;
          min-width: 0;
        }
        #birth-reg-sheet .br-ur {
          width: 215px;
          font-size: 12.5px;
          text-align: right;
          flex-shrink: 0;
        }
        #birth-reg-sheet input.br-line {
          border: 0;
          border-bottom: 1px solid #222222;
          background: transparent;
          font: 14px Arial, 'Noto Nastaliq Urdu', sans-serif;
          color: #111111;
          width: 100%;
          min-width: 0;
          padding: 3px;
          border-radius: 0;
        }
        #birth-reg-sheet input.br-line:focus,
        #birth-reg-sheet .br-boxes input:focus {
          background: #fff6c2;
          outline: 0;
        }
        #birth-reg-sheet .br-boxes {
          display: inline-flex;
          direction: ltr;
        }
        #birth-reg-sheet .br-boxes input {
          width: 26px;
          height: 27px;
          border: 1px solid #222222;
          border-right: 0;
          border-radius: 0;
          background: transparent;
          color: #111111;
          text-align: center;
          font-size: 15px;
          font-family: Arial, Helvetica, sans-serif;
          padding: 0;
        }
        #birth-reg-sheet .br-boxes input:last-child {
          border-right: 1px solid #222222;
        }
        #birth-reg-sheet label.br-choice {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          cursor: pointer;
          user-select: none;
        }
        #birth-reg-sheet input[type='checkbox'],
        #birth-reg-sheet input[type='radio'] {
          width: 18px;
          height: 18px;
          margin: 0;
          accent-color: #111111;
          cursor: pointer;
        }
        #birth-reg-sheet .br-att {
          border: 1px solid #222222;
          margin-top: 8px;
          font-size: 12px;
        }
        #birth-reg-sheet .br-att > div {
          border-bottom: 1px solid #222222;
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
        #birth-reg-sheet h2.br-office-h2 {
          font-size: 15px;
          font-weight: 700;
          text-align: center;
          margin: 8px 0 2px;
        }
      `}</style>

      {/* Clean Studio Top Action Bar */}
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
                Click directly on any line or CNIC box below to fill · Auto-saved locally in your browser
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
              Sample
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

      {/* Form Sheet Canvas */}
      <div ref={stageRef} className="max-w-6xl mx-auto px-2 sm:px-6 pt-5 overflow-x-auto">
        <form
          id="birth-reg-sheet"
          autoComplete="off"
          onSubmit={(e) => e.preventDefault()}
          style={{ zoom: sheetZoom } as React.CSSProperties}
        >
          {/* Top Bilingual Header */}
          <div className="br-top">
            <b>
              THIS FORM IS FOR OFFICE RECORD ONLY AND WILL NOT BE USED AS Birth REGISTRATION
              CERTIFICATE
            </b>
            <div className="br-org">
              <span style={{ textAlign: 'left', lineHeight: 1.25 }}>
                NADRA
                <br />
                PAKISTAN
              </span>
              <h1 className="br-u">درخواست فارم برائے، کمپیوٹرائزڈ پیدائش رجسٹریشن</h1>
              <span className="br-u">{data.govtHeaderUr}</span>
            </div>
            <p className="br-u">
              کمپیوٹرائزڈ پیدائش رجسٹریشن کے حصول کے لئے درج ذیل فارم پر کر کے متعلقہ یونین کونسل
              سے رابطہ کریں
            </p>
          </div>

          {/* 24 Form Rows */}
          <div>
            {/* 1. Applicant Name */}
            <div className="br-r">
              <div className="br-en">Applicant Name</div>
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

            {/* 2. Applicant CNIC (15 boxes) */}
            <div className="br-r">
              <div className="br-en" />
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
              <div className="br-en">Child Name</div>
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

            {/* 4. Relation */}
            <div className="br-r">
              <div className="br-en">Relation</div>
              <div className="br-mid">
                <input
                  type="text"
                  dir="auto"
                  className="br-line"
                  value={data.relation}
                  onChange={(e) => updateText('relation', e.target.value)}
                  aria-label="Relation with child"
                />
              </div>
              <div className="br-ur br-u">4: بچے کا درخواست دہندہ سے رشتہ</div>
            </div>

            {/* 5. Gender */}
            <div className="br-r">
              <div className="br-en">Gender</div>
              <div className="br-mid">
                {(['Male مرد', 'Female عورت'] as const).map((opt) => (
                  <label key={opt} className="br-choice">
                    <input
                      type="radio"
                      name="br-gender"
                      checked={data.gender === opt}
                      onChange={() => updateText('gender', opt)}
                    />
                    <span>{opt}</span>
                  </label>
                ))}
              </div>
              <div className="br-ur br-u">5: جنس</div>
            </div>

            {/* 6. Religion */}
            <div className="br-r">
              <div className="br-en">Religion</div>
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
              <div className="br-en">Father Name</div>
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

            {/* 8. Father CNIC */}
            <div className="br-r">
              <div className="br-en" />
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
              <div className="br-en">Mother Name</div>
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

            {/* 10. Mother CNIC */}
            <div className="br-r">
              <div className="br-en" />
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
              <div className="br-en">Grand Father Name</div>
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
              <div className="br-en" />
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
              <div className="br-en">District of Birth</div>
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

            {/* 14. Date of Birth (10 boxes) */}
            <div className="br-r">
              <div className="br-en">Date of Birth</div>
              <div className="br-mid">
                <CharacterBoxes
                  field="dateOfBirth"
                  values={data.dateOfBirth}
                  length={10}
                  kind="dob"
                  onChangeBoxes={updateBoxes}
                  ariaLabel="Date of Birth"
                />
              </div>
              <div className="br-ur br-u">14: تاریخ پیدائش</div>
            </div>

            {/* Vaccinated */}
            <div className="br-r">
              <div className="br-en">Vaccinated</div>
              <div className="br-mid">
                {(['Yes', 'No'] as const).map((opt) => (
                  <label key={opt} className="br-choice">
                    <input
                      type="radio"
                      name="br-vaccinated"
                      checked={data.vaccinated === opt}
                      onChange={() => updateText('vaccinated', opt)}
                    />
                    <span>{opt}</span>
                  </label>
                ))}
              </div>
              <div className="br-ur br-u" />
            </div>

            {/* 15. Place of Birth */}
            <div className="br-r">
              <div className="br-en">Place of Birth</div>
              <div className="br-mid">
                {(['ہسپتال', 'گھر', 'ہیلتھ سنٹر'] as const).map((opt) => (
                  <label key={opt} className="br-choice">
                    <input
                      type="radio"
                      name="br-pob"
                      checked={data.placeOfBirth === opt}
                      onChange={() => updateText('placeOfBirth', opt)}
                    />
                    <span className="br-u" style={{ lineHeight: 1.5 }}>
                      {opt}
                    </span>
                  </label>
                ))}
              </div>
              <div className="br-ur br-u">15: جائے پیدائش</div>
            </div>

            {/* 16. Doctor / Midwife Name */}
            <div className="br-r">
              <div className="br-en">Doctor / Midwife Name</div>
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
              <div className="br-en">Disability</div>
              <div className="br-mid">
                <span
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '8px',
                    fontSize: '11px',
                    justifyContent: 'center',
                  }}
                >
                  {BIRTH_DISABILITY_OPTIONS.map((opt) => (
                    <label key={opt} className="br-choice">
                      <input
                        type="checkbox"
                        checked={data.disability.includes(opt)}
                        onChange={() => toggleDisability(opt)}
                      />
                      <span>{opt}</span>
                    </label>
                  ))}
                </span>
              </div>
              <div className="br-ur br-u">17: معذوری</div>
            </div>

            {/* 18. Address */}
            <div className="br-r">
              <div className="br-en">Address</div>
              <div className="br-mid">
                <input
                  type="text"
                  dir="auto"
                  className="br-line"
                  value={data.address}
                  onChange={(e) => updateText('address', e.target.value)}
                  aria-label="Address"
                />
              </div>
              <div className="br-ur br-u">18: پتہ</div>
            </div>

            {/* Union Council */}
            <div className="br-r">
              <div className="br-en">Union Council</div>
              <div className="br-mid">
                <input
                  type="text"
                  dir="auto"
                  className="br-line"
                  value={data.unionCouncil}
                  onChange={(e) => updateText('unionCouncil', e.target.value)}
                  aria-label="Union Council"
                />
              </div>
              <div className="br-ur br-u">یونین کونسل</div>
            </div>

            {/* Tehsil */}
            <div className="br-r">
              <div className="br-en">Tehsil</div>
              <div className="br-mid">
                <input
                  type="text"
                  dir="auto"
                  className="br-line"
                  value={data.tehsil}
                  onChange={(e) => updateText('tehsil', e.target.value)}
                  aria-label="Tehsil"
                />
              </div>
              <div className="br-ur br-u">تحصیل</div>
            </div>

            {/* District */}
            <div className="br-r">
              <div className="br-en">District</div>
              <div className="br-mid">
                <input
                  type="text"
                  dir="auto"
                  className="br-line"
                  value={data.district}
                  onChange={(e) => updateText('district', e.target.value)}
                  aria-label="District"
                />
              </div>
              <div className="br-ur br-u">ضلع</div>
            </div>

            {/* 19. Signature / Thumb */}
            <div className="br-r">
              <div className="br-en">Signature / Thumb</div>
              <div className="br-mid">
                <input
                  type="text"
                  dir="auto"
                  className="br-line"
                  value={data.signatureThumb}
                  onChange={(e) => updateText('signatureThumb', e.target.value)}
                  aria-label="Signature or Thumb Impression"
                />
              </div>
              <div className="br-ur br-u">19: دستخط / نشان انگوٹھا درخواست دہندہ</div>
            </div>

            {/* Date */}
            <div className="br-r">
              <div className="br-en">Date</div>
              <div className="br-mid">
                <input
                  type="text"
                  dir="auto"
                  className="br-line"
                  value={data.formDate}
                  onChange={(e) => updateText('formDate', e.target.value)}
                  aria-label="Form Date"
                />
              </div>
              <div className="br-ur br-u">تاریخ</div>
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
            <div className="br-split" style={{ paddingTop: '4px', paddingBottom: '4px' }}>
              <span>تصدیق کنندہ کا شناختی کارڈ نمبر</span>
              <CharacterBoxes
                field="attesterCnic"
                values={data.attesterCnic}
                length={15}
                kind="cnic"
                onChangeBoxes={updateBoxes}
                ariaLabel="Attester CNIC"
              />
            </div>
            <div className="br-split" style={{ height: '60px' }}>
              <span style={{ flex: 1 }}>تصدیق کنندہ کے دستخط</span>
              <span style={{ flex: 1 }}>تصدیق کنندہ کی مہر</span>
            </div>
          </div>

          {/* Office Use Only Section */}
          <h2 className="br-office-h2 br-u">برائے دفتری استعمال</h2>

          <div className="br-split br-u" style={{ fontSize: '12px' }}>
            <span>دستخط و مہر سیکرٹری یونین کونسل</span>
            <input
              type="text"
              dir="auto"
              className="br-line"
              style={{ width: '220px' }}
              value={data.secretarySignStamp}
              onChange={(e) => updateText('secretarySignStamp', e.target.value)}
              aria-label="Union Council Secretary signature"
            />
            <span>تاریخ</span>
            <input
              type="text"
              dir="auto"
              className="br-line"
              style={{ width: '140px' }}
              value={data.officeDate}
              onChange={(e) => updateText('officeDate', e.target.value)}
              aria-label="Office Date"
            />
          </div>

          <div className="br-split br-u" style={{ fontSize: '12px', marginTop: '8px' }}>
            {(['نارمل', 'لیٹ'] as const).map((opt) => (
              <label key={opt} className="br-choice">
                <input
                  type="radio"
                  name="br-entry-type"
                  checked={data.entryType === opt}
                  onChange={() => updateText('entryType', opt)}
                />
                <span>{opt}</span>
              </label>
            ))}
            <CharacterBoxes
              field="officeRegBoxes"
              values={data.officeRegBoxes}
              length={15}
              onChangeBoxes={updateBoxes}
              ariaLabel="Office registration number"
            />
          </div>

          <div className="br-split br-u" style={{ fontSize: '12px', marginTop: '4px' }}>
            <span>نام</span>
            <input
              type="text"
              dir="auto"
              className="br-line"
              style={{ width: '260px' }}
              value={data.officeOfficialName}
              onChange={(e) => updateText('officeOfficialName', e.target.value)}
              aria-label="Official Name"
            />
          </div>
        </form>
      </div>
    </div>
  );
}

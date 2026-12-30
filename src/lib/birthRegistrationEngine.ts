export const BIRTH_DISABILITY_OPTIONS = [
  'No',
  'Blind',
  'Deaf',
  'Physical Disorder',
  'Mental Disorder',
  'Others',
] as const;

export type BirthDisabilityOption = (typeof BIRTH_DISABILITY_OPTIONS)[number];

export const BIRTH_PROVINCE_HEADERS: Array<{ label: string; ur: string }> = [
  { label: 'Khyber Pakhtunkhwa (Default)', ur: 'حکومت خیبر پختونخوا' },
  { label: 'Sindh', ur: 'حکومت سندھ' },
  { label: 'Punjab', ur: 'حکومت پنجاب' },
  { label: 'Balochistan', ur: 'حکومت بلوچستان' },
  { label: 'Islamabad (ICT)', ur: 'وفاقی دارالحکومت اسلام آباد' },
  { label: 'Azad Jammu & Kashmir', ur: 'حکومت آزاد جموں و کشمیر' },
  { label: 'Gilgit-Baltistan', ur: 'حکومت گلگت بلتستان' },
];

export interface BirthRegistrationFormData {
  govtHeaderUr: string;
  applicantName: string;
  applicantCnic: string[]; // 15 boxes
  childName: string;
  relation: string;
  gender: '' | 'Male مرد' | 'Female عورت';
  religion: string;
  fatherName: string;
  fatherCnic: string[]; // 15 boxes
  motherName: string;
  motherCnic: string[]; // 15 boxes
  grandFatherName: string;
  grandFatherCnic: string[]; // 15 boxes
  districtOfBirth: string;
  dateOfBirth: string[]; // 10 boxes
  vaccinated: '' | 'Yes' | 'No';
  placeOfBirth: '' | 'ہسپتال' | 'گھر' | 'ہیلتھ سنٹر';
  doctorMidwifeName: string;
  disability: string[];
  address: string;
  unionCouncil: string;
  tehsil: string;
  district: string;
  signatureThumb: string;
  formDate: string;
  attesterNameDesig: string;
  attesterCnic: string[]; // 15 boxes
  secretarySignStamp: string;
  officeDate: string;
  entryType: '' | 'نارمل' | 'لیٹ';
  officeRegBoxes: string[]; // 15 boxes
  officeOfficialName: string;
}

export function makeEmptyBoxes(len: number): string[] {
  return Array.from({ length: len }, () => '');
}

export function normalizeBoxes(input: unknown, len: number): string[] {
  if (Array.isArray(input)) {
    return Array.from({ length: len }, (_, i) => String(input[i] ?? '').slice(0, 1));
  }
  if (typeof input === 'string') {
    const chars = Array.from(input);
    return Array.from({ length: len }, (_, i) => String(chars[i] ?? '').slice(0, 1));
  }
  return makeEmptyBoxes(len);
}

export function stringToBoxes(str: string, len: number): string[] {
  const chars = Array.from(str);
  return Array.from({ length: len }, (_, i) => chars[i] ?? '');
}

export function createBlankBirthRegistrationData(): BirthRegistrationFormData {
  return {
    govtHeaderUr: 'حکومت خیبر پختونخوا',
    applicantName: '',
    applicantCnic: makeEmptyBoxes(15),
    childName: '',
    relation: '',
    gender: '',
    religion: '',
    fatherName: '',
    fatherCnic: makeEmptyBoxes(15),
    motherName: '',
    motherCnic: makeEmptyBoxes(15),
    grandFatherName: '',
    grandFatherCnic: makeEmptyBoxes(15),
    districtOfBirth: '',
    dateOfBirth: makeEmptyBoxes(10),
    vaccinated: '',
    placeOfBirth: '',
    doctorMidwifeName: '',
    disability: [],
    address: '',
    unionCouncil: '',
    tehsil: '',
    district: '',
    signatureThumb: '',
    formDate: '',
    attesterNameDesig: '',
    attesterCnic: makeEmptyBoxes(15),
    secretarySignStamp: '',
    officeDate: '',
    entryType: '',
    officeRegBoxes: makeEmptyBoxes(15),
    officeOfficialName: '',
  };
}

export const SAMPLE_BIRTH_REGISTRATION_DATA: BirthRegistrationFormData = {
  ...createBlankBirthRegistrationData(),
  govtHeaderUr: 'حکومت خیبر پختونخوا',
  applicantName: 'MUHAMMAD TARIQ KHAN',
  applicantCnic: stringToBoxes('17301-4829103-1', 15),
  childName: 'AHMAD RAYYAN KHAN',
  relation: 'FATHER / والد',
  gender: 'Male مرد',
  religion: 'ISLAM',
  fatherName: 'MUHAMMAD TARIQ KHAN',
  fatherCnic: stringToBoxes('17301-4829103-1', 15),
  motherName: 'AYESHA BIBI',
  motherCnic: stringToBoxes('17301-7392014-2', 15),
  grandFatherName: 'HAJI GULZAR KHAN',
  grandFatherCnic: stringToBoxes('17301-1129483-5', 15),
  districtOfBirth: 'PESHAWAR',
  dateOfBirth: stringToBoxes('14-08-2026', 10),
  vaccinated: 'Yes',
  placeOfBirth: 'ہسپتال',
  doctorMidwifeName: 'DR. SADIA REHMAN',
  disability: ['No'],
  address: 'HOUSE NO. 42, STREET 4, UNIVERSITY TOWN, PESHAWAR',
  unionCouncil: 'UC-34 UNIVERSITY TOWN',
  tehsil: 'CITY PESHAWAR',
  district: 'PESHAWAR',
  signatureThumb: '',
  formDate: '20-12-2026',
};

export function sanitizeBirthRegistrationData(
  raw: Record<string, unknown> | null | undefined
): BirthRegistrationFormData {
  const base = createBlankBirthRegistrationData();
  if (!raw || typeof raw !== 'object') return base;

  const str = (k: keyof BirthRegistrationFormData, fallback = ''): string =>
    typeof raw[k] === 'string' ? (raw[k] as string) : fallback;

  const genderRaw = str('gender');
  const gender: BirthRegistrationFormData['gender'] =
    genderRaw === 'Male مرد' || genderRaw === 'Female عورت' ? genderRaw : '';

  const vacRaw = str('vaccinated');
  const vaccinated: BirthRegistrationFormData['vaccinated'] =
    vacRaw === 'Yes' || vacRaw === 'No' ? vacRaw : '';

  const pobRaw = str('placeOfBirth');
  const placeOfBirth: BirthRegistrationFormData['placeOfBirth'] =
    pobRaw === 'ہسپتال' || pobRaw === 'گھر' || pobRaw === 'ہیلتھ سنٹر' ? pobRaw : '';

  const entryRaw = str('entryType');
  const entryType: BirthRegistrationFormData['entryType'] =
    entryRaw === 'نارمل' || entryRaw === 'لیٹ' ? entryRaw : '';

  const disability = Array.isArray(raw.disability)
    ? raw.disability
        .map((v) => String(v))
        .filter((v) => (BIRTH_DISABILITY_OPTIONS as readonly string[]).includes(v))
    : [];

  return {
    govtHeaderUr: str('govtHeaderUr', base.govtHeaderUr) || base.govtHeaderUr,
    applicantName: str('applicantName'),
    applicantCnic: normalizeBoxes(raw.applicantCnic, 15),
    childName: str('childName'),
    relation: str('relation'),
    gender,
    religion: str('religion'),
    fatherName: str('fatherName'),
    fatherCnic: normalizeBoxes(raw.fatherCnic, 15),
    motherName: str('motherName'),
    motherCnic: normalizeBoxes(raw.motherCnic, 15),
    grandFatherName: str('grandFatherName'),
    grandFatherCnic: normalizeBoxes(raw.grandFatherCnic, 15),
    districtOfBirth: str('districtOfBirth'),
    dateOfBirth: normalizeBoxes(raw.dateOfBirth, 10),
    vaccinated,
    placeOfBirth,
    doctorMidwifeName: str('doctorMidwifeName'),
    disability,
    address: str('address'),
    unionCouncil: str('unionCouncil'),
    tehsil: str('tehsil'),
    district: str('district'),
    signatureThumb: str('signatureThumb'),
    formDate: str('formDate'),
    attesterNameDesig: str('attesterNameDesig'),
    attesterCnic: normalizeBoxes(raw.attesterCnic, 15),
    secretarySignStamp: str('secretarySignStamp'),
    officeDate: str('officeDate'),
    entryType,
    officeRegBoxes: normalizeBoxes(raw.officeRegBoxes, 15),
    officeOfficialName: str('officeOfficialName'),
  };
}

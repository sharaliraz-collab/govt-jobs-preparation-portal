import type { Metadata } from 'next';
import { buildPageMetadata, SITE_URL } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title:
    'NADRA Computerized Birth Registration Application Form (Union Council) — Fill & Download A4 PDF | GovtJobs.pk',
  description:
    'Fill and download the official NADRA Pakistan & Union Council Computerized Birth Registration Application Form (درخواست فارم برائے کمپیوٹرائزڈ پیدائش رجسٹریشن) online in pixel-perfect A4 PDF. Interactive 15-box CNIC cells, bilingual English & Urdu fields, attestation block, and instant server PDF download.',
  path: '/forms/birth-registration',
  image: '/og-image.png',
  keywords: [
    'NADRA birth registration form online fill PDF',
    'Union Council birth certificate application form Pakistan',
    'درخواست فارم برائے کمپیوٹرائزڈ پیدائش رجسٹریشن',
    'computerized birth registration form KP Sindh Punjab PDF',
    'child birth registration form NADRA download',
  ],
});

const jsonLdApp = {
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: 'NADRA Computerized Birth Registration Form — Online Fill & PDF Studio',
  url: `${SITE_URL}/forms/birth-registration`,
  applicationCategory: 'GovernmentService',
  operatingSystem: 'Any',
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'PKR' },
  description:
    'Interactive bilingual English & Urdu NADRA Union Council Computerized Birth Registration Application Form with direct server-side A4 PDF download.',
};

export default function BirthRegistrationLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdApp) }}
      />
      {children}
    </>
  );
}

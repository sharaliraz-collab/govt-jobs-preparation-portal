/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  experimental: {
    serverComponentsExternalPackages: ['@sparticuz/chromium', 'puppeteer-core'],
    outputFileTracingIncludes: {
      '/api/forms/pdf': [
        './node_modules/@sparticuz/chromium/bin/**',
        './src/app/forms/pension-papers/pension-print.css',
        './src/app/forms/fo2/fo2-print.css',
        './public/pk-emblem-fo2.jpg',
        './public/fonts/JameelNooriNastaleeq.woff2',
        './public/fonts/CourierPrime-BoldItalic.woff2',
        './public/fonts/NotoNastaliqUrdu.woff2',
      ],
    },
  },
  webpack: (config) => {
    config.watchOptions = {
      ignored: ['**/Jobs-test-prep/**', '**/vulearning/**'],
    };
    return config;
  },
};

export default nextConfig;

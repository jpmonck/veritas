/** @type {import('next').NextConfig} */
const nextConfig = {
  // eslint config removed - Next.js 16 no longer supports it in next.config.mjs
  // Configure eslint in .eslintrc.json instead
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  i18n: {
    locales: ['en', 'es', 'fr', 'zh'],
    defaultLocale: 'en'
  },
}

export default nextConfig

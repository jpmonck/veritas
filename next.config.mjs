if (process.env.VERCEL) {
  process.env.TAILWIND_DISABLE_LIGHTNINGCSS = '1'
}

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
  /**
   * The /api-access pages advertised a public API key programme that never
   * existed (no key issuance or verification anywhere), so they were removed.
   * They had been linked from the footer and listed in the sitemap, so inbound
   * links and Google's index still point at them. Redirect to documentation
   * rather than answering 404: the pages are gone, the interest is not.
   */
  async redirects() {
    return [
      { source: '/api-access', destination: '/documentation', permanent: true },
      { source: '/api-access/details', destination: '/documentation', permanent: true },
      { source: '/api-access/sermon-generator', destination: '/documentation', permanent: true },
    ]
  },
}

export default nextConfig

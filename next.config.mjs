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

  /**
   * IndexNow key hosting: `/{key}.txt` answers with the key, which is the proof
   * a crawler checks before accepting a submission. The handler compares the
   * segment with `INDEXNOW_KEY` and answers 404 when the variable is unset, so
   * the rewrite is inert until an operator sets it.
   *
   * An array here is Next's `afterFiles` phase, which runs after every real
   * route — `robots.txt` and `sitemap.xml` are filesystem routes and are not
   * reachable by this pattern.
   */
  async rewrites() {
    const key = (process.env.INDEXNOW_KEY ?? '').trim()
    if (!/^[A-Za-z0-9-]{8,128}$/.test(key)) return []
    return [{ source: `/${key}.txt`, destination: `/api/indexnow/key/${key}.txt` }]
  },
}

export default nextConfig

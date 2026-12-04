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
      /**
       * `/words` was the Greek-only word search and profile that `/lexicon`
       * replaced. Its 5,699 URLs canonicalised to `/lexicon` and nothing on the
       * site linked them (measured 2026-11-24: 0 inbound links), so they were
       * an orphaned duplicate surface. The pages are deleted; a permanent
       * redirect keeps any external or already-crawled URL landing on the
       * living equivalent rather than on a 404, which Search Console would
       * report as a defect. `/lexicon` never links back here, so this cannot
       * loop.
       */
      { source: '/words/:path*', destination: '/lexicon', permanent: true },
      /**
       * `/docs` is the address every reader guesses for the guides, and the
       * guides live at `/documentation` with their pages at `/docs/<slug>`.
       * The bare index answered 404 while `/docs/ask-modes` answered 200, so a
       * typed or remembered URL looked broken. Measured 2026-12-04: `/docs`
       * 404, `/documentation` 200, and no route or component linked `/docs`
       * itself. The index redirects to the living parent; a slug keeps falling
       * through to its own page, which is why the rule names the exact path.
       */
      { source: '/docs', destination: '/documentation', permanent: true },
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

/**
 * The one explicit escape hatch for an offline sitemap build.
 *
 * The production contract (see `readFailure` in `lib/seo/sitemap-sources.ts`
 * and the "sitemap determinism" correction in AGENTS.md) is that a failed
 * corpus read throws. A short or empty sitemap must never be published, so the
 * only honest outcomes are a complete document or no regeneration.
 *
 * `npm run build` prerenders `/sitemap.xml` because the route is ISR
 * (`revalidate = 86400`), and a build with an unreachable Supabase therefore
 * cannot satisfy that contract. CI's build job is a compile-and-prerender
 * smoke test whose artifact is discarded and whose Supabase is a placeholder
 * pointing at a closed port by design. It sets `SITEMAP_OFFLINE_BUILD=1`, and
 * under that flag a failed source read is logged loudly and omitted instead of
 * throwing, so the build gate can pass.
 *
 * This flag MUST NOT be set in a deployed environment. Every unset-flag build
 * — including Vercel's production build — keeps the throwing behaviour, so a
 * real read failure still leaves the last complete sitemap serving. The CI
 * workflow comment beside the variable says the same thing.
 */
export const SITEMAP_OFFLINE_BUILD_ENV = 'SITEMAP_OFFLINE_BUILD'

/** True only in the CI build job, or a developer reproducing it on purpose. */
export function sitemapOfflineBuildEnabled(): boolean {
  return process.env[SITEMAP_OFFLINE_BUILD_ENV] === '1'
}

/**
 * Classify a source-read failure for the offline build.
 *
 * Returns `false` in every normal build, so the caller must still throw. Returns
 * `true` under the offline flag, after logging a message that names the source,
 * the reason, and the flag, so a human reading CI output can tell a degraded
 * smoke-test document from a corpus change.
 */
export function tolerateSitemapSourceFailure(source: string, message: string): boolean {
  if (!sitemapOfflineBuildEnabled()) return false
  console.warn(
    `Sitemap: OFFLINE BUILD — could not read ${source}: ${message}. ` +
      `That source is omitted from this build-only sitemap. ` +
      `${SITEMAP_OFFLINE_BUILD_ENV} is a CI build flag and must never be set in production; ` +
      'setting it there would publish a sitemap missing this source.',
  )
  return true
}

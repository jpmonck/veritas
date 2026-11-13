/**
 * One place for the site's own URL.
 *
 * Everything that has to be an absolute URL (metadataBase, canonical links,
 * the sitemap, the robots policy) reads it from here, so a host change is one
 * env var and not a hunt through the app.
 */

export const PRODUCTION_SITE_URL = "https://veritasapp.vercel.app"

/** A loopback host is a local-development convenience, not a public address. */
const LOOPBACK = /^https?:\/\/(?:localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/i

function trimTrailingSlash(value: string) {
  return value.trim().replace(/\/+$/, "")
}

/**
 * The canonical public origin, without a trailing slash.
 *
 * `NEXT_PUBLIC_SITE_URL` wins. A loopback value is always ignored, in every
 * environment: publishing it would put `localhost` in canonical tags, the
 * sitemap and robots.txt (the repo's checked-in `.env` has exactly that value).
 * Otherwise Vercel's production host is used, then the known deployed site.
 */
export function resolveSiteUrl(): string {
  const configured = trimTrailingSlash(
    process.env.NEXT_PUBLIC_SITE_URL || process.env.SITE_URL || "",
  )
  if (configured && !LOOPBACK.test(configured)) {
    return configured
  }

  // Vercel injects these without a protocol. Prefer the project's production
  // domain over the per-deployment preview host.
  const vercelHost = trimTrailingSlash(
    process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL || "",
  ).replace(/^https?:\/\//i, "")
  if (vercelHost) return `https://${vercelHost}`

  return PRODUCTION_SITE_URL
}

/** Absolute URL for a path, e.g. `siteUrl("/lexicon/G26")`. */
export function siteUrl(path = "/"): string {
  const base = resolveSiteUrl()
  if (!path || path === "/") return base
  return `${base}${path.startsWith("/") ? path : `/${path}`}`
}

/** `metadataBase` for the root layout. Never throws, even on a malformed env var. */
export function metadataBaseUrl(): URL {
  try {
    return new URL(resolveSiteUrl())
  } catch {
    return new URL(PRODUCTION_SITE_URL)
  }
}

/**
 * Base URL for server-side calls back into this deployment.
 *
 * This is not a canonical URL: on a preview deployment the right target is the
 * deployment itself (`VERCEL_URL`), not the public host. Matches the behaviour
 * the admin translation-cache route has always had.
 */
export function internalBaseUrl(): string {
  const configured = trimTrailingSlash(
    process.env.NEXT_PUBLIC_SITE_URL || process.env.SITE_URL || "",
  )
  if (configured) return configured
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`
  return "http://localhost:3000"
}

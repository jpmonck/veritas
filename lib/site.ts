/**
 * One place for the site's own URL.
 *
 * Everything that has to be an absolute URL (metadataBase, canonical links,
 * the sitemap, the robots policy) reads it from here, so a host change is one
 * env var and not a hunt through the app.
 */

/**
 * The site's canonical origin: the custom domain, with `www`.
 *
 * The apex `veritasapp.au` answers 308 to `www.veritasapp.au`, so a canonical,
 * a sitemap entry or an OG URL naming the apex would point at a redirecting
 * host. `www` is the address that actually serves 200.
 */
export const PRODUCTION_SITE_URL = "https://www.veritasapp.au"

/** A loopback host is a local-development convenience, not a public address. */
const LOOPBACK = /^https?:\/\/(?:localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/i

/**
 * Vercel's technical deployment hosts end in `vercel.app`.
 *
 * These serve the app, but they are not a site identity: they are per-project
 * or per-deployment addresses that also answer on previews. A canonical or a
 * sitemap `<loc>` naming one attributes the page to the wrong property.
 */
const VERCEL_TECHNICAL_HOST = /(?:^|\.)vercel\.app$/i

function trimTrailingSlash(value: string) {
  return value.trim().replace(/\/+$/, "")
}

/**
 * The canonical public origin, without a trailing slash.
 *
 * Precedence, and why:
 *
 * 1. `NEXT_PUBLIC_SITE_URL` — the owner's explicit override. It must stay first
 *    so the domain can be changed (or a staging host forced) without a deploy
 *    of this file. A loopback value is always ignored, in every environment:
 *    publishing it would put `localhost` in canonical tags, the sitemap and
 *    robots.txt (the repo's checked-in `.env` has exactly that value).
 * 2. Vercel's injected deployment host, but **only if it is a custom domain**.
 *    `VERCEL_PROJECT_PRODUCTION_URL` is a genuine lever: when the project's
 *    production domain is set, it carries that domain and is honoured here.
 * 3. `PRODUCTION_SITE_URL` — the known canonical origin.
 *
 * The deliberate exclusion: if (2) resolves to a `*.vercel.app` host, it is a
 * technical deployment address, not the site's identity, and it must never
 * override the custom domain. Letting it win is what put
 * `veritasapp.vercel.app` into 17,606 sitemap entries and every canonical: the
 * host serving the page and the host named as canonical would disagree, and
 * Google would attribute the URLs to the wrong property.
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
  )
    .replace(/^https?:\/\//i, "")
    .replace(/\/.*$/, "")
  if (vercelHost && !VERCEL_TECHNICAL_HOST.test(vercelHost)) {
    return `https://${vercelHost}`
  }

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
 * This is not a canonical URL, so it deliberately does NOT consult
 * `PRODUCTION_SITE_URL`: on a preview deployment the right target is the
 * deployment itself (`VERCEL_URL`), and substituting the public custom domain
 * would make a preview route read production's data and caches instead of its
 * own — exactly the bug this helper exists to avoid. It is also the reason a
 * loopback value is *not* rejected here: `NEXT_PUBLIC_SITE_URL` is
 * `http://localhost:3000` in local development, and localhost is the correct
 * internal target there. Stated positively: this function resolves "where am I
 * running?", while `resolveSiteUrl()` resolves "who am I publicly?".
 *
 * Matches the behaviour the admin translation-cache route has always had.
 */
export function internalBaseUrl(): string {
  const configured = trimTrailingSlash(
    process.env.NEXT_PUBLIC_SITE_URL || process.env.SITE_URL || "",
  )
  if (configured) return configured
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`
  return "http://localhost:3000"
}

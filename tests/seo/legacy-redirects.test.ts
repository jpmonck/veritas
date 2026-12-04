import { existsSync } from 'node:fs'
import { join } from 'node:path'

import { describe, expect, it } from 'vitest'

import nextConfig from '../../next.config.mjs'

const config = nextConfig as {
  redirects: () => Promise<Array<{ source: string; destination: string; permanent?: boolean }>>
}

/**
 * `/words` and `/words/[strongs_number]` were the Greek-only word search and
 * profile that `/lexicon` replaced. Measured 2026-11-24: 5,699 URLs, canonical
 * set to `/lexicon`, and 0 inbound links — an orphaned duplicate surface. The
 * route is deleted and the URLs permanently redirect (Next's `permanent: true`
 * is a 308, not a 302) so a previously-indexed or externally-linked URL lands
 * on the living equivalent instead of becoming a 404 the Search Console
 * reports as a defect.
 */
describe('the retired /words surface', () => {
  it('redirects permanently, with no query and no loop', async () => {
    const redirects = await config.redirects()
    const rule = redirects.find((entry) => entry.source === '/words/:path*')
    expect(rule, 'next.config.mjs lost the /words redirect').toBeDefined()
    expect(rule?.destination).toBe('/lexicon')
    expect(rule?.permanent).toBe(true)
    // A wildcard source matches the bare `/words` too (`:path*` is zero or
    // more), so the index and every profile URL share one rule.
    expect(rule?.destination.startsWith('/words')).toBe(false)
  })

  it('has no route left that could render an indexable page', () => {
    expect(existsSync(join(process.cwd(), 'app/words'))).toBe(false)
  })
})

/**
 * The guides live at `/documentation` with their pages at `/docs/<slug>`, so
 * the bare `/docs` is the address a reader guesses and it answered 404 while
 * `/docs/ask-modes` answered 200. Measured 2026-12-04. The index redirects to
 * its living parent; the rule names the exact path so a real slug still falls
 * through to its own page rather than being swallowed by a wildcard.
 */
describe('the bare /docs index', () => {
  it('redirects permanently to /documentation', async () => {
    const redirects = await config.redirects()
    const rule = redirects.find((entry) => entry.source === '/docs')
    expect(rule, 'next.config.mjs lost the /docs redirect').toBeDefined()
    expect(rule?.destination).toBe('/documentation')
    expect(rule?.permanent).toBe(true)
  })

  it('does not use a wildcard, so a real guide slug is still served', async () => {
    const redirects = await config.redirects()
    expect(redirects.some((entry) => entry.source.startsWith('/docs/'))).toBe(false)
    expect(existsSync(join(process.cwd(), 'app/docs/ask-modes'))).toBe(true)
  })
})

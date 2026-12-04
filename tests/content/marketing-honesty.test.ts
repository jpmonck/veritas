/**
 * The marketing surfaces may not carry invented people or unmeasured figures.
 *
 * The 2026-12-04 nonsense audit found two clusters of fabrication that had been
 * recorded but left served: four papers by invented scholars at invented
 * institutions (with unmeasured precision figures), and pastor/student
 * testimonials from invented people beside "hours saved" and "100% accuracy"
 * claims. The pages are gone or rewritten, and this test is the guard: it reads
 * the source of every app surface and fails on the names and numbers that were
 * removed, so a later copy edit cannot quietly reintroduce them.
 *
 * It also checks that every call to action on the two surviving "For …" pages
 * resolves to a route that exists, which is what makes an inert "Try Now" fail
 * here rather than in a browser.
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

import { describe, expect, it } from 'vitest'

import { CREATE_TOOLS } from '@/lib/create-tools'
import { DOC_PATHS, STATIC_ROUTES } from '@/lib/seo/sitemap-sources'

const ROOT = process.cwd()

function walk(directory: string): string[] {
  const found: string[] = []
  for (const entry of readdirSync(directory)) {
    const path = join(directory, entry)
    if (statSync(path).isDirectory()) found.push(...walk(path))
    else if (/\.(tsx?|mdx?)$/.test(entry)) found.push(path)
  }
  return found
}

function source(path: string): string {
  return readFileSync(join(ROOT, path), 'utf8')
}

const APP_AND_COMPONENTS = [...walk(join(ROOT, 'app')), ...walk(join(ROOT, 'components'))]

describe('invented people and institutions', () => {
  const REMOVED = [
    'Dr. Michael Chen',
    'Sarah Rodriguez',
    'Pastor Mark Johnson',
    'Rev. Sarah Williams',
    'Joshua Miller',
    'Rebecca Chen',
    'Divinity University',
    'Global Seminary',
    'Theological Research Institute',
  ]

  it('appear nowhere under app/ or components/', () => {
    const hits: string[] = []
    for (const path of APP_AND_COMPONENTS) {
      const text = readFileSync(path, 'utf8')
      for (const name of REMOVED) {
        if (text.includes(name)) hits.push(`${path}: ${name}`)
      }
    }
    expect(hits).toEqual([])
  })
})

describe('unmeasured figures', () => {
  const REMOVED = [
    '94.3%',
    '88.7%',
    '87 intertextual',
    '10-15 Hours',
    '40-60 Hours',
    '100% Theological Accuracy',
    '10.1234/veritas.2024.001',
  ]

  it('appear nowhere under app/ or components/', () => {
    const hits: string[] = []
    for (const path of APP_AND_COMPONENTS) {
      const text = readFileSync(path, 'utf8')
      for (const figure of REMOVED) {
        if (text.includes(figure)) hits.push(`${path}: ${figure}`)
      }
    }
    expect(hits).toEqual([])
  })
})

describe('the fabricated routes are gone', () => {
  it('has no scholarly-papers route and does not advertise one', () => {
    expect(existsSync(join(ROOT, 'app/scholarly-papers'))).toBe(false)
    expect(STATIC_ROUTES.map((route) => route.path)).not.toContain('/scholarly-papers')
    expect(STATIC_ROUTES.map((route) => route.path)).not.toContain(
      '/scholarly-papers/ai-theological-exegesis',
    )
  })

  it('has no for-scholars route, guide, or footer link', () => {
    expect(existsSync(join(ROOT, 'app/for-scholars'))).toBe(false)
    expect(STATIC_ROUTES.map((route) => route.path)).not.toContain('/for-scholars')
    expect(DOC_PATHS).not.toContain('/docs/features-overview')
    const footer = source('components/trust-footer.tsx')
    expect(footer).not.toContain('scholarly-papers')
    expect(footer).not.toContain('for-scholars')
  })
})

describe('the surviving "For …" calls to action resolve', () => {
  function hrefsIn(path: string): string[] {
    return [...source(path).matchAll(/href:\s*['"]([^'"]+)['"]/g)].map((match) => match[1])
  }

  function resolves(href: string): boolean {
    if (href.startsWith('/create?tab=')) {
      const id = href.slice('/create?tab='.length)
      return CREATE_TOOLS.some((tool) => tool.id === id)
    }
    const path = href.split('#')[0].split('?')[0]
    return existsSync(join(ROOT, 'app', path.replace(/^\//, ''), 'page.tsx'))
  }

  it('every pastor tool links to a real surface', () => {
    const hrefs = hrefsIn('app/for-pastors/page.tsx')
    expect(hrefs.length).toBeGreaterThan(0)
    expect(hrefs.filter((href) => !resolves(href))).toEqual([])
  })

  it('every student resource links to a real surface', () => {
    const hrefs = hrefsIn('app/for-students/page.tsx')
    expect(hrefs.length).toBeGreaterThan(0)
    expect(hrefs.filter((href) => !resolves(href))).toEqual([])
  })

  it('every create tab the "For …" pages open is a real studio panel', () => {
    // The pages carry `/create` in `href` and the panel in `tab` now, so the
    // route check above cannot see the tab. A `/create` that exists with a tab
    // id that does not is still an inert call to action.
    const tabs: string[] = []
    for (const path of ['app/for-pastors/page.tsx', 'app/for-students/page.tsx']) {
      for (const match of source(path).matchAll(/tab:\s*['"]([^'"]+)['"]/g)) {
        tabs.push(match[1])
      }
    }
    expect(tabs.length).toBeGreaterThan(0)
    expect(tabs.filter((id) => !CREATE_TOOLS.some((tool) => tool.id === id))).toEqual([])
  })
})

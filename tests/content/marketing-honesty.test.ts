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
import { join, relative } from 'node:path'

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
    'Dr. Sarah Chen',
    'Dr. Rebecca Lin',
    'Dr. Michael Thompson',
    'Dr. Emily Zhang',
    'Dr. James Wilson',
    'Sarah Rodriguez',
    'Pastor Mark Johnson',
    'Rev. Sarah Williams',
    'Rev. Emily Rodriguez',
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
    '5-10 hours per sermon',
    'Hours Saved Weekly',
    'Theological Accuracy Maintained',
    'Theologians: 8+',
    'Tools used: 8+',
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

/**
 * The structural guard. A pinned-name list only catches names somebody already
 * found; the shapes below catch the next one — a titled human, a percentage of
 * "accuracy", a multiplier, a crowd, or "trusted by" — in `components/` or
 * `app/`, including client branches a server-rendered route sweep never runs.
 *
 * `ALLOWLIST` is the shape this repo uses elsewhere: a hit passes only when its
 * file and text are named here *and* the entry states the evidence that makes
 * it legitimate. The first test fails when an entry loses its reason, so an
 * exemption cannot rot into a bare permission.
 */
describe('no new titled human or unmeasured claim', () => {
  const ALLOWLIST: Array<{ path: string; text: string; reason: string }> = [
    {
      path: 'app/docs/calvin-luther/page.tsx',
      text: 'Dr. Luther',
      reason:
        'Martin Luther (1483-1546), the historical Reformer, addressed in a labelled sample conversation that cites his Galatians commentary and the 95 Theses; he is not a living endorser, client, reviewer or testimonial.',
    },
  ]

  const PATTERNS: Array<{ label: string; pattern: RegExp }> = [
    { label: 'titled human', pattern: /\b(?:Dr|Prof|Rev)\.\s+[A-Z][a-z]+/g },
    { label: 'titled human', pattern: /\bPastor\s+[A-Z][a-z]+/g },
    {
      label: 'unmeasured percentage',
      pattern:
        /(?:\d+(?:\.\d+)?\s?%\s*(?:accuracy|faster|reduction|improvement|saved|success|satisfaction|precision|retention|uptime)|(?:accuracy|reduction|improvement|success|satisfaction)\s*(?:of\s+|:\s*)?\d+(?:\.\d+)?\s?%)/gi,
    },
    { label: 'multiplier claim', pattern: /\b\d+(?:\.\d+)?\s?x\s+faster\b/gi },
    {
      label: 'population claim',
      pattern: /\b(?:hundreds|thousands|millions)\s+of\s+(?:users|scholars|pastors|students|churches|readers)\b/gi,
    },
    { label: 'social proof', pattern: /\btrusted\s+by\b/gi },
    { label: 'time-saved claim', pattern: /\bhours?\s+saved\b/gi },
  ]

  it('every allowlist entry states its substantiating source', () => {
    expect(ALLOWLIST.length).toBeGreaterThan(0)
    for (const entry of ALLOWLIST) {
      expect(entry.path.startsWith('app/') || entry.path.startsWith('components/')).toBe(true)
      expect(entry.text.length).toBeGreaterThan(0)
      expect(entry.reason.trim().length).toBeGreaterThan(40)
    }
  })

  it('has no hit outside the allowlist', () => {
    const hits: string[] = []
    for (const path of APP_AND_COMPONENTS) {
      const rel = relative(ROOT, path)
      const text = readFileSync(path, 'utf8')
      for (const { label, pattern } of PATTERNS) {
        for (const match of text.matchAll(pattern)) {
          const allowed = ALLOWLIST.some(
            (entry) => entry.path === rel && match[0].includes(entry.text),
          )
          if (!allowed) hits.push(`${path}: ${label}: ${match[0]}`)
        }
      }
    }
    expect(hits).toEqual([])
  })
})

/**
 * The locale catalogues outlived the English pages that used them: the removed
 * people, the "hours saved" badges and the deleted `/for-scholars` and
 * `/scholarly-papers` bodies were still shipped in all five languages long
 * after nothing rendered them. They are deleted now, and these pin the removal
 * by text and by key so a stale translation cannot bring a fabrication back.
 */
describe('locale catalogues carry no removed fabrication', () => {
  const LOCALES = ['en', 'es', 'fr', 'zh', 'zh-Hant']

  const FABRICATED = [
    'Dr. Michael Chen',
    'Dr. Sarah Chen',
    'Dr. Rebecca Lin',
    'Dr. Michael Thompson',
    'Dr. Emily Zhang',
    'Dr. James Wilson',
    'Sarah Rodriguez',
    'Pastor Mark Johnson',
    'Rev. Sarah Williams',
    'Rev. Emily Rodriguez',
    'Joshua Miller',
    'Rebecca Chen',
    'Divinity University',
    'Global Seminary',
    'Hours Saved Weekly',
    'Theological Accuracy Maintained',
    'Trusted by Scholars',
    'Automated literature review assistance',
  ]

  const REMOVED_KEYS = [
    'text.pastor.testimonials',
    'text.student.spotlight',
    'text.hours.saved.weekly',
    'text.hours.monthly.for.pastoral.care',
    'text.theological.accuracy.maintained',
    'text.trusted.by.scholars.pastors',
    'text.scholarly.papers',
    'text.for.scholars',
    'text.student.success.package',
    'text.apply.for.student.access',
  ]

  it('ships none of the removed strings in any locale file', () => {
    const hits: string[] = []
    for (const locale of LOCALES) {
      const directory = join(ROOT, 'locales', locale)
      for (const entry of readdirSync(directory)) {
        if (!entry.endsWith('.json')) continue
        const path = join(directory, entry)
        const text = readFileSync(path, 'utf8')
        for (const string of FABRICATED) {
          if (text.includes(string)) hits.push(`${path}: ${string}`)
        }
      }
    }
    expect(hits).toEqual([])
  })

  it('keeps the removed component keys out of every catalogue', () => {
    const hits: string[] = []
    for (const locale of LOCALES) {
      const path = join(ROOT, 'locales', locale, 'components.json')
      const catalogue = JSON.parse(readFileSync(path, 'utf8')) as Record<string, string>
      for (const key of REMOVED_KEYS) {
        if (key in catalogue) hits.push(`${path}: ${key}`)
      }
    }
    expect(hits).toEqual([])
  })
})

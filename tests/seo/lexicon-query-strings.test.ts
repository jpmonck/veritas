import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

import { describe, expect, it } from 'vitest'

/**
 * The files that re-open the query-string queue if a `?` returns.
 *
 * Measured 2026-11-24: ~12,700 URLs Google knew but the sitemap did not were
 * query-string variants emitted by these components — `/study?q=…` from an
 * entry page and `/lexicon/<id>?language=…` from the browser, chapter lexicon
 * and chapter key words. The 2026-11-24 pass removed them, and `AGENTS.md`
 * names these files as the ones to check. A test that only checked the href
 * builder would miss an inline template literal, so this reads the emitted
 * `href` attributes directly.
 *
 * The 2026-11-25 tail pass added the last page-link emit sites: the corpus
 * analysis language switch (now `/lexicon/analysis/<language>`), the corpus
 * synthesis link to it, the translation chooser (now a GET form) and the
 * `/create` tabs (now buttons). The class-wide assertion below covers every
 * `?language=` anchor in `components/` and `app/`, not only these files.
 */
const EMITTING_FILES = [
  'components/lexicon-entry.tsx',
  'components/chapter-passage.tsx',
  'components/phrase-results.tsx',
  'components/lexicon-browser.tsx',
  'components/chapter-lexicon.tsx',
  'components/lexicon-corpus-analysis.tsx',
  'components/lexicon-corpus-synthesis.tsx',
  'lib/seo/lexicon-href.ts',
] as const

function source(file: string): string {
  return readFileSync(join(process.cwd(), file), 'utf8')
}

/** Every `.ts`/`.tsx` file under a directory, as paths relative to the repo. */
function sourceFiles(dir: string): string[] {
  return readdirSync(join(process.cwd(), dir), { withFileTypes: true }).flatMap((entry) => {
    if (entry.name === 'node_modules' || entry.name.startsWith('.')) return []
    const path = join(dir, entry.name)
    if (entry.isDirectory()) return sourceFiles(path)
    return /\.(ts|tsx)$/.test(entry.name) ? [path] : []
  })
}

/** The three shapes an `href` is written in: a literal and two expression forms. */
const HREF_PATTERNS = [/href=\{([^}]*)\}/g, /href="([^"]*)"/g, /href='([^']*)'/g] as const

/**
 * The query-state spellings that must never be emitted as an anchor `href`.
 *
 * Each selects a view of one indexable page, so an anchor spelling it out is a
 * crawlable duplicate of that page rather than a document of its own:
 * `?language=` was the Aramaic hint (641 discovered URLs) and `/search?` is the
 * search page's category/tab state (33 anchors across 22 `app/` files, closed
 * 2026-11-26). Client-side `router.push` calls are not anchors and stay: they
 * are how the search box and the create/nav controls perform the same state
 * change without putting a URL in server HTML.
 *
 * `/api/` hrefs are downloads (`/api/word-study/export?format=…` answers
 * `Content-Disposition: attachment`, and robots.txt disallows `/api`), not
 * pages, and are exempt.
 */
const FORBIDDEN_HREF_QUERY_STATE = ['?language=', '/search?'] as const

/**
 * Genuine exemptions, each with its reason. Empty is the correct state: an
 * entry here is a decision someone made, not a default.
 */
const ALLOWED_QUERY_HREFS: ReadonlyArray<{
  file: string
  href: string
  reason: string
}> = []

describe('no emitted href is a query string', () => {
  it.each(EMITTING_FILES)('%s', (file) => {
    const text = source(file)
    for (const match of text.matchAll(/href=\{([^}]*)\}/g)) {
      expect(match[1], `${file} emits ${match[0]}`).not.toContain('?')
    }
    for (const match of text.matchAll(/href="([^"]*)"/g)) {
      expect(match[1], `${file} emits ${match[0]}`).not.toContain('?')
    }
  })

  it('no rendered page anywhere emits an anchor href carrying query state', () => {
    // The Aramaic hint was 641 discovered URLs and the class was reintroduced
    // once through the analysis page; the `/search` view state was 33 more.
    // Reading every emitted `href` under `components/` and `app/` is cheap and
    // misses nothing a page-level crawl of 29,155 URLs would eventually find.
    const offenders: string[] = []
    for (const file of [...sourceFiles('components'), ...sourceFiles('app')]) {
      const text = source(file)
      for (const pattern of HREF_PATTERNS) {
        for (const match of text.matchAll(pattern)) {
          const value = match[1]
          if (value.startsWith('/api/')) continue
          if (!FORBIDDEN_HREF_QUERY_STATE.some((needle) => value.includes(needle))) continue
          if (
            ALLOWED_QUERY_HREFS.some(
              (allowed) => allowed.file === file && allowed.href === value,
            )
          ) {
            continue
          }
          offenders.push(`${file}: ${match[0]}`)
        }
      }
    }
    expect(offenders).toEqual([])
  })

  it('keeps the nav disclosure data free of query-bearing hrefs', () => {
    // `href:` in the item catalogue is data, not an `href=` attribute, so the
    // class-wide scan above cannot see it. The disclosure renders a button for
    // items with `query` and builds the URL only on click.
    const text = source('components/navigation.tsx')
    expect(text).not.toMatch(/href:\s*[`"'][^`"']*\?/)
    expect(text).toContain('itemHref(item)')
  })

  it('routes the guide search controls through the shared form', () => {
    // `/search` is one indexable page; its category/tab are state on it. These
    // two are the shapes every converted call site uses: a form around a
    // submit button (and never a `/search/<category>` path family).
    expect(source('components/search-control.tsx')).toContain('action="/search"')
    expect(source('components/search-control.tsx')).toContain('method="get"')
    expect(source('app/docs/augustine-chat/page.tsx')).toContain('<SearchControl')
  })

  it('has no `?language=` interpolation anywhere in the builder', () => {
    // The comments in this module name the old spelling; only executable code
    // matters, so look for the interpolated form the components used.
    expect(source('lib/seo/lexicon-href.ts')).not.toContain('?language=${')
  })

  it('routes every linked entry through the builder', () => {
    // An inline `/lexicon/${…}` template can drift from the rule; the builder
    // cannot. These three render entry lists from stored rows.
    expect(source('components/chapter-passage.tsx')).toContain(
      'lexiconEntryHref(word.strongs, word.language)',
    )
    expect(source('components/lexicon-browser.tsx')).toContain(
      'lexiconEntryHref(word.strongsNumber, word.language)',
    )
    expect(source('components/chapter-lexicon.tsx')).toContain(
      'lexiconEntryHref(word.strongsNumber, word.language)',
    )
    expect(source('lib/services/heard-word-search.ts')).toContain(
      'lexiconEntryHref(strongsNumber, language)',
    )
  })

  it('routes both analysis switches through the path builder', () => {
    // `?language=` selected the corpus and made each view a second URL for the
    // Hebrew page. The builder is the one place that decides the address.
    expect(source('components/lexicon-corpus-analysis.tsx')).toContain(
      'analysisPath(candidate)',
    )
    expect(source('components/lexicon-corpus-synthesis.tsx')).toContain(
      'analysisPath(analyses[0]?.language)',
    )  })

  it('keeps the Aramaic course data on the path form', () => {
    // The courses are static lesson data, not a component: 471 stored
    // `href: '/lexicon/H####?language=aramaic'` strings were the bulk of the
    // 641 discovered URLs. Read every module so a new lesson cannot reintroduce
    // one.
    const dir = join(process.cwd(), 'lib/language-courses')
    const offenders = readdirSync(dir)
      .filter((file) => file.endsWith('.ts'))
      .filter((file) => readFileSync(join(dir, file), 'utf8').includes('?language='))
    expect(offenders).toEqual([])
  })
})

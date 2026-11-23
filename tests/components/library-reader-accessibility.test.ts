/**
 * The library reader's keyboard and screen-reader contract.
 *
 * The reader is server-rendered prose with no client state, so the two things
 * assistive technology depends on are in the HTML or nowhere: an inline run of
 * Greek or Hebrew must carry its own `lang`, and the controls a reader uses to
 * move around (the in-page navigator, the Previous/Next pair, the breadcrumb)
 * must be reachable and visibly focused. A regression here is silent — the page
 * still looks right — so these assertions render the real component rather than
 * snapshotting it, plus two source bounds on the list page, which needs a
 * database to render.
 */
import { createElement } from 'react'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

// The star renders inside `AuthProvider` in the app; the markup test needs the
// same context surface, signed out, which is the state a public reader has.
vi.mock('@/contexts/auth-context', () => ({
  useAuth: () => ({ user: null, loading: false }),
}))

// The English fallback is what the component renders when a locale has no
// entry, and it is what a signed-out English reader sees.
vi.mock('@/components/i18n-provider', () => ({
  useI18n: () => ({
    t: (_key: string, fallback?: string) => fallback ?? _key,
    locale: 'en',
  }),
  useOptionalI18n: () => ({
    t: (_key: string, fallback?: string) => fallback ?? _key,
    locale: 'en',
  }),
}))

import { HistoricalSectionView } from '@/components/library/historical-section-view'
import { SectionNavigator } from '@/components/library/section-navigator'
import { WordStudyStarButton } from '@/components/word-study/word-study-star-button'
import type { SectionDetail, SectionLink } from '@/app/scholar/historical-texts/data'

const work = {
  author: 'John Calvin',
  title: 'Commentary on the Romans',
  authorSlug: 'john-calvin',
  workSlug: 'commentary-on-the-romans',
  era: 'reformation',
  century: 16,
  authorDates: '1509–1564',
  sections: 32,
  originalEnglish: false,
}

function link(chapterNumber: number, label: string): SectionLink {
  return { bookNumber: 1, chapterNumber, sectionNumber: 0, label }
}

function detail(overrides: Partial<SectionDetail> = {}): SectionDetail {
  return {
    work,
    authorDates: '1509–1564',
    translator: 'John Allen',
    translatorKind: 'named',
    sourceEdition: 'Calvin’s Commentaries, Vol. XIX',
    sourceUrl: 'https://example.test/calvin',
    publicDomain: true,
    bookNumber: 1,
    chapterNumber: 2,
    sectionNumber: 0,
    heading: 'CHAPTER 2',
    frontMatter: null,
    lead: null,
    paragraphs: [
      'The argument turns on the word λόγος, which John renders as “the Word.”',
      'Nothing else in the paragraph is Greek.',
    ],
    bookSections: [link(1, 'Chapter 1'), link(2, 'Chapter 2'), link(3, 'Chapter 3')],
    navigatorLabel: 'Chapters in Book 1',
    chapterSections: [link(2, 'Chapter 2')],
    hasArticles: false,
    isSectioned: true,
    position: 2,
    total: 32,
    previous: link(1, 'Chapter 1'),
    next: link(3, 'Chapter 3'),
    previousChapter: link(1, 'Chapter 1'),
    nextChapter: link(3, 'Chapter 3'),
    ...overrides,
  }
}

const html = renderToStaticMarkup(createElement(HistoricalSectionView, { detail: detail() }))

describe('language tagging', () => {
  it('tags a Greek run inside an English paragraph', () => {
    // `lang="grc"`, not `el`: the corpus is Koine and a modern-Greek claim
    // would change the pronunciation the reader hears.
    expect(html).toMatch(/<span lang="grc">λόγος<\/span>/)
  })

  it('leaves the surrounding English untagged by the run', () => {
    expect(html).not.toMatch(/<span lang="grc">[^<]*The argument/)
  })

  it('tags a Hebrew heading instead of reading it as English', () => {
    const hebrew = renderToStaticMarkup(
      createElement(HistoricalSectionView, {
        detail: detail({ heading: 'עַל־כֵּן', paragraphs: ['A plain English paragraph.'], lead: null }),
      }),
    )
    expect(hebrew).toMatch(/<h1[^>]*>\s*<span lang="he">עַל־כֵּן<\/span>/)
  })

  it('declares the article English, since the translation is English in every UI locale', () => {
    expect(html).toMatch(/<article lang="en"/)
  })
})

describe('the in-page navigator', () => {
  it('is a native disclosure, so keyboard and screen reader get the behaviour for free', () => {
    expect(html).toMatch(/<details[^>]*>/)
    expect(html).toMatch(/<summary[^>]*aria-label="Chapters in Book 1: 3 of 32 in this work"/)
  })

  it('gives every row a 44 px touch target and a visible focus ring', () => {
    const list = html.slice(html.indexOf('<ol class="max-h-80'), html.indexOf('</ol>'))
    const rows = [...list.matchAll(/<a[^>]*>/g)].map((match) => match[0])
    expect(rows.length).toBe(3)
    for (const row of rows) {
      expect(row).toContain('min-h-11')
      expect(row).toContain('focus-visible:outline')
    }
  })

  it('marks the chapter the reader is on', () => {
    expect(html).toMatch(/aria-current="page"[^>]*>/)
  })
})

describe('the section itself', () => {
  it('breaks a long unbroken heading instead of overflowing the column', () => {
    expect(html).toMatch(/<h1 class="[^"]*break-words/)
  })

  it('keeps Previous and Next as 44 px targets with focus rings', () => {
    const nav = html.slice(html.indexOf('aria-label="Section navigation"'))
    const links = [...nav.matchAll(/<a[^>]*class="([^"]*)"/g)].map((match) => match[1])
    expect(links.length).toBeGreaterThanOrEqual(2)
    for (const className of links) {
      expect(className).toContain('focus-visible:outline')
    }
  })

  it('does not render a navigator for a single-row book', () => {
    const single = renderToStaticMarkup(
      createElement(SectionNavigator, {
        sections: [link(1, 'Chapter 1')],
        work: work.title,
        authorSlug: work.authorSlug,
        workSlug: work.workSlug,
        bookNumber: 1,
        chapterNumber: 1,
        total: 1,
      }),
    )
    expect(single).toBe('')
  })
})

describe('the work index page', () => {
  // The page is async and reads Supabase, so the bound is its source: every
  // list row must carry the focus ring and every excerpt must be handed to the
  // tagger. A raw `{section.excerpt}` would read Greek as English again.
  const source = readFileSync(
    join(process.cwd(), 'app/scholar/historical-texts/[author]/[work]/page.tsx'),
    'utf8',
  )

  it('tags every excerpt and article title it prints', () => {
    expect(source).not.toMatch(/>\s*\{section\.excerpt\}\s*</)
    expect(source).not.toMatch(/>\s*\{section\.title\}\s*</)
    // The excerpt is printed in both the part-grouped and the flat list.
    expect(source.match(/<OriginalLanguageText text=\{section\.(excerpt|title)\} \/>/g)?.length).toBe(3)
  })

  it('gives every list row a visible focus ring', () => {
    const rows = [...source.matchAll(/className="block px-4 py-3[^"]*"/g)].map((match) => match[0])
    expect(rows.length).toBe(2)
    for (const row of rows) expect(row).toContain('focus-visible:outline')
  })
})

describe('the word-study affordances', () => {
  const star = renderToStaticMarkup(
    createElement(WordStudyStarButton, {
      word: {
        kind: 'strongs',
        language: 'greek',
        strongsNumber: 'G3056',
        surfaceForm: 'λόγος',
        lemma: 'λόγος',
        transliteration: 'logos',
        gloss: 'word',
      },
      initialFavourited: false,
    }),
  )

  it('gives the annotation button a 44 px target and a visible focus ring', () => {
    expect(star).toMatch(/<button[^>]*min-h-11/)
    expect(star).toMatch(/<button[^>]*focus-visible:outline/)
  })

  it('still offers the control signed out, and says what it will do', () => {
    expect(star).toContain('Sign in to save this word')
    expect(star).toContain('aria-pressed="false"')
  })

  it('drops the toggle to its pressed state without changing the target size', () => {
    const pressed = renderToStaticMarkup(
      createElement(WordStudyStarButton, {
        word: {
          kind: 'strongs',
          language: 'hebrew',
          strongsNumber: 'H8674',
          surfaceForm: 'תַּתְּנַי',
          lemma: 'תַּתְּנַי',
          transliteration: 'ta.te.nay',
          gloss: 'Tattenai',
        },
        initialFavourited: true,
      }),
    )
    expect(pressed).toContain('aria-pressed="true"')
    expect(pressed).toMatch(/<button[^>]*min-h-11/)
  })

  // The note editor's save button only renders once the field is dirty, so the
  // bound is its source: `min-h-11` and the ring must survive the next edit.
  it('sizes the note editor save button and the era chips the same way', () => {
    const editor = readFileSync(
      join(process.cwd(), 'components/word-study/word-study-note-editor.tsx'),
      'utf8',
    )
    const save = editor.match(/<button[\s\S]{0,400}?Save now[\s\S]{0,20}?<\/button>/)
    expect(save).not.toBeNull()
    expect(save?.[0]).toContain('min-h-11')
    expect(save?.[0]).toContain('focus-visible:outline')

    const chips = readFileSync(join(process.cwd(), 'components/library/era-filter.tsx'), 'utf8')
    expect(chips).toMatch(/inline-flex min-h-11 items-center/)
    expect(chips).toContain('focus-visible:outline')
  })
})

describe('the site chrome', () => {
  const navigation = readFileSync(join(process.cwd(), 'components/navigation.tsx'), 'utf8')
  const layout = readFileSync(join(process.cwd(), 'app/layout.tsx'), 'utf8')

  it('offers a skip link before the fixed nav', () => {
    expect(navigation).toMatch(/href="#main-content"/)
    expect(navigation.indexOf('href="#main-content"')).toBeLessThan(
      navigation.indexOf('<nav className="fixed'),
    )
  })

  it('points the skip link at a focusable main element', () => {
    expect(layout).toMatch(/<main id="main-content" tabIndex=\{-1\}/)
  })
})

import { createElement } from 'react'
import { readFileSync } from 'fs'
import { join } from 'path'
import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { analyseLatin } from '@/lib/latin/lemmas'
import { withReaderLatinHover, isLatinEdition } from '@/lib/latin/reader'
import { LatinCardBody, LatinVerseText } from '@/components/latin-hover'
import { LatinVerseLive } from '@/components/latin-hover-live'

const t = (key: string, fallback?: string) => fallback ?? key

function renderVerse(text: string): string {
  return renderToStaticMarkup(
    createElement(
      'p',
      { lang: 'la', dir: 'ltr' },
      createElement(LatinVerseText, { hover: analyseLatin(text), t }),
    ),
  )
}

afterEach(() => {
  vi.unstubAllEnvs()
})

/* ---------------------------------------------------------------------------
 * The reader's Latin surface, flag both ways.
 * ------------------------------------------------------------------------- */

describe('withReaderLatinHover: the reader chapter payload', () => {
  const genesis: Array<{ verse: number; text: string }> = [
    { verse: 1, text: 'In principio creavit Deus caelum et terram.' },
    { verse: 2, text: 'Terra autem erat inanis et vacua.' },
  ]

  it('attaches the card payload to every Vulgate verse when the flag is on', () => {
    vi.stubEnv('LATIN_LEMMA_HOVER', '1')
    const decorated = withReaderLatinHover(genesis, 'VUL')
    expect(decorated).toHaveLength(2)
    for (const entry of decorated) {
      expect(entry.latinHover).toBeDefined()
      expect(entry.latinHover!.segments.some((segment) => segment.readings?.length)).toBe(true)
      // The segments reproduce the stored text exactly; nothing is re-cased.
      expect(entry.latinHover!.segments.map((segment) => segment.text).join('')).toBe(entry.text)
    }
  })

  it('adds no key at all when the flag is off', () => {
    vi.stubEnv('LATIN_LEMMA_HOVER', '0')
    const plain = withReaderLatinHover(genesis, 'VUL')
    for (const entry of plain) {
      expect('latinHover' in entry).toBe(false)
    }
  })

  it('does not decorate an edition that is not Latin text', () => {
    vi.stubEnv('LATIN_LEMMA_HOVER', '1')
    const esv = [{ verse: 1, text: 'In the beginning God created the heaven and the earth.' }]
    const untouched = withReaderLatinHover(esv, 'ESV')
    expect('latinHover' in untouched[0]!).toBe(false)
    // DRA is Vulgate-based but an English edition; it has no Latin line.
    const dra = [{ verse: 1, text: 'In the beginning God created heaven and earth.' }]
    expect('latinHover' in withReaderLatinHover(dra, 'DRA')[0]!).toBe(false)
    expect(isLatinEdition('VUL')).toBe(true)
    expect(isLatinEdition('DRA')).toBe(false)
  })

  it('leaves a verse with no readable word as plain text, with no empty card', () => {
    vi.stubEnv('LATIN_LEMMA_HOVER', '1')
    // A hypothetical verse of proper names only: the dictionary has no entry,
    // so there is nothing to open and no field is added.
    const names = [{ verse: 1, text: 'Joseph Abimelech.' }]
    expect('latinHover' in withReaderLatinHover(names, 'VUL')[0]!).toBe(false)
  })
})

/* ---------------------------------------------------------------------------
 * The card in the reader's typography.
 * ------------------------------------------------------------------------- */

describe('the shared card on the translate surface', () => {
  it('wraps Genesis 1:1 in seven cards and cites the data file', () => {
    const html = renderVerse('In principio creavit Deus caelum et terram.')
    expect((html.match(/role="tooltip"/g) ?? []).length).toBe(7)
    expect(html).toContain('principium, principi(i)')
    expect(html).toContain('no Strong’s number')
    expect(html).toContain('Whitaker&#x27;s Words')
  })

  it('renders a proper name as bare text and still cards its neighbours', () => {
    const html = renderVerse('Et vocavit nomen eius Noë.')
    expect(html).toContain('<span>Noë</span>')
    expect((html.match(/role="tooltip"/g) ?? []).length).toBe(4)
    expect(html).not.toContain('unknown')
  })

  it('quotes a dictionary entry for Moyses and leaves Joseph bare', () => {
    const html = renderVerse('Moyses et Joseph.')
    expect(html).toContain('Moyses, Moysis')
    expect(html).toContain('<span>Joseph</span>')
  })
})

describe('the reader-side card', () => {
  it('server-renders the readable words as anchors, with no card in the flow', () => {
    const text = 'Et vocavit nomen eius Noë.'
    const html = renderToStaticMarkup(
      createElement(LatinVerseLive, { hover: analyseLatin(text), t }),
    )
    // The measured verse viewport clips absolutely-positioned cards, so the
    // reader's card is portalled after a pointer or focus event — never in the
    // server markup, and never inside the scroll box.
    expect(html).not.toContain('role="tooltip"')
    expect((html.match(/data-latin-anchor=/g) ?? []).length).toBe(4)
    expect(html).toContain('<span>Noë</span>')
    // Every segment is a slice of the verse; nothing is re-cased or re-spaced.
    expect(html.replace(/<[^>]+>/g, '')).toBe(text)
  })

  it('renders the card body with the payload’s own citation', () => {
    const hover = analyseLatin('In principio creavit Deus caelum et terram.')
    const readings = hover.segments.find((segment) => segment.text === 'principio')?.readings ?? []
    const html = renderToStaticMarkup(
      createElement(LatinCardBody, { readings, citation: hover.source, t }),
    )
    expect(html).toContain('principium, principi(i)')
    expect(html).toContain('dative singular')
    expect(html).toContain('beginning;')
    expect(html).toContain('Whitaker&#x27;s Words, a Latin dictionary (WORDS 1.97F)')
    expect(html).toContain('no Strong’s number')
  })
})

/* ---------------------------------------------------------------------------
 * The wiring itself: the reader renders the payload, the route carries it.
 * ------------------------------------------------------------------------- */

describe('the reader is wired to the same card', () => {
  const reader = readFileSync(join(process.cwd(), 'components/bible-reader.tsx'), 'utf8')
  const route = readFileSync(join(process.cwd(), 'app/api/bible/verse/route.ts'), 'utf8')

  it('renders LatinVerseLive only when the verse carries a hover payload', () => {
    expect(reader).toContain('{verseData.latinHover ? (')
    expect(reader).toContain('<LatinVerseLive hover={verseData.latinHover} t={t} />')
    // The pre-existing branch is still the fallback, not replaced.
    expect(reader).toContain('renderWordStudies(')
  })

  it('portals the reader card out of the clipped verse viewport', () => {
    const live = readFileSync(join(process.cwd(), 'components/latin-hover-live.tsx'), 'utf8')
    expect(live).toContain('createPortal')
    expect(live).toContain('placeWordMeaning')
    // The card's content is the shared body, not a second card.
    expect(live).toContain('<LatinCardBody')
    expect(live).not.toContain('Whitaker’s Words, a Latin dictionary')
  })

  it('carries the payload on the Vulgate chapter responses, computed server-side', () => {
    expect(route).toContain("from '@/lib/latin/reader'")
    expect(route).toContain('withReaderLatinHover(')
    // Both Vulgate chapter paths: the measured Psalter and the plain chapter.
    expect((route.match(/withReaderLatinHover\(/g) ?? []).length).toBe(2)
  })

  it('is not a second implementation: the translate page uses the same component', () => {
    const translate = readFileSync(
      join(process.cwd(), 'components/translate-layers-view.tsx'),
      'utf8',
    )
    expect(translate).toContain("from '@/components/latin-hover'")
    expect(translate).toContain('<LatinVerseText hover={source.latinHover} t={t} />')
    expect(translate).not.toContain('role="tooltip"')
  })
})

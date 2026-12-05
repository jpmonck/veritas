import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { LexiconEntry, type LexiconDetail } from '@/components/lexicon-entry'
import { getLatinLexiconEntry } from '@/lib/services/latin-lexicon'

/**
 * The 46,215 uncurated Clementine forms are attested text with real verse
 * coordinates and no curated gloss. These tests pin both halves of the
 * 2026-12-05 correction: the page must render (the 2026-12-04 gate 404'd the
 * word), and it must render only what is known — no Strong's number, no
 * placeholder, no invented gloss.
 */
function entryFor(id: string): LexiconDetail {
  const entry = getLatinLexiconEntry(id)
  if (!entry) throw new Error(`Expected ${id} to be servable`)
  return { ...entry, occurrenceBooks: [] } as LexiconDetail
}

function render(id: string): string {
  return renderToStaticMarkup(
    createElement(LexiconEntry, {
      strongs: id,
      language: 'latin',
      initialEntry: entryFor(id),
    }),
  )
}

function text(html: string): string {
  return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
}

describe('an uncurated Clementine form', () => {
  const html = render('L11326')

  it('is a page, not a 404, and names itself a Clementine form', () => {
    expect(html).toContain('Clementine form L11326')
    expect(html).toContain('laudem')
    expect(html).not.toContain('not in the lexicon')
  })

  it('shows the recorded occurrences and links the verse to the reader', () => {
    expect(text(html)).toContain('Deuteronomy 26:19')
    expect(html).toContain('/read/deuteronomy/26#v19')
    expect(text(html)).toContain('Showing 1 of the 45 recorded occurrences')
  })

  it('attributes the gloss to Whitaker’s Words and names the reading', () => {
    expect(html).toContain('laudo, laudare, laudavi, laudatus')
    expect(html).toContain('present active subjunctive')
    expect(html).toContain('praise')
    expect(html).toContain('William Whitaker&#x27;s WORDS')
  })

  it('shows no Strong’s number, no placeholder and no claim of a curated entry', () => {
    const body = text(html)
    expect(body).not.toMatch(/\b[HG]\d{3,}\b/)
    expect(body).not.toMatch(/coming soon|placeholder|definition unavailable/i)
    expect(body).not.toContain('curated Veritas entry')
    expect(html).toContain('Latin has no Strong’s number')
  })
})

describe('a form Whitaker’s Words cannot read', () => {
  const html = render('L56215')

  it('says no published definition is imported rather than inventing one', () => {
    expect(text(html)).toContain('No published definition is imported for this Clementine form,')
    expect(text(html)).toContain('does not supply a gloss')
    expect(html).not.toContain('No published reference work is imported for the Latin lexicon')
  })

  it('still shows the attestation and no invented gloss', () => {
    expect(text(html)).toContain('1 occurrences in the Clementine Vulgate')
    expect(text(html)).not.toMatch(/\b[HG]\d{3,}\b/)
  })
})

describe('a curated Latin entry', () => {
  const html = render('L0001')

  it('keeps its hand-written definition and is not relabelled a form', () => {
    expect(html).toContain('Latin entry L0001')
    expect(html).toContain('Word. In John 1:1 the Clementine text reads Verbum')
    expect(html).not.toContain('Clementine form L0001')
    expect(html).not.toContain('No published definition is imported')
  })
})

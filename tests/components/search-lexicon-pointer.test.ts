import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import {
  SearchLexiconPointer,
  SearchLexiconPointerView,
} from '@/components/search-lexicon-pointer'
import type { LexiconLanguage } from '@/lib/services/lexicon-catalog'
import type { WordPointerMatch } from '@/lib/services/lexicon-word-pointer'

/**
 * What the reader sees under the search heading.
 *
 * The page is a client surface; these render the presentational half directly
 * so the copy and the hrefs are pinned without a network. The gate is checked
 * through the exported container: a multi-word query must return nothing.
 */

function match(
  language: LexiconLanguage,
  strongsNumber: string,
  lemma: string,
  extra: Partial<WordPointerMatch> = {},
): WordPointerMatch {
  return {
    language,
    strongsNumber,
    lemma,
    transliteration: lemma,
    definition: '',
    curated: null,
    latin: null,
    ...extra,
  }
}

function render(props: {
  query: string
  loading?: boolean
  error?: string | null
  matches?: WordPointerMatch[]
  searched?: LexiconLanguage[]
  failed?: LexiconLanguage[]
}): string {
  return renderToStaticMarkup(
    createElement(SearchLexiconPointerView, {
      query: props.query,
      loading: props.loading ?? false,
      error: props.error ?? null,
      matches: props.matches ?? [],
      searched: props.searched ?? [],
      failed: props.failed ?? [],
    }),
  )
}

function text(html: string): string {
  return html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[a-z]+;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function expectNoQueryHref(html: string): void {
  for (const found of html.matchAll(/href="([^"]*)"/g)) {
    expect(found[1], `emitted ${found[0]}`).not.toContain('?')
  }
}

describe('a multi-word query is untouched', () => {
  it('renders nothing for a passage or a phrase', () => {
    expect(
      renderToStaticMarkup(createElement(SearchLexiconPointer, { query: 'the good shepherd' })),
    ).toBe('')
    expect(
      renderToStaticMarkup(createElement(SearchLexiconPointer, { query: 'John 3:16' })),
    ).toBe('')
  })

  it('does render a lookup line for one word', () => {
    const html = renderToStaticMarkup(createElement(SearchLexiconPointer, { query: 'Laudem' }))
    expect(text(html)).toContain('Looking up')
    expect(text(html)).toContain('Laudem')
    expect(text(html)).toContain('lexicon')
  })
})

describe('a single word that the lexicon has', () => {
  it('labels the language, lemma, transliteration and stored gloss', () => {
    const html = render({
      query: 'love',
      matches: [
        match('greek', 'G26', 'ἀγάπη', { transliteration: 'agapē', definition: 'love' }),
      ],
      searched: ['greek', 'hebrew'],
    })

    const shown = text(html)
    expect(shown).toContain('The lexicon has this word.')
    expect(shown).toContain('Greek')
    expect(shown).toContain('ἀγάπη')
    expect(shown).toContain('agapē')
    expect(shown).toContain('love')
    expect(shown).toContain('G26')
    expect(html).toContain('href="/lexicon/G26"')
    expectNoQueryHref(html)
  })

  it('says the lexicon has these words when more than one matched', () => {
    const html = render({
      query: 'love',
      matches: [
        match('greek', 'G26', 'ἀγάπη', { definition: 'love' }),
        match('hebrew', 'H157', 'אָהֵב', { definition: 'to love' }),
      ],
      searched: ['greek', 'hebrew'],
    })
    expect(text(html)).toContain('The lexicon has these words.')
  })
})

describe('an uncurated Latin form is labelled and carries no Strong number', () => {
  const html = render({
    query: 'Laudem',
    matches: [
      match('latin', 'L11326', 'laudem', {
        curated: false,
        definition: '',
        latin: {
          lemma: 'laus',
          gloss: 'praise, glory',
          parse: 'accusative singular feminine',
        },
      }),
    ],
    searched: ['greek', 'hebrew', 'aramaic', 'latin'],
  })

  it('labels the Clementine form as uncurated and shows the Whitaker reading', () => {
    const shown = text(html)
    expect(shown).toContain('Latin')
    expect(shown).toContain('laudem')
    expect(shown).toContain('praise, glory')
    expect(shown).toContain('Whitaker')
    expect(shown).toContain('Uncurated Clementine Vulgate form')
    expect(shown).toContain('laus')
  })

  it('prints no Strong number for Latin, only its entry address in the href', () => {
    const shown = text(html)
    expect(shown.toLowerCase()).not.toContain('strong')
    expect(shown).not.toContain('L11326')
    expect(html).toContain('href="/lexicon/L11326"')
    expectNoQueryHref(html)
  })

  it('says no definition is imported when Whitaker could not read the form', () => {
    const fallback = render({
      query: 'xyz',
      matches: [match('latin', 'L99999', 'xyz', { curated: false, definition: '', latin: null })],
      searched: ['latin'],
    })
    expect(text(fallback)).toContain('no published definition is imported for this form')
  })
})

describe('a bare Strong’s number is shown as the several words it names', () => {
  const html = render({
    query: '430',
    matches: [
      match('greek', 'G430', 'ἀνέχομαι', { definition: 'to endure' }),
      match('hebrew', 'H430', 'אֱלֹהִים', { definition: 'God' }),
    ],
    searched: ['greek', 'hebrew', 'aramaic'],
  })

  it('keeps both matches with their own ids and languages', () => {
    const shown = text(html)
    expect(shown).toContain('G430')
    expect(shown).toContain('H430')
    expect(shown).toContain('Greek')
    expect(shown).toContain('Hebrew')
    expect(html).toContain('href="/lexicon/G430"')
    expect(html).toContain('href="/lexicon/H430"')
  })

  it('says why both are shown instead of claiming one word', () => {
    const shown = text(html)
    expect(shown).toContain('is a Strong’s number')
    expect(shown).toContain('G430 in Greek')
    expect(shown).toContain('H430 in Hebrew')
    expect(shown).toContain('every one is shown')
    expect(shown).not.toContain('The lexicon has these words.')
  })
})

describe('a single word that matches nothing states the miss', () => {
  const html = render({
    query: 'zzzzq',
    matches: [],
    searched: ['greek', 'hebrew', 'aramaic', 'latin'],
  })

  it('names the languages that were searched and calls it a miss', () => {
    const shown = text(html)
    expect(shown).toContain('No lexicon entry in Greek, Hebrew, Aramaic and Latin matched')
    expect(shown).toContain('zzzzq')
    expect(shown).not.toContain('could not be read')
  })

  it('offers the lexicon browser own search as a GET form, never a query href', () => {
    expect(html).toContain('action="/lexicon"')
    expect(html).toContain('method="get"')
    expect(html).toContain('name="q" value="zzzzq"')
    expect(html).toContain('Search the lexicon for')
    expectNoQueryHref(html)
  })

  it('names a single language when only one was read', () => {
    const greek = render({ query: 'λόγος', matches: [], searched: ['greek'] })
    expect(text(greek)).toContain('No Greek entry matched')
  })
})

describe('a failed read is not reported as a miss', () => {
  it('says the lexicon could not be read instead of claiming no entry', () => {
    const html = render({ query: 'Laudem', error: 'Supabase is not configured' })
    const shown = text(html)
    expect(shown).toContain('could not be read')
    expect(shown).toContain('Laudem')
    expect(shown).not.toContain('No lexicon entry')
  })
})

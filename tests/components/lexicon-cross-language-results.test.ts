import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { LexiconSearchResults, type LexiconResultGroup } from '@/components/lexicon-browser'
import type { LexiconEntry, LexiconLanguage } from '@/lib/services/lexicon-catalog'

/**
 * The result list the reader sees when one search spans languages.
 *
 * The API and service tests pin which language answers; this pins how the
 * answer is presented: the selected language's group leads, every other group
 * carries its own language heading, and when the selected language had no
 * match the page says so instead of silently moving the reader to another
 * language. Entry links go through `lexiconEntryHref`, so no href carries a
 * query string.
 */

function word(
  language: LexiconLanguage,
  strongsNumber: string,
  lemma: string,
  extra: Partial<LexiconEntry> = {},
): LexiconEntry {
  return {
    language,
    strongsNumber,
    lemma,
    transliteration: strongsNumber.toLowerCase(),
    phonetic: '',
    definition: '',
    partOfSpeech: '',
    frequency: 1,
    semanticDomain: [],
    ...extra,
  }
}

function render(props: {
  language: LexiconLanguage
  query: string
  groups: LexiconResultGroup[]
  searched?: LexiconLanguage[]
  failed?: LexiconLanguage[]
  otherLimit?: number
}): string {
  return renderToStaticMarkup(
    createElement(LexiconSearchResults, {
      language: props.language,
      query: props.query,
      groups: props.groups,
      searched: props.searched ?? props.groups.map((group) => group.language),
      failed: props.failed ?? [],
      otherLimit: props.otherLimit ?? 10,
      loading: false,
      error: null,
      hasMore: false,
      onMore: () => {},
    }),
  )
}

function text(html: string): string {
  return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
}

describe('a typed word found in another language', () => {
  const html = render({
    language: 'greek',
    query: 'Laudem',
    groups: [
      { language: 'greek', words: [] },
      { language: 'hebrew', words: [] },
      { language: 'aramaic', words: [] },
      { language: 'latin', words: [word('latin', 'L11326', 'laudem', { definition: '' })] },
    ],
    searched: ['greek', 'hebrew', 'aramaic', 'latin'],
  })

  it('states plainly that the selected language had no match', () => {
    expect(text(html)).toContain('No Greek entry matched “Laudem”.')
    expect(text(html)).toContain('The match is in Latin.')
  })

  it('labels the result with its own language and links the Latin path', () => {
    expect(text(html)).toContain('Latin')
    expect(html).toContain('href="/lexicon/L11326"')
    expect(html).not.toContain('href="/lexicon/L11326?')
  })

  it('does not print an empty group for a language that matched nothing', () => {
    expect(html.match(/<section/g) ?? []).toHaveLength(1)
  })
})

describe('a typed word answered by several languages', () => {
  const html = render({
    language: 'greek',
    query: 'love',
    groups: [
      { language: 'greek', words: [word('greek', 'G26', 'ἀγάπη', { definition: 'love' })] },
      { language: 'hebrew', words: [word('hebrew', 'H157', 'אָהֵב', { definition: 'love' })] },
      { language: 'aramaic', words: [] },
    ],
  })

  it('keeps the selected language first and heads each group', () => {
    const greek = html.indexOf('href="/lexicon/G26"')
    const hebrew = html.indexOf('href="/lexicon/H157"')
    expect(greek).toBeGreaterThan(-1)
    expect(hebrew).toBeGreaterThan(greek)
    expect(text(html)).toContain('Greek')
    expect(text(html)).toContain('Hebrew')
  })

  it('does not claim the selected language missed', () => {
    expect(text(html)).not.toContain('entry matched')
  })

  it('discloses the cap on the other languages', () => {
    expect(text(html)).toContain('Each other language shows up to 10 matches.')
  })

  it('never emits a query string for an entry', () => {
    for (const match of html.matchAll(/href="([^"]*)"/g)) {
      expect(match[1]).not.toContain('?')
    }
  })
})

describe('a single-language answer keeps the plain list', () => {
  const html = render({
    language: 'greek',
    query: 'logos',
    groups: [{ language: 'greek', words: [word('greek', 'G3056', 'λόγος', { definition: 'word' })] }],
  })

  it('links the Greek entry and adds no cross-language notice', () => {
    expect(html).toContain('href="/lexicon/G3056"')
    expect(text(html)).not.toContain('entry matched')
    expect(html).not.toContain('<h2')
  })
})

describe('an Aramaic result keeps its own address', () => {
  it('links /lexicon/aramaic/H#### rather than the Hebrew row', () => {
    const html = render({
      language: 'greek',
      query: 'hesed',
      groups: [
        { language: 'greek', words: [] },
        {
          language: 'aramaic',
          words: [word('aramaic', 'H2632', 'חֶסֶד', { definition: 'mercy' })],
        },
      ],
    })
    expect(html).toContain('href="/lexicon/aramaic/H2632"')
    expect(html).not.toContain('href="/lexicon/H2632"')
  })
})

describe('a language that could not be read is named, not called empty', () => {
  const html = render({
    language: 'greek',
    query: 'Laudem',
    groups: [
      { language: 'greek', words: [] },
      { language: 'latin', words: [word('latin', 'L11326', 'laudem')] },
    ],
    searched: ['greek', 'latin'],
    failed: ['hebrew'],
  })

  it('says the catalogue could not be read', () => {
    expect(text(html)).toContain('The Hebrew catalogue could not be read')
    expect(text(html)).toContain('No Greek entry matched “Laudem”.')
  })
})

describe('a bare Strong’s number shows every word it names', () => {
  const html = render({
    language: 'greek',
    query: '430',
    groups: [
      { language: 'greek', words: [word('greek', 'G430', 'ἀνέχομαι', { definition: 'to endure' })] },
      { language: 'hebrew', words: [word('hebrew', 'H430', 'אֱלֹהִים', { definition: 'God' })] },
      { language: 'aramaic', words: [] },
    ],
    searched: ['greek', 'hebrew', 'aramaic'],
  })

  it('heads both groups and links each entry’s own id', () => {
    const greek = html.indexOf('href="/lexicon/G430"')
    const hebrew = html.indexOf('href="/lexicon/H430"')
    expect(greek).toBeGreaterThan(-1)
    expect(hebrew).toBeGreaterThan(greek)
    expect(text(html)).toContain('Greek')
    expect(text(html)).toContain('Hebrew')
  })

  it('says why two entries are shown instead of choosing one', () => {
    const shown = text(html)
    expect(shown).toContain('is a Strong’s number')
    expect(shown).toContain('G430 (Greek)')
    expect(shown).toContain('H430 (Hebrew)')
    expect(shown).toContain('different words, so all are shown')
  })

  it('does not call the selected language a miss', () => {
    expect(text(html)).not.toContain('entry matched')
  })

  // A numeral short-circuits to one exact entry per numbering, so no page cap
  // applies. "Each other language shows up to 10 matches" describes a limit
  // the reader is not seeing, next to two entries that are each exact.
  it('does not describe a page cap that a numeral never used', () => {
    expect(text(html)).not.toContain('Each other language shows up to')
  })
})

describe('a numeral while Latin is selected', () => {
  const html = render({
    language: 'latin',
    query: '430',
    groups: [
      { language: 'greek', words: [word('greek', 'G430', 'ἀνέχομαι', { definition: 'to endure' })] },
      { language: 'hebrew', words: [word('hebrew', 'H430', 'אֱלֹהִים', { definition: 'God' })] },
      { language: 'aramaic', words: [] },
    ],
    searched: ['greek', 'hebrew', 'aramaic'],
  })

  it('does not claim a Latin read that never happened', () => {
    const shown = text(html)
    expect(shown).not.toContain('No Latin entry matched')
    expect(shown).toContain('Latin has no Strong’s numbers')
    expect(shown).toContain('H430 (Hebrew)')
    expect(shown).toContain('G430 (Greek)')
  })
})

describe('a bare number that names nothing is a plain miss', () => {
  const html = render({
    language: 'greek',
    query: '99999',
    groups: [
      { language: 'greek', words: [] },
      { language: 'hebrew', words: [] },
      { language: 'aramaic', words: [] },
    ],
    searched: ['greek', 'hebrew', 'aramaic'],
  })

  it('names every language read and does not suggest another spelling', () => {
    const shown = text(html)
    expect(shown).toContain('No entry in Greek, Hebrew and Aramaic carries the number “99999”.')
    expect(shown).not.toContain('Try another spelling of the sound')
    expect(shown).not.toContain('could not be read')
  })
})

describe('a word that matches nothing', () => {
  it('names the languages that were searched, not "anywhere"', () => {
    const html = render({
      language: 'greek',
      query: 'zzzzq',
      groups: [
        { language: 'greek', words: [] },
        { language: 'hebrew', words: [] },
        { language: 'aramaic', words: [] },
        { language: 'latin', words: [] },
      ],
      searched: ['greek', 'hebrew', 'aramaic', 'latin'],
    })
    expect(text(html)).toContain(
      'No entry in Greek, Hebrew, Aramaic and Latin matched “zzzzq”.',
    )
  })
})

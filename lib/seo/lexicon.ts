import { cache } from 'react'

import {
  getLexiconEntrySummary,
  type LexiconEntryDetail,
  type LexiconLanguage,
} from '@/lib/services/lexicon-catalog'
import {
  getLexiconCorpusStats,
  getLexiconReferenceGroups,
  type LexiconCorpusStats,
  type LexiconReferenceGroup,
} from '@/lib/services/lexicon-reference'
import { siteUrl } from '@/lib/site'

/**
 * What the lexicon detail page needs before it renders, read once per request.
 *
 * `generateMetadata` and the page component both want the entry, and both run
 * in the same render, so the loader is wrapped in React `cache`: one summary
 * read, one reference-works read and one corpus read per request rather than
 * two of each. The client component still performs its own full read through
 * `/api/lexicon/[strongs]` for the interactive occurrence index.
 */
export type LexiconPageData = {
  entry: LexiconEntryDetail
  references: LexiconReferenceGroup[]
  corpus: LexiconCorpusStats | null
}

export const lexiconPageData = cache(
  async (strongs: string, language?: string): Promise<LexiconPageData | null> => {
    const entry = await getLexiconEntrySummary(strongs, language)
    if (!entry) return null

    const [references, corpus] = await Promise.all([
      getLexiconReferenceGroups(entry.strongsNumber),
      getLexiconCorpusStats(entry.strongsNumber),
    ])

    return { entry, references, corpus }
  },
)

const LANGUAGE_LABEL: Record<LexiconLanguage, string> = {
  greek: 'Greek',
  hebrew: 'Hebrew',
  aramaic: 'Aramaic',
  latin: 'Latin',
}

/**
 * The first senses of the gloss, kept under a length budget.
 *
 * A title is read at a glance in a result list, so "God, gods, divine beings"
 * earns its space where the whole comma-run ("…, judges, mighty ones") would
 * be truncated mid-word by the search engine anyway. The full definition is in
 * the description and on the page; nothing here invents a sense.
 */
export function headGloss(definition: string, max = 60): string {
  const senses = definition
    .split(/[,;]/)
    .map((sense) => sense.trim())
    .filter(Boolean)
  if (senses.length === 0) return ''

  let out = senses[0]
  for (const sense of senses.slice(1)) {
    const candidate = `${out}, ${sense}`
    if (candidate.length > max) break
    out = candidate
  }
  return clip(out, max)
}

function clip(text: string, max: number): string {
  const clean = text.replace(/\s+/g, ' ').trim()
  if (clean.length <= max) return clean
  const cut = clean.slice(0, max - 1)
  const boundary = cut.lastIndexOf(' ')
  return `${(boundary > max * 0.6 ? cut.slice(0, boundary) : cut).trimEnd()}…`
}

/**
 * A title that names the word, not just its number.
 *
 * "H430 — Lexicon" is unique but tells a searcher nothing: it competes with
 * every other H-number and matches no one's query. The headword, its
 * transliteration and its leading sense are what a person actually types, and
 * all three are on the page, so all three belong in the title.
 */
export function lexiconTitle(entry: Pick<
  LexiconEntryDetail,
  'language' | 'strongsNumber' | 'lemma' | 'transliteration' | 'definition'
>): string {
  const label = LANGUAGE_LABEL[entry.language]
  const head = [entry.strongsNumber, entry.lemma].filter(Boolean).join(' ')
  const sound = entry.transliteration ? ` (${entry.transliteration})` : ''
  const gloss = headGloss(entry.definition, 34)
  const tail = gloss || `${label} word`
  return `${head}${sound} — ${tail} | Veritas ${label} Lexicon`
}

/** The description says what the page holds, with the count that makes it specific. */
export function lexiconDescription(entry: Pick<
  LexiconEntryDetail,
  'language' | 'strongsNumber' | 'lemma' | 'transliteration' | 'definition' | 'frequency'
>): string {
  const head = [entry.strongsNumber, entry.lemma].filter(Boolean).join(' ')
  const sound = entry.transliteration ? ` (${entry.transliteration})` : ''
  const gloss = clip(headGloss(entry.definition, 110), 110)
  const count =
    entry.frequency > 0
      ? `${entry.frequency.toLocaleString('en-US')} occurrences in the source lexicon`
      : 'every occurrence in the biblical text'
  const opening = gloss ? `${head}${sound}: ${gloss}.` : `${head}${sound}.`
  return `${opening} ${count}, with imported BDB, TBESH, Gesenius, TBESG and Strong's entries where they attest the word.`
}

/** Canonical path for an entry, including the language hint that selects it. */
export function lexiconPath(strongs: string, language?: string): string {
  const hint =
    language && /^(greek|hebrew|aramaic|latin)$/.test(language) ? `?language=${language}` : ''
  return `/lexicon/${encodeURIComponent(strongs)}${hint}`
}

/**
 * `DefinedTerm` is the schema.org type for exactly this page: one term, its
 * definition, and the set it belongs to. `termCode` carries the Strong's
 * number, which is how the rest of the corpus refers to the same word.
 */
export function lexiconJsonLd(
  entry: Pick<LexiconEntryDetail, 'language' | 'strongsNumber' | 'lemma' | 'transliteration' | 'definition'>,
  path: string,
): Record<string, unknown> {
  const label = LANGUAGE_LABEL[entry.language]
  const alternateNames = [entry.transliteration, entry.strongsNumber].filter(Boolean)

  return {
    '@context': 'https://schema.org',
    '@type': 'DefinedTerm',
    '@id': siteUrl(`${path}#defined-term`),
    name: entry.lemma || entry.strongsNumber,
    ...(alternateNames.length > 0 ? { alternateName: alternateNames } : {}),
    ...(entry.definition ? { description: entry.definition } : {}),
    termCode: entry.strongsNumber,
    url: siteUrl(path),
    inDefinedTermSet: {
      '@type': 'DefinedTermSet',
      name: `Veritas ${label} Lexicon`,
      url: siteUrl('/lexicon'),
    },
  }
}

/** The visible trail above an entry, as markup: Home → Lexicon → this word. */
export function lexiconBreadcrumbJsonLd(
  entry: Pick<LexiconEntryDetail, 'strongsNumber' | 'lemma'>,
  path: string,
): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: siteUrl('/'),
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Lexicon',
        item: siteUrl('/lexicon'),
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: [entry.strongsNumber, entry.lemma].filter(Boolean).join(' '),
        item: siteUrl(path),
      },
    ],
  }
}
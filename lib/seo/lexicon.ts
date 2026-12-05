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
import { lexiconPath } from '@/lib/seo/lexicon-href'

export { lexiconEntryHref, lexiconHubHref, lexiconPath } from '@/lib/seo/lexicon-href'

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
 *
 * The stored `definition` is not always a gloss. Greek rows carry Strong's
 * tail sections (`| KJV: … | Derivation: …`), Hebrew rows sometimes carry the
 * editorial apparatus (`§ 1) … Variants: … BDB: …`) and Latin rows are a
 * sentence of prose. None of that belongs in a title, so it is cut at the
 * marker rather than truncated mid-section.
 */
export function headGloss(definition: string, max = 60): string {
  // The first sentence is the gloss; what follows is commentary or a citation.
  // Splitting on commas first turned the second sentence of a prose definition
  // into a second "sense" ("Word, the Clementine keeps Verbum").
  const senses = firstSentence(glossSource(definition))
    .split(/[,;]/)
    .map((sense) => sense.replace(/(?:^|\s)\d+\)\s*/g, ' ').trim())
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

/** Known abbreviations that a sentence split must not treat as a full stop. */
const ABBREVIATION = /(?:^|\s)(?:i\.e|e\.g|cf|etc|vs|viz|no|vol|pp)$/i

/**
 * Everything before the first section marker.
 *
 * Order matters only in that `|` is the widest boundary: when a row has both,
 * the tail sections are what need to go first.
 */
function glossSource(definition: string): string {
  return definition
    .split('|')[0]
    .split('§')[0]
    .split(/Variants:|Strong's Definition:|Usage:|BDB:|Derivation:/)[0]
}

/** "Flesh. John 1:14" is a first sense plus a citation, not one sense. */
function firstSentence(text: string): string {
  const [head] = text.split(/\.\s+/)
  if (!head || head === text) return text
  return ABBREVIATION.test(head) ? text : head
}

function clip(text: string, max: number): string {
  const clean = text.replace(/\s+/g, ' ').trim()
  if (clean.length <= max) return clean
  const cut = clean.slice(0, max - 1)
  const boundary = cut.lastIndexOf(' ')
  let out = (boundary > max * 0.6 ? cut.slice(0, boundary) : cut).trimEnd()

  // Never leave an opened parenthesis dangling: "something said (including the…"
  // reads as broken markup. Drop the whole parenthetical instead, and skip the
  // ellipsis because the sense before it is complete.
  let droppedParenthetical = false
  while (openParens(out) > 0) {
    const open = out.lastIndexOf('(')
    if (open <= 0) break
    out = out.slice(0, open).trimEnd().replace(/[,;:]$/, '')
    droppedParenthetical = true
  }
  if (openParens(out) > 0 || droppedParenthetical) return out

  return `${out}…`
}

function openParens(text: string): number {
  return text.split('(').length - text.split(')').length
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
  'language' | 'strongsNumber' | 'lemma' | 'transliteration' | 'definition' | 'curated'
>): string {
  const label = LANGUAGE_LABEL[entry.language]
  const head = [entry.strongsNumber, entry.lemma].filter(Boolean).join(' ')
  // An uncurated form's transliteration is its own spelling; printing both
  // would make the title read `L11326 laudem (laudem)`.
  const sound =
    entry.transliteration && entry.transliteration !== entry.lemma
      ? ` (${entry.transliteration})`
      : ''
  const gloss = headGloss(entry.definition, 34)
  const tail =
    gloss ||
    (entry.language === 'latin' && entry.curated === false
      ? 'Clementine Vulgate form'
      : `${label} word`)
  return `${head}${sound} — ${tail} | Veritas ${label} Lexicon`
}

/** The description says what the page holds, with the count that makes it specific. */
export function lexiconDescription(entry: Pick<
  LexiconEntryDetail,
  'language' | 'strongsNumber' | 'lemma' | 'transliteration' | 'definition' | 'frequency' | 'curated'
>): string {
  const head = [entry.strongsNumber, entry.lemma].filter(Boolean).join(' ')
  const sound =
    entry.transliteration && entry.transliteration !== entry.lemma
      ? ` (${entry.transliteration})`
      : ''
  const gloss = clip(headGloss(entry.definition, 110), 110)
  const count =
    entry.frequency > 0
      ? entry.language === 'latin'
        ? `${entry.frequency.toLocaleString('en-US')} occurrences in the Clementine Vulgate`
        : `${entry.frequency.toLocaleString('en-US')} occurrences in the source lexicon`
      : entry.language === 'latin'
        ? 'attested in the Clementine Vulgate'
        : 'every occurrence in the biblical text'
  const opening = gloss ? `${head}${sound}: ${gloss}.` : `${head}${sound}.`
  if (entry.language === 'latin') {
    if (entry.curated === false) {
      return `${opening} ${count}, with the form as the Clementine text prints it and any definition Whitaker's Words provides for it.`
    }
    return `${opening} ${count}, with a curated Veritas definition and the Clementine forms the entry records.`
  }
  return `${opening} ${count}, with imported BDB, TBESH, Gesenius, TBESG and Strong's entries where they attest the word.`
}

/**
 * `noindex, follow` for the uncurated Clementine forms.
 *
 * Every Vulgate surface form is servable and searchable, but 46,215 indexable
 * pages with no curated gloss would re-open the crawl-budget problem the
 * 2026-11-24 audit measured. The 40 curated entries stay indexable; a form a
 * reader reaches by typing it is not advertised to a crawler, and `follow`
 * keeps the entry page's own links useful.
 */
export function lexiconRobots(
  entry: Pick<LexiconEntryDetail, 'language' | 'curated'>,
): { index: false; follow: true } | undefined {
  return entry.language === 'latin' && entry.curated === false
    ? { index: false, follow: true }
    : undefined
}

/**
 * Canonical path for an entry, including the language hint that selects it.
 *
 * Re-exported from `lib/seo/lexicon-href`, which is pure so a client component
 * can import it without the catalog read.
 */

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

/**
 * The visible trail above an entry, as markup: Home → Lexicon → the browse
 * crumbs (language hub, Strong's range) → this word.
 *
 * `trail` must be the same list the visible breadcrumb renders, so the
 * BreadcrumbList never claims a path the page does not show.
 */
export function lexiconBreadcrumbJsonLd(
  entry: Pick<LexiconEntryDetail, 'strongsNumber' | 'lemma'>,
  path: string,
  trail: readonly { name: string; path: string }[] = [],
): Record<string, unknown> {
  const items: Array<Record<string, unknown>> = [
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
    ...trail.map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 3,
      name: crumb.name,
      item: siteUrl(crumb.path),
    })),
  ]
  items.push({
    '@type': 'ListItem',
    position: items.length + 1,
    name: [entry.strongsNumber, entry.lemma].filter(Boolean).join(' '),
    item: siteUrl(path),
  })

  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items,
  }
}
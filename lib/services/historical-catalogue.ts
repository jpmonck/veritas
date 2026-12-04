/**
 * The shelf the historical-timeline model is allowed to quote from.
 *
 * The timeline panel used to ask the model for "key theologians who commented
 * on this passage" without ever telling it what the reader's library holds, so
 * the model reached for whatever it remembered — Barth, Bonhoeffer, Bultmann,
 * a modern commentary — and `verifyTimelineAnalysis` dropped every quotation
 * as `author-not-in-corpus`, or as `text-not-found` when it named a held
 * writer but invented the wording. Measured 2026-12-04: 0 of 63 quotations
 * verified. That is a prompt bug, not a verifier bug.
 *
 * This module reads the actual catalogue — one `author`/`work_title`/`era`
 * row per section, de-duplicated into works — so the prompt can name the
 * shelf, and the model can be told to quote only from it. The read is cached:
 * the corpus changes only when an importer runs, and the catalogue is the same
 * for every passage.
 *
 * The failure rule is fail-open in the safe direction for the timeline: a
 * failed catalogue read returns `[]`, and the prompt is sent without the
 * shelf rather than failing the turn. A timeline with quotations that may be
 * dropped is still a working timeline; a 500 is not.
 */
import { unstable_cache } from 'next/cache'

import { ERA_BLURBS, ERA_ORDER, eraLabel } from '@/lib/library/eras'
import type { HistoricalCandidate } from '@/lib/services/historical-candidates'
import { corpusClient } from '@/lib/services/study-context'

export interface HistoricalCatalogueEra {
  /** The `historical_texts.era` value. */
  era: string
  /** Reader-facing heading for the era. */
  label: string
  authors: Array<{ author: string; works: string[] }>
}

/**
 * The shelf order and the shelf names come from `lib/library/eras.ts`, not a
 * copy.
 *
 * This module first carried its own list and its own labels with date ranges
 * ("Modern (1700–present)"). The second was false: the library files Bunyan
 * (1628–1688), Owen (1616–1683), Taylor (1613–1667), Pascal (1623–1662) and
 * Mather (1663–1728) on the `modern` shelf, so a heading claiming 1700–present
 * contradicted the rows beneath it — in the prompt the model read, and
 * therefore in the era labels it wrote back. `eras.ts` owns this vocabulary,
 * and its blurb for `modern` ("Puritan, evangelical and revival voices")
 * describes the shelf accurately; only the invented years were wrong.
 */

/** Page size for the catalogue read. PostgREST caps a response at 1,000 rows
 * by default, and `historical_texts` holds 10,440 rows, so the read pages. */
const CATALOGUE_PAGE = 1_000

interface CatalogueRow {
  era: string | null
  author: string | null
  work_title: string | null
}

/**
 * Read every distinct (era, author, work) the corpus holds.
 *
 * Ordering is by `id`, which is unique: paging a real column is stable, while
 * paging an `author`/`work_title` order is not (10,440 rows share a few dozen
 * author names, so a page boundary can repeat or skip a row). The result is
 * then grouped in memory, which is cheaper than a `distinct` the PostgREST
 * client cannot express.
 */
async function readHistoricalCatalogue(): Promise<HistoricalCatalogueEra[]> {
  const client = corpusClient()
  if (!client) return []

  const rows: CatalogueRow[] = []
  for (let from = 0; ; from += CATALOGUE_PAGE) {
    const { data, error } = await client
      .from('historical_texts')
      .select('id, era, author, work_title')
      .order('id', { ascending: true })
      .range(from, from + CATALOGUE_PAGE - 1)
    if (error || !data) throw new Error('The historical catalogue could not be read.')
    rows.push(...(data as CatalogueRow[]))
    if (data.length < CATALOGUE_PAGE) break
  }

  const byEra = new Map<string, Map<string, Set<string>>>()
  for (const row of rows) {
    const era = String(row.era ?? '').trim()
    const author = String(row.author ?? '').trim()
    const work = String(row.work_title ?? '').trim()
    if (!era || !author || !work) continue
    const authors = byEra.get(era) ?? new Map<string, Set<string>>()
    const works = authors.get(author) ?? new Set<string>()
    works.add(work)
    authors.set(author, works)
    byEra.set(era, authors)
  }

  const ordered = [
    ...ERA_ORDER.filter((era) => byEra.has(era)),
    ...[...byEra.keys()].filter((era) => !ERA_ORDER.includes(era as (typeof ERA_ORDER)[number])),
  ]

  return ordered.map((era) => ({
    era,
    label: eraLabel(era),
    authors: [...(byEra.get(era) ?? new Map<string, Set<string>>()).entries()]
      .map(([author, works]) => ({ author, works: [...works].sort() }))
      .sort((a, b) => a.author.localeCompare(b.author)),
  }))
}

/**
 * The corpus changes only when an importer runs, so an hour is generous and
 * cheap. The cached function reads no request data, which is the condition
 * `unstable_cache` requires.
 */
const cachedCatalogue = unstable_cache(readHistoricalCatalogue, ['historical-catalogue'], {
  revalidate: 3_600,
  tags: ['historical-catalogue'],
})

/** `unstable_cache` needs Next's data cache and throws this invariant outside
 * a build (a measurement script, a test, a static export). A missing cache is
 * not a corpus failure: the same paged read answers it uncached. */
function isMissingIncrementalCache(error: unknown): boolean {
  return error instanceof Error && error.message.includes('incrementalCache missing')
}

/**
 * The catalogue for the timeline prompt. Never throws: a failed read returns
 * `[]`, and `historicalSystemPrompt` then omits the shelf instead of failing
 * the turn. The caller cannot tell "no corpus configured" from "transient read
 * error", and does not need to — both produce the same safe prompt.
 */
export async function loadHistoricalCatalogue(): Promise<HistoricalCatalogueEra[]> {
  try {
    return await cachedCatalogue()
  } catch (error) {
    if (isMissingIncrementalCache(error)) {
      try {
        return await readHistoricalCatalogue()
      } catch {
        return []
      }
    }
    return []
  }
}

/** One compact line per author. 42 authors / 79 works is a few hundred tokens. */
export function formatHistoricalCatalogue(catalogue: readonly HistoricalCatalogueEra[]): string {
  return catalogue
    .map((section) => {
      const authors = section.authors
        .map((entry) => `- ${entry.author}: ${entry.works.join('; ')}`)
        .join('\n')
      return `${section.label}\n${authors}`
    })
    .join('\n\n')
}

/**
 * The system prompt. `catalogue` is the formatted shelf (empty when the read
 * failed); `candidates` are the stored sentences the model may quote.
 *
 * When candidates are present the rule is copy-exactly, because the verifier
 * is an exact substring check and the model's memory of a public-domain
 * translation was measured to be a paraphrase (3 of 43 verified with the shelf
 * alone). When retrieval returned nothing, the prompt keeps the honest
 * confidence rule and lets the verifier reframe whatever misses.
 */
export function historicalSystemPrompt(
  passage: string,
  catalogue: string,
  candidates: readonly HistoricalCandidate[] = [],
): string {
  const shelf = catalogue.trim()
  const library = shelf
    ? `THE LIBRARY THE READER CAN SEE
The reader's library holds only these writers and works, in public-domain English translations:

${shelf}

${candidates.length > 0 ? '' : `Quotation rules — these are checked, not stylistic:
- Name an author exactly as written above, and a work from that author's list.
- Quote only a sentence you are confident appears word for word in that work's public-domain translation. The library's wording is often older than a modern translation you remember: copy that older wording, not a modern one.
- Do not modernise, paraphrase, merge clauses, or reconstruct a sentence from memory.
- If you are not confident of the exact wording, do not put the thought in "quotes". Put it in "events" instead and omit the quotation. Never invent a quotation to fit.
- Prefer short, well-known sentences over long passages.
- You may name a writer the library does not hold in "theologians" and discuss their view in "events", but put no quotation from them in "quotes".`}`
    : `QUOTATION RULE
Quote only a sentence you are confident appears word for word in a public-domain English translation of the named author's work. If you are not confident of the exact wording, put the thought in "events" and omit the quotation. Never invent a quotation to fit.`

  const list = candidates.length > 0
    ? `QUOTATION LIST — the only quotations you may use
Each line below is a sentence the reader's library actually prints, with the writer and work it belongs to.

${candidates
  .map((candidate) => {
    const era = eraLabel(candidate.era)
    return `- [${era}] ${candidate.author} (${candidate.work}): "${candidate.text}"`
  })
  .join('\n')}

Quotation rules — these are checked, not stylistic:
- A quotation must be one of the sentences above, copied character for character, including its older spelling and punctuation. Do not modernise, shorten, merge clauses, or reconstruct it from memory.
- Place it in the timeline era the line's tag names. Name the author and work exactly as printed in the list; a sentence moved to a different writer is dropped.
- Use at most one quotation per era, and only where it genuinely illuminates this passage. If no listed sentence fits an era, leave that era's "quotes" array empty and say what you need to in "events".
- Never invent a quotation, and never quote a sentence that is not in the list.`
    : ''

  return `You are a historical theology specialist. Trace how "${passage}" has been understood across church history.

CRITICAL: You must format your response as structured JSON for parsing:

{
  "timeline": [
    {
      "era": "Early Church",
      "period": "100-500 AD",
      "year": 325,
      "events": ["Event 1", "Event 2"],
      "theologians": ["Theologian 1", "Theologian 2"],
      "quotes": [
        {
          "author": "Author Name",
          "text": "Quote text here...",
          "work": "Work Title"
        }
      ]
    }
  ]
}

Organize by historical periods. The library's own four shelves are the
periodization; a writer belongs to the shelf this prompt lists them on, so do
not re-date a writer to a period the shelf does not put them in:
${ERA_ORDER.map((era) => `- ${eraLabel(era)}: ${ERA_BLURBS[era]}`).join('\n')}

For each era, provide:
- Key theologians who commented on this passage (specific names)
- How understanding developed (specific developments)
- Connections to creeds/councils (if applicable)
- Respectful presentation of different perspectives

${library}${list ? `\n\n${list}` : ''}`
}

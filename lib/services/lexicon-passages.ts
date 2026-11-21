/**
 * The cached entry → verse index for `/lexicon/[strongs]`.
 *
 * A common word pages 20,000+ census rows to find its first verses. Doing that
 * on every request would turn a crawl of the lexicon into a database storm, and
 * the answer only changes when the corpus is re-imported, so it is cached for a
 * day under a tag the importer can invalidate. `getLexiconPassageLinks` remains
 * pure/injectable for tests and uncached callers.
 */
import { unstable_cache } from 'next/cache'

import {
  getLexiconPassageLinks,
  type LexiconLanguage,
  type LexiconPassageIndex,
} from '@/lib/services/lexicon-catalog'

export interface LexiconPassageRequest {
  strongs: string
  language: LexiconLanguage
  strongsNumber: string
  totalTokens: number | null
  totalVerses: number | null
  limit?: number
}

async function readLexiconPassages(
  request: LexiconPassageRequest,
): Promise<LexiconPassageIndex | null> {
  const totals =
    request.totalTokens !== null && request.totalVerses !== null
      ? { totalTokens: request.totalTokens, totalVerses: request.totalVerses }
      : null
  return getLexiconPassageLinks(request.strongs, request.language, {
    entry: { language: request.language, strongsNumber: request.strongsNumber },
    totals,
    limit: request.limit,
  })
}

export const loadLexiconPassages = unstable_cache(
  readLexiconPassages,
  ['lexicon-passages-v1'],
  { revalidate: 86_400, tags: ['lexicon-passages'] },
)

/**
 * A process-local cache of edition verse text, keyed by `(version, reference)`.
 *
 * WHY THIS EXISTS
 *
 * The topic packet re-reads the eight references its AIV ranking chose in the
 * reader's edition (`readTopicHitsInEdition`). Before this cache that round was
 * paid on every turn, including every repeat of the same question and every
 * retry: the ESV API answers one warm batch in about 250 ms and a cold one in
 * 0.9–4.3 s, which is 10–40 % of a 7–9 s turn. The verse text is public, so a
 * process-wide cache is legitimate: it holds no reader data, and one reader's
 * read can serve another's for the same reference.
 *
 * WHAT MAY BE CACHED, AND FOR HOW LONG
 *
 * - A public-domain edition served from one helloao chapter document does not
 *   change, so `(version, reference)` is immutable and the entry has no TTL.
 *   Capacity eviction is the only way it leaves.
 * - ESV is a licensed, revisable text: Crossway may revise the wording and
 *   asks that caches be cleared periodically. It therefore gets a one-hour TTL
 *   (`EDITION_CACHE_TTL_MS`, the same hour `BibleDataService` already gives a
 *   verse) and a per-book ceiling of six cached verses, because the licence
 *   forbids storing more than half of any book (the shortest book, 2 John, has
 *   thirteen verses, so six is never more than half).
 * - A cache entry is stored only when the provider's own `version` names the
 *   requested edition. A stand-in (`KJV*`) keeps its marker, and text another
 *   edition actually served (WEB answered for an ESV request) is never stored.
 *   The caller still re-checks the edition on every hit, so a cache can never
 *   return AIV text labelled as another edition.
 *
 * Everything else (AIV, the licensed editions, the Vulgate) gets the same
 * one-hour TTL as ESV: its text is generated or licensed, so it is treated as
 * revisable rather than immutable.
 */
import { editionForCode } from '@/lib/bible/versions'
import type { VerseText } from '@/lib/services/bible-data-service'

/** One hour; the same TTL `BibleDataService` gives a provider verse. */
export const EDITION_CACHE_TTL_MS = 60 * 60 * 1000
/** Never more than 500 verses may be stored under the ESV licence. */
export const EDITION_CACHE_CAPACITY = 240
/** At most half of the shortest book (2 John, 13 verses) per book. */
export const EDITION_CACHE_PER_BOOK_CAP = 6

interface CachedVerse {
  verse: VerseText
  storedAt: number
  /**
   * The per-book counter this entry occupies, or `null` when no counter was
   * incremented for it (public-domain entries, which the licence does not
   * bound). The counter is keyed by edition as well as book, so one edition's
   * eviction cannot free another edition's allowance.
   */
  counter: string | null
}

const cache = new Map<string, CachedVerse>()
const perBook = new Map<string, number>()

function normaliseReference(reference: string): string {
  return reference.replace(/\s+/g, ' ').trim()
}

function keyOf(version: string, reference: string): string {
  return `${version.toUpperCase()}|${normaliseReference(reference)}`
}

function bookOf(reference: string): string {
  return normaliseReference(reference)
    .replace(/\s+\d+(?::\d+.*)?$/, '')
    .trim()
    .toLowerCase()
}

/**
 * Public-domain editions are read from a fixed chapter document. Everything
 * else may be revised or regenerated upstream.
 */
function isImmutableEdition(version: string): boolean {
  return editionForCode(version)?.upstream === 'helloao'
}

function ttlFor(version: string): number {
  return isImmutableEdition(version) ? Number.POSITIVE_INFINITY : EDITION_CACHE_TTL_MS
}

/**
 * Whether the provider's answer really names the requested edition. A
 * documented stand-in carries a trailing `*` and keeps it; a silent swap to
 * another edition is refused, so no cached entry can mislabel text.
 */
export function namesRequestedEdition(returned: string, requested: string): boolean {
  const got = editionForCode(returned.trim().replace(/\*$/, ''))
  const want = editionForCode(requested)
  return Boolean(got && want && got.code === want.code)
}

function forget(key: string): void {
  const entry = cache.get(key)
  if (!entry) return
  cache.delete(key)
  if (!entry.counter) return
  const count = perBook.get(entry.counter)
  if (count && count > 0) {
    perBook.set(entry.counter, count - 1)
    if (count === 1) perBook.delete(entry.counter)
  }
}

function evictOldest(): void {
  const oldest = cache.keys().next()
  if (!oldest.done) forget(oldest.value)
}

/**
 * Cached answers for `references`, in the same order and length. A miss is
 * `null`; the caller reads only the misses.
 */
export function cachedEditionVerses(
  version: string,
  refs: readonly string[],
): Array<VerseText | null> {
  const now = Date.now()
  return refs.map((reference) => {
    const key = keyOf(version, reference)
    const entry = cache.get(key)
    if (!entry) return null
    if (now - entry.storedAt > ttlFor(version)) {
      forget(key)
      return null
    }
    return entry.verse
  })
}

/**
 * Store only the answers that are the requested edition. A miss stays a miss:
 * a failure is not cached, so the next turn retries the provider rather than
 * serving an absence forever.
 */
export function rememberEditionVerses(version: string, verses: readonly (VerseText | null)[]): void {
  const immutable = isImmutableEdition(version)
  for (const verse of verses) {
    if (!verse || !verse.text) continue
    if (!namesRequestedEdition(verse.version || '', version)) continue
    const key = keyOf(version, verse.reference)
    if (cache.has(key)) forget(key)
    let counter: string | null = null
    if (!immutable) {
      // The per-book ceiling is the licence's, not the cache's: it applies to
      // the licensed ESV text, and public-domain editions are not limited this
      // way.
      counter = `${version.toUpperCase()}|${bookOf(verse.reference)}`
      if ((perBook.get(counter) ?? 0) >= EDITION_CACHE_PER_BOOK_CAP) continue
      perBook.set(counter, (perBook.get(counter) ?? 0) + 1)
    }
    if (cache.size >= EDITION_CACHE_CAPACITY) evictOldest()
    cache.set(key, { verse, storedAt: Date.now(), counter })
  }
}

/** Drop every entry. Exported for tests and operational resets. */
export function clearEditionVerseCache(): void {
  cache.clear()
  perBook.clear()
}

/** Test/diagnostic view of what is held, without exposing the entries. */
export function editionVerseCacheSize(): number {
  return cache.size
}

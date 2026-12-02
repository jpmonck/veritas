/**
 * The address of one Ask thread.
 *
 * A path, not `/?conversation=<id>`. Query strings have a measured cost in this
 * repo: `/study?q=…` was emitted 14,362 times, the `/search?category=` family
 * was 33 anchors, and the Aramaic `?language=` hint was 641 discovered URLs.
 * Each was a duplicate indexable page, and `tests/seo/lexicon-query-strings.test.ts`
 * now fails on the spellings that produced them. A thread is private and
 * `noindex`, so a query string would not be indexed as a duplicate — but a path
 * is the address every other document on the site uses, it costs the SEO guard
 * nothing, and it does not make the chat surface's canonical address (`/`)
 * ambiguous in a crawler's eyes.
 *
 * The id is a uuid, so it is safe in a segment; `encodeURIComponent` keeps the
 * builder honest if that ever changes.
 */
export function studyConversationPath(id: string): string {
  return `/study/${encodeURIComponent(id)}`
}

const CONVERSATION_PATH = /^\/study\/([^/]+)\/?$/

/**
 * The thread id an address names, or `null` for the chat surface itself.
 *
 * Used by the client's `popstate` handler so Back to `/` clears the open thread
 * and Back/Forward to `/study/<id>` reloads the thread the address names.
 */
export function studyConversationIdFromPath(pathname: string): string | null {
  const match = CONVERSATION_PATH.exec(pathname)
  if (!match) return null
  try {
    return decodeURIComponent(match[1])
  } catch {
    // A malformed escape is not an id; the chat surface is the safe answer.
    return null
  }
}

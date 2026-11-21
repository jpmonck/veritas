import { passageLabel, passagePath, resolvePassageBook } from '@/lib/bible/passage-route'

/**
 * The chapter passage a lesson's citation names, as a crawlable link.
 *
 * Lessons point at the reader (`/word/read?book=…&chapter=…`), which is one URL
 * for every passage. The chapter routes added in `docs/audits/2026-11-21-chapter-pages.md`
 * give each chapter its own address; a lesson that cites Daniel 2 should link
 * to `/read/daniel/2` so the passage is reachable from the lesson text and not
 * only from the sitemap.
 *
 * The reference is the same field `lessonChapters` parses. This helper is
 * strict on purpose: an unparseable reference or a chapter outside the canon
 * returns `null` and the lesson renders without the extra link rather than
 * pointing at a 404.
 */
const REFERENCE_CHAPTER = /^(.*?)\s+(\d+)(?:\s*:\s*\d.*)?$/

export function chapterLinkForReference(
  reference: string | undefined,
): { href: string; label: string } | null {
  if (!reference) return null
  const match = reference.trim().match(REFERENCE_CHAPTER)
  if (!match) return null
  const book = resolvePassageBook(match[1])
  if (!book) return null
  const chapter = Number(match[2])
  if (!Number.isInteger(chapter) || chapter < 1 || chapter > book.chapters) return null
  return { href: passagePath(book, chapter), label: passageLabel(book, chapter) }
}

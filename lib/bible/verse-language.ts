import { verseLanguageCorrected } from '@/lib/bible/token-language'

export type StudyLanguage = 'greek' | 'hebrew' | 'aramaic'

/**
 * The language of the verse's own text. `inferLanguage` in the AIV route
 * cannot answer this: the reader always sends `requested: 'hebrew'` for the
 * Old Testament and that branch returns before the book checks, which is why
 * every Daniel and Ezra row in `cached_translations` carries
 * source_language = hebrew even where the text is Aramaic.
 *
 * This asks the same server-side map the rest of the app uses
 * (isAramaicBook covers Daniel 2-7, Ezra 4:8-7:26 and Jeremiah 10:11) for the
 * verse itself, with the 18 known mislabels corrected by
 * `VERSE_LANGUAGE_CORRECTIONS`. The map stays on the server; the client only
 * receives the resolved tag.
 *
 * The accurate path is per token: `tokenLanguage` / `verseLanguageFromTokens`
 * in `lib/bible/token-language.ts` read the morphology code prefix (`H` or
 * `A`), which is the reliable signal. This verse-level helper cannot express
 * the two genuinely mixed verses (Daniel 2:4, Genesis 31:47) and is kept only
 * for the callers that need one tag per verse.
 */
export function verseLanguage(reference: string): StudyLanguage {
  const match = reference.match(/^(.+?)\s+(\d+):(\d+)$/)
  if (!match) {
    return 'greek'
  }
  const [, book, chapterText, verseText] = match
  const chapter = parseInt(chapterText, 10)
  const verse = parseInt(verseText, 10)
  if (!Number.isFinite(chapter) || !Number.isFinite(verse)) {
    return 'greek'
  }
  // `verseLanguageCorrected` returns null outside the Hebrew/Aramaic corpora;
  // Greek remains this function's fallback, as it always was.
  return verseLanguageCorrected(book, chapter, verse) ?? 'greek'
}

/**
 * Attach the verse's language to each word study. Studies that are not objects
 * (older cache rows store bare strings) pass through untouched; the client
 * already normalises those into definitions.
 */
export function withStudyLanguage<T>(studies: T, language: StudyLanguage): T {
  if (!Array.isArray(studies)) {
    return studies
  }
  return studies.map((study) =>
    study && typeof study === 'object' ? { ...study, language } : study
  ) as T
}

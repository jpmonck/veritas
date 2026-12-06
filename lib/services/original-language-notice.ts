/**
 * What to say when a language slice of an original-language read is empty.
 *
 * The research API answered `success: true, words: [], notice: null` for a
 * language the verse does not carry — Greek for Psalm 23:1, Hebrew for John 1:1
 * — and the Source Explorer panel renders nothing at all for an empty list, so
 * a reader who clicked Greek saw the spinner stop and no answer. The emptiness
 * is correct; saying nothing about it is not. A text-base notice, when the read
 * has one, explains the emptiness better and is kept.
 */
const LANGUAGE_LABEL = {
  greek: 'Greek',
  hebrew: 'Hebrew',
  aramaic: 'Aramaic',
} as const

export function emptyOriginalLanguageNotice(
  reference: string,
  language: 'greek' | 'hebrew' | 'aramaic' | undefined,
): string | null {
  if (!language) return null
  return `No ${LANGUAGE_LABEL[language]} words are stored for ${reference}.`
}

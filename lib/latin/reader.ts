/**
 * The reader's Latin surface: the Vulgate edition line, decorated for hover.
 *
 * The translate page computes `latinHover` on the server because
 * `lib/latin/lemmas.ts` reads the committed Whitaker's index from disk. The
 * reader is a client component, so it cannot do that itself: the chapter
 * response has to carry the payload, exactly as `personalGlosses` does. This
 * module is that server-side step, kept out of the route so the flag's two
 * outcomes can be tested without a provider.
 *
 * Only an edition whose own language is Latin (`VUL` today) is decorated. The
 * Vulgate-based English editions (DRA) read English, so they have no Latin
 * line to hover and are returned untouched.
 *
 * With `LATIN_LEMMA_HOVER` off, every verse object keeps its old shape: the
 * key is absent, not present-and-undefined, so the reader's rendered verse is
 * the same text node it was before the feature.
 */
import { editionForCode } from '@/lib/bible/versions'
import { latinHoverFor, type LatinHover } from './lemmas'

/** A chapter verse, with the card payload only when one can be served. */
export type ReaderLatinVerse<T extends { verse: number; text: string }> = T & {
  latinHover?: LatinHover
}

/** Whether this code is an edition whose text is Latin scripture. */
export function isLatinEdition(code: string | null | undefined): boolean {
  return editionForCode(code)?.language === 'la'
}

/**
 * Attach the Latin hover payload to each verse that has a readable word.
 *
 * A verse whose every word is an unreadable proper name gets no field at all:
 * there would be no card to open, and the honest rendering is the plain text
 * the reader already prints. The source text is never rewritten — each
 * segment is the verse's own slice, so joining them returns `text` exactly.
 */
export function withReaderLatinHover<T extends { verse: number; text: string }>(
  verses: T[],
  editionCode: string,
): Array<ReaderLatinVerse<T>> {
  if (!isLatinEdition(editionCode)) return verses

  return verses.map((entry) => {
    const hover = latinHoverFor(true, entry.text)
    if (!hover) return entry
    // The flag is on and the text is Latin. If the dictionary could not read
    // a single word, the field would only add text nodes, not cards.
    const hasReading = hover.segments.some(
      (segment) => segment.readings && segment.readings.length > 0,
    )
    return hasReading ? { ...entry, latinHover: hover } : entry
  })
}

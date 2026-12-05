/**
 * The Latin lemma card, shared by every surface that renders Latin scripture.
 *
 * It started inside `components/translate-layers-view.tsx`; the reader renders
 * the Clementine Vulgate as an edition, so the same card had to be reachable
 * from `components/bible-reader.tsx` without a second implementation. Nothing
 * here is a hook, a fetch or a client-only API: a server component may render
 * it, and a client component that already holds the serialised payload may
 * render it too.
 *
 * The card is CSS-only. It opens on hover or keyboard focus, states its source
 * and that Latin claims no Strong's number, and lists every ambiguous reading
 * the payload holds. A form Whitaker's Words cannot read stays plain text: no
 * empty card, no "unknown" placeholder.
 */
import type { LatinHover, LatinReading } from '@/lib/latin/lemmas'

export type LatinTranslate = (key: string, fallback?: string) => string

/**
 * The runs of a Latin verse with a card on every readable word.
 *
 * The segments are the verse's own slices, so joining them reproduces the
 * stored text exactly. This renders no wrapper element: the caller owns the
 * paragraph (the translate source layer's serif italic line, the reader's
 * edition typography).
 */
export function LatinVerseText({ hover, t }: { hover: LatinHover; t: LatinTranslate }) {
  return (
    <>
      {hover.segments.map((segment, index) =>
        segment.readings && segment.readings.length > 0 ? (
          <LatinWord
            key={index}
            text={segment.text}
            readings={segment.readings}
            citation={hover.source}
            t={t}
          />
        ) : (
          <span key={index}>{segment.text}</span>
        ),
      )}
    </>
  )
}

export function LatinWord({
  text,
  readings,
  citation,
  t,
}: {
  text: string
  readings: readonly LatinReading[]
  citation: string
  t: LatinTranslate
}) {
  const best = readings[0]
  if (!best) return <span>{text}</span>
  const title = `${best.lemma}${best.parse ? `, ${best.parse}` : ''} — ${best.gloss}`

  return (
    <span className="group relative inline-block">
      <span
        tabIndex={0}
        title={title}
        className="cursor-help rounded-sm underline decoration-gray-400 decoration-dotted underline-offset-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-burgundy"
      >
        {text}
      </span>
      <span
        role="tooltip"
        className={`pointer-events-none absolute bottom-full left-0 z-30 mb-2 hidden w-72 group-hover:block group-focus-within:block ${LATIN_CARD_CLASSES}`}
      >
        <LatinCardBody readings={readings} citation={citation} t={t} />
      </span>
    </span>
  )
}

/** The card's box, shared by the CSS-only and the portal-rendered card. */
export const LATIN_CARD_CLASSES =
  'rounded-lg border border-gray-200 bg-white p-3 text-left font-sans text-sm not-italic leading-snug text-gray-900 shadow-lg'

/**
 * Everything inside the card, and nothing about where it sits.
 *
 * The translate page anchors it with CSS (`LatinWord`); the reader portals it
 * to the document so the verse viewport's scroll clip cannot cut it off
 * (`LatinVerseLive`). Both render this, so the two surfaces cannot drift apart
 * in what they claim.
 */
export function LatinCardBody({
  readings,
  citation,
  t,
}: {
  readings: readonly LatinReading[]
  citation: string
  t: LatinTranslate
}) {
  const best = readings[0]
  if (!best) return null
  // Every ambiguous reading is listed, not just the first two: the payload
  // holds at most four, and a card that silently dropped one would be hiding
  // exactly the ambiguity it exists to disclose.
  const others = readings.slice(1)
  const derived = best.via !== 'direct'
  const parse = best.parse ? `, ${best.parse}` : ''

  return (
    <>
      <span className="block font-semibold">{best.lemma}</span>
      <span className="block text-xs text-gray-500">
        {best.partOfSpeech}
        {parse}
      </span>
      <span className="mt-1 block text-xs text-gray-700">{best.gloss}</span>
      {derived && (
        <span className="mt-1 block text-[11px] text-amber-800">
          {best.via === 'syncope'
            ? t(
                'translate.source.latinHoverSyncope',
                'Read as a syncopated perfect: the stem’s v is dropped in this form.',
              )
            : best.via === 'prefix'
              ? t(
                  'translate.source.latinHoverPrefix',
                  'Reached by removing a prefix, which is the reading Whitaker’s Words calls right about 75% of the time.',
                )
              : t(
                  'translate.source.latinHoverAttached',
                  'This form carries an attached particle or suffix; the entry is for the word it is attached to.',
                )}
        </span>
      )}
      {others.length > 0 && (
        <span className="mt-1 block text-[11px] text-gray-500">
          {others.map((other) => `${other.lemma}${other.parse ? ` (${other.parse})` : ''}`).join(' · ')}
        </span>
      )}
      <span className="mt-1.5 block text-[10px] uppercase tracking-wide text-gray-400">
        {citation} · {t('translate.source.latinHoverNoStrongs', 'no Strong’s number')}
      </span>
    </>
  )
}

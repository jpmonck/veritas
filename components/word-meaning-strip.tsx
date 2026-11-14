'use client'

import { useEffect, useRef, useState, type FocusEvent } from 'react'
import Link from 'next/link'
import { Info } from 'lucide-react'
import type { SourceToken, VerseUnit } from '@/lib/bible/verse-unit'
import { truncateGloss } from '@/lib/bible/verse-unit'
import {
  WORD_MEANING_MORPHEME_NO_GLOSS,
  WORD_MEANING_READING,
  WORD_MEANING_TRUNCATED,
  WORD_MEANING_UNREADABLE,
  matchSourceToken,
  morphemeNotice,
  wordMeaningReading,
} from '@/lib/bible/word-meaning'
import { scriptFor, readerGloss } from './chapter-lexicon'

/**
 * One token the reader has selected, and the verse it belongs to.
 *
 * The reference is the display reference (`Genesis 1:1`), which is what the
 * single-verse route expects; it resolves its own stored coordinate, so an
 * English-versification verse still reads the right source row.
 */
export interface WordMeaningSelection {
  token: SourceToken
  reference: string
}

interface VerseUnitState {
  /** The reference the state describes, so a stale verse is never shown. */
  reference: string | null
  status: 'idle' | 'loading' | 'ready' | 'error'
  unit: VerseUnit | null
}

const IDLE: VerseUnitState = { reference: null, status: 'idle', unit: null }

/**
 * Lazily read one verse's full source record.
 *
 * The chapter payload is deliberately small: it truncates every gloss to six
 * words and drops lemma and transliteration. This read uses the existing
 * `/api/bible/verse-unit` route (the same `VerseUnit` contract, one request per
 * verse) to recover the lemma, the transliteration and — for a fused Hebrew
 * form — its stored components. It deliberately does not replace the chapter's
 * head gloss with the raw `definition`, which carries the lexicon's apparatus.
 * It is also not the `/api/lexicon/[strongs]` route because that route also
 * hydrates a word's occurrence index (potentially thousands of per-verse refs),
 * which is the wrong payload for a hover. Full entries stay one click away on
 * `/lexicon/[strongs]`, where that index belongs.
 *
 * Results are cached per verse for the life of the reader. Failures are not
 * cached, so a later hover can retry.
 */
function useVerseUnitDetail(reference: string | null, version: string): VerseUnitState {
  const cache = useRef(new Map<string, Promise<VerseUnit | null>>())
  const [state, setState] = useState<VerseUnitState>(IDLE)

  useEffect(() => {
    if (!reference) {
      setState(IDLE)
      return
    }

    let cancelled = false
    setState({ reference, status: 'loading', unit: null })

    const key = `${version}\u0000${reference}`
    let request = cache.current.get(key)
    if (!request) {
      const params = new URLSearchParams({ reference, version })
      request = fetch(`/api/bible/verse-unit?${params.toString()}`)
        .then(async (response) => {
          if (!response.ok) return null
          const data = await response.json().catch(() => null)
          return data?.success && data.unit ? (data.unit as VerseUnit) : null
        })
        .catch(() => null)
      cache.current.set(key, request)
    }

    request.then((unit) => {
      if (!unit) cache.current.delete(key)
      if (cancelled) return
      setState(unit ? { reference, status: 'ready', unit } : { reference, status: 'error', unit: null })
    })

    return () => {
      cancelled = true
    }
  }, [reference, version])

  return state
}

function languageLabel(language: SourceToken['language']): string {
  if (language === 'hebrew') return 'Hebrew'
  if (language === 'aramaic') return 'Aramaic'
  if (language === 'greek') return 'Greek'
  return 'Language not classified'
}

function stripScript(language: SourceToken['language']) {
  return language
    ? scriptFor(language)
    : { className: '', lang: undefined, dir: 'auto' as const }
}

/**
 * The docked meaning strip.
 *
 * It is deliberately not a floating tooltip. It sits in the reader card below
 * the scrolling verse column, so it never covers the next word, cannot be
 * clipped at a viewport edge, and is equally reachable by pointer, touch and
 * keyboard. `sticky bottom-0` keeps it in view while the reader scrolls the
 * page; `min-h` reserves its space so appearing does not jog the page.
 *
 * Every field comes from the stored lexicon. There is no AI/AIV input here and
 * no fallback gloss: absent data is named (see `lib/bible/word-meaning.ts`).
 */
export function WordMeaningStrip({
  selection,
  version,
  onDismiss,
}: {
  selection: WordMeaningSelection | null
  version: string
  onDismiss: () => void
}) {
  const detailState = useVerseUnitDetail(selection?.reference ?? null, version)
  const detail =
    selection && detailState.reference === selection.reference
      ? matchSourceToken(detailState.unit, selection.token)
      : null
  const status =
    selection && detailState.reference === selection.reference ? detailState.status : 'idle'

  // A tap/click anywhere outside the strip and outside a token dismisses it.
  // Token clicks re-select on their own click handler, so ignoring tokens here
  // keeps the gesture deterministic.
  useEffect(() => {
    if (!selection) return
    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target
      if (!(target instanceof Element)) return
      if (target.closest('[data-reader-token]') || target.closest('[data-word-meaning-strip]')) return
      onDismiss()
    }
    document.addEventListener('pointerdown', handlePointerDown)
    return () => document.removeEventListener('pointerdown', handlePointerDown)
  }, [selection, onDismiss])

  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    const next = event.relatedTarget
    if (next instanceof Element && next.closest('[data-word-meaning-strip], [data-reader-token]')) {
      return
    }
    onDismiss()
  }

  return (
    <div
      data-word-meaning-strip
      role="region"
      aria-label="Word meaning"
      aria-live="polite"
      aria-atomic="true"
      onBlur={handleBlur}
      className="sticky bottom-0 z-20 mt-3 min-h-[5.5rem] rounded-t-xl border border-border/70 bg-card/95 px-3 py-2 shadow-[0_-6px_18px_rgba(24,20,10,0.08)] supports-[backdrop-filter]:bg-card/90 supports-[backdrop-filter]:backdrop-blur motion-reduce:transition-none"
    >
      {selection ? (
        <ActiveWord
          selection={selection}
          detail={detail}
          status={status}
        />
      ) : (
        <p className="flex min-h-[4.5rem] items-center text-xs text-muted-foreground" dir="ltr" lang="en">
          Hover, tap, or focus a source word to read its stored lexicon entry.
        </p>
      )}
    </div>
  )
}

function ActiveWord({
  selection,
  detail,
  status,
}: {
  selection: WordMeaningSelection
  detail: SourceToken | null
  status: VerseUnitState['status']
}) {
  const { token, reference } = selection
  const script = stripScript(token.language ?? detail?.language)
  const reading = wordMeaningReading(token, detail)
  const lemma = (detail?.lemma ?? token.lemma ?? '').trim()
  const transliteration = (detail?.transliteration ?? token.transliteration ?? '').trim()
  const strongs = (detail?.strongs ?? token.strongs ?? '').trim()
  const morph = (detail?.morph ?? token.morph ?? '').trim()
  const morphemes = detail?.morphemes ?? token.morphemes ?? []
  const lexiconHref = strongs
    ? `/lexicon/${encodeURIComponent(strongs)}${
        token.language ? `?language=${token.language}` : ''
      }`
    : null
  const showUnreadable = status === 'error' && reading.hasStrongs

  return (
    <div className="space-y-1.5" dir="ltr" lang="en">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span
          className={`${script.className} text-xl leading-tight`}
          lang={script.lang}
          dir={script.dir}
        >
          {token.form}
        </span>
        {lemma && lemma !== token.form ? (
          <span className="flex items-baseline gap-1">
            <span className="text-[10px] uppercase tracking-wide text-muted-foreground">Lemma</span>
            <span className={`${script.className} text-base leading-snug`} lang={script.lang} dir={script.dir}>
              {lemma}
            </span>
          </span>
        ) : null}
        {transliteration ? (
          <span className="text-xs text-muted-foreground" dir="ltr">
            /{transliteration}/
          </span>
        ) : null}
        {strongs ? (
          <span className="rounded bg-muted px-1.5 py-0.5 font-mono text-[11px] text-foreground" dir="ltr">
            {strongs}
          </span>
        ) : (
          <span className="text-[11px] italic text-amber-700" dir="ltr" lang="en">
            no Strong’s number recorded
          </span>
        )}
        {morph ? (
          <span className="font-mono text-[11px] text-muted-foreground" dir="ltr">
            {morph}
          </span>
        ) : null}
        <span className="text-[10px] uppercase tracking-wide text-muted-foreground" dir="ltr">
          {languageLabel(token.language ?? detail?.language)}
        </span>
        <span className="ml-auto text-[10px] uppercase tracking-wide text-muted-foreground" dir="ltr">
          {reference}
        </span>
      </div>

      {reading.gloss ? (
        <p className="max-w-4xl text-sm leading-relaxed text-foreground" dir="auto" lang="en">
          {reading.gloss}
        </p>
      ) : null}

      {reading.notice ? (
        <p className="flex max-w-4xl items-start gap-1.5 text-xs leading-snug text-amber-800" dir="ltr" lang="en">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{reading.notice}</span>
        </p>
      ) : null}

      {status === 'loading' ? (
        <p className="text-[11px] italic leading-snug text-muted-foreground" dir="ltr" lang="en">
          {WORD_MEANING_READING}
        </p>
      ) : null}

      {showUnreadable ? (
        <p className="text-[11px] leading-snug text-muted-foreground" dir="ltr" lang="en">
          {WORD_MEANING_UNREADABLE}
        </p>
      ) : null}

      {morphemes.length > 0 ? (
        <ol className="flex list-none flex-wrap items-baseline gap-x-3 gap-y-1" dir={script.dir}>
          {morphemes.map((morpheme) => {
            const marker = morphemeNotice(morpheme.state)
            const definition = marker ? '' : (morpheme.definition ?? '').trim()
            return (
              <li key={morpheme.index} className="flex items-baseline gap-1" title={definition || undefined}>
                <span className={`${script.className} text-sm leading-snug`} lang={script.lang} dir={script.dir}>
                  {morpheme.surface}
                </span>
                {marker ? (
                  <span className="text-[10px] italic leading-snug text-amber-700" dir="ltr" lang="en">
                    {marker}
                  </span>
                ) : definition ? (
                  <span className="max-w-[11rem] text-[10px] leading-snug text-muted-foreground" dir="auto" lang="en">
                    {truncateGloss(readerGloss(definition), 10)}
                  </span>
                ) : (
                  <span className="text-[10px] italic leading-snug text-muted-foreground" dir="ltr" lang="en">
                    {WORD_MEANING_MORPHEME_NO_GLOSS}
                  </span>
                )}
              </li>
            )
          })}
        </ol>
      ) : null}

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-muted-foreground" dir="ltr" lang="en">
        <span>Lexicon record only; no machine-generated text.</span>
        {reading.gloss && !reading.notice ? <span className="italic">{WORD_MEANING_TRUNCATED}</span> : null}
        {lexiconHref ? (
          <Link href={lexiconHref} className="font-medium text-accent underline-offset-2 hover:underline">
            Open the full lexicon entry →
          </Link>
        ) : null}
      </div>
    </div>
  )
}

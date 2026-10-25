'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import type { ChapterLexiconVerse, ChapterLexiconWord } from '@/lib/services/chapter-lexicon'
import { TEXTUS_RECEPTUS_BADGE, originalLanguageNotice } from './edition-notice'

interface EnglishVerse {
  verse: number
  text: string
}

function isEcho(head: string, next: string): boolean {
  const a = head.toLowerCase()
  const b = next.toLowerCase()
  if (!b) return false
  if (a.split('/').includes(b)) return true
  const normalize = (word: string) => word.replace(/our/g, 'or')
  const na = normalize(a)
  const nb = normalize(b)
  if (na === nb) return true
  // Short echoes such as "not no", and spelling variants such as
  // "honour"/"honor", where the second word opens the same head.
  return Math.min(na.length, nb.length) <= 3 && (na.startsWith(nb) || nb.startsWith(na))
}

/**
 * The gloss arrives from the lexicon API already cut to the headword's first
 * six words. This is the last line of defence before the text reaches the
 * page: it strips apparatus the cut can still drag along ("Variants: …",
 * "Aramaic of …"), folds a repeated headword ("king king") to one word, and
 * refuses to render an unclosed parenthesis or a dangling article.
 *
 * Nothing here clips or elides — the whole gloss the record holds is rendered,
 * and the full definition is still one click away on the word's lexicon entry.
 */
export function readerGloss(value: string): string {
  let text = value.replace(/\s+/g, ' ').trim()
  if (!text) return ''

  text = text
    .replace(/\s*§.*$/, '')
    .replace(/\s+(?:Aramaic|Hebrew)\s+(?:of|equivalent)\b.*$/i, '')
    .replace(/\s+(?:Variants|Strong's Definition|Usage|BDB):.*$/i, '')
    .replace(/\s+(?:Aramaic|Hebrew)[.…]*\s*$/, '')
    .trim()

  // Numbered senses ("year 1) year 1a) ...") repeat the headword.
  text = text.replace(/\s+\d+[a-z]?\).*$/i, '').trim()

  // The upstream cut can stop inside "(the"; never show an open parenthesis.
  const open = text.lastIndexOf('(')
  if (open >= 0 && !text.slice(open).includes(')')) {
    text = text.slice(0, open).trim()
  }

  // Alternates stay: "to say, speak, command, promise, think" is the gloss,
  // and cutting at the first comma would drop the senses the reader needs.

  const head = text.split(/\s+/)[0]
  const rest = text.slice(head.length).trim()
  const next = rest.split(/\s+/)[0]?.replace(/[.!?,;:)\]]+$/, '') || ''
  if (next && isEcho(head, next)) return head

  // Grammar apparatus before the headword ("(P'al) to be gone").
  const paren = text.indexOf('(')
  if (paren > 0) text = text.slice(0, paren).trim()

  // A word cut can leave a dangling article or preposition.
  text = text
    .replace(/\s+\b(?:a|an|the|of|to|in|at|on|by|for|with|from|and|or|as|that|which)\b[.,;:]?$/i, '')
    .trim()
  // "Nebuchadnezzar A man living at the" -> "Nebuchadnezzar".
  text = text.replace(/^(.+?)\s+(?:A|An|The)\s+.*$/, '$1').trim()

  return text.replace(/[\s,;:]+$/, '')
}

export function scriptFor(language: ChapterLexiconWord['language']) {
  if (language === 'hebrew') {
    return { className: 'font-[family-name:var(--font-hebrew)]', lang: 'he', dir: 'rtl' as const }
  }
  if (language === 'aramaic') {
    // Aramaic in these corpora is written in the Hebrew square script, so it
    // uses the same face; the language tag is what lets a screen reader pick
    // an Aramaic voice instead of guessing from the script.
    return { className: 'font-[family-name:var(--font-hebrew)]', lang: 'arc', dir: 'rtl' as const }
  }
  if (language === 'greek') {
    return { className: 'font-[family-name:var(--font-script)]', lang: 'grc', dir: 'ltr' as const }
  }
  return { className: 'font-[family-name:var(--font-script)]', lang: 'la', dir: 'ltr' as const }
}

function WordChip({ word }: { word: ChapterLexiconWord }) {
  const script = scriptFor(word.language)
  const gloss = readerGloss(word.gloss)
  const body = (
    <>
      <span className={`${script.className} text-base leading-snug`} lang={script.lang} dir={script.dir}>
        {word.form}
      </span>
      {word.phonetic ? (
        <span className="text-[11px] tracking-wide text-muted-foreground" dir="ltr">
          /{word.phonetic}/
        </span>
      ) : null}
      {gloss ? (
        // The chip sits in an RTL list, so an undeclared direction would let
        // the row reorder the English gloss (trailing punctuation jumping to
        // the left). `auto` takes the direction of the gloss's own first
        // strong character: left for the English definitions the lexicon
        // stores, right if one ever opens with a Hebrew form. Same reasoning
        // as the check answers in components/language-course/lesson-checks.tsx.
        <span className="max-w-[9rem] text-[11px] leading-snug text-muted-foreground" dir="auto" lang="en">
          {gloss}
        </span>
      ) : null}
    </>
  )
  const className = 'flex max-w-[10rem] flex-col items-start'
  if (!word.strongsNumber) return <span className={className}>{body}</span>
  return (
    <Link
      href={`/lexicon/${encodeURIComponent(word.strongsNumber)}?language=${word.language}`}
      className={`${className} rounded-sm hover:bg-muted`}
    >
      {body}
    </Link>
  )
}

export function ChapterLexicon({
  book,
  chapter,
  english,
}: {
  book: string
  chapter: number
  english: EnglishVerse[]
}) {
  const [verses, setVerses] = useState<ChapterLexiconVerse[]>([])
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    async function load() {
      setLoading(true)
      setError(null)
      try {
        const response = await fetch(
          `/api/bible/chapter-lexicon?book=${encodeURIComponent(book)}&chapter=${chapter}`,
        )
        const data = await response.json()
        if (cancelled) return
        if (!response.ok) {
          setError(data.error || 'The lexicon for this chapter could not be read.')
          setVerses([])
          return
        }
        setVerses(data.chapter?.verses || [])
      } catch {
        if (!cancelled) setError('The lexicon for this chapter could not be read.')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [book, chapter])

  const englishByVerse = new Map(english.map((verse) => [verse.verse, verse.text]))
  const ordered = verses.some((verse) => verse.ordered)
  const loose = verses.some((verse) => !verse.ordered)

  return (
    <section className="rounded-xl border border-border/70 bg-card p-6">
      <h2 className="font-serif text-2xl">Original language</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Words stored for {book} {chapter}, with the lexicon gloss and pronunciation. Select a word to open its entry.
        {ordered && loose ? ' A running line appears where the text order is stored.' : ''}
      </p>

      {loading ? <p className="mt-6 text-sm text-muted-foreground">Reading the lexicon…</p> : null}
      {error ? <p className="mt-6 text-sm text-destructive">{error}</p> : null}
      {!loading && !error && verses.length === 0 ? (
        <p className="mt-6 text-sm text-muted-foreground">No lexicon words are stored for this chapter.</p>
      ) : null}

      {verses.length > 0 ? (
        <ol className="mt-4 divide-y divide-border/60 border-y border-border/60">
          {verses.map((verse) => {
            const rightToLeft = verse.language === 'hebrew' || verse.language === 'aramaic'
            const englishText = englishByVerse.get(verse.verse)
            return (
              <li key={verse.verse} className="py-4">
                <p className="text-sm" dir="ltr">
                  <span className="font-medium" lang="en">
                    {book} {chapter}:{verse.verse}
                  </span>
                  {verse.textBase === 'tr' ? (
                    <span className="ml-2 rounded-full border border-border/70 bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                      {TEXTUS_RECEPTUS_BADGE}
                    </span>
                  ) : null}
                </p>
                {verse.textBase === 'tr' ? (
                  <p className="mt-1 max-w-3xl text-xs leading-relaxed text-muted-foreground" dir="ltr" lang="en">
                    {originalLanguageNotice(verse.textBase)}
                  </p>
                ) : null}
                {englishText ? (
                  <p className="mt-1 max-w-3xl text-sm leading-relaxed" dir="ltr" lang="en">
                    {englishText}
                  </p>
                ) : null}
                <ol
                  className={`mt-3 flex list-none flex-wrap gap-x-4 gap-y-3 ${rightToLeft && verse.ordered ? 'justify-end' : ''}`}
                  dir={rightToLeft && verse.ordered ? 'rtl' : 'ltr'}
                >
                  {verse.words.map((word, index) => (
                    <li key={`${word.form}-${word.strongsNumber}-${index}`} dir={rightToLeft ? 'rtl' : 'ltr'}>
                      <WordChip word={word} />
                    </li>
                  ))}
                </ol>
              </li>
            )
          })}
        </ol>
      ) : null}
    </section>
  )
}

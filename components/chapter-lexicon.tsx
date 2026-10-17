'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import type { ChapterLexiconVerse, ChapterLexiconWord } from '@/lib/services/chapter-lexicon'

interface EnglishVerse {
  verse: number
  text: string
}

function WordChip({ word }: { word: ChapterLexiconWord }) {
  const body = (
    <>
      <span className="font-serif text-base leading-snug">{word.form}</span>
      {word.phonetic ? (
        <span className="text-[11px] tracking-wide text-muted-foreground" dir="ltr">
          /{word.phonetic}/
        </span>
      ) : null}
      {word.gloss ? <span className="max-w-[9rem] text-[11px] leading-snug text-muted-foreground">{word.gloss}</span> : null}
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
                <p className="text-sm">
                  <span className="font-medium">
                    {book} {chapter}:{verse.verse}
                  </span>
                </p>
                {englishText ? <p className="mt-1 max-w-3xl text-sm leading-relaxed">{englishText}</p> : null}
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

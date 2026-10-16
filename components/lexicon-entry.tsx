'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'

interface LexiconOccurrence {
  passage: string
  form: string
  contextWindow: string
  words?: { form: string; phonetic: string }[]
  english?: string
  englishVersion?: string
}

interface LexiconDetail {
  language: string
  strongsNumber: string
  lemma: string
  transliteration: string
  phonetic: string
  definition: string
  partOfSpeech: string
  frequency: number
  semanticDomain: string[]
  grammar: { label: string; value: string }[]
  cognates: string[]
  occurrences: LexiconOccurrence[]
}

function sameWrittenForm(left: string, right: string): boolean {
  const bare = (value: string) => value.normalize('NFD').replace(/\p{P}/gu, '').trim()
  return Boolean(right) && bare(left) === bare(right)
}

export function LexiconEntry({ strongs, language }: { strongs: string; language?: string }) {
  const [entry, setEntry] = useState<LexiconDetail | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    async function load() {
      setLoading(true)
      setError(null)
      try {
        const languageQuery = language ? `?language=${encodeURIComponent(language)}` : ''
        const response = await fetch(`/api/lexicon/${encodeURIComponent(strongs)}${languageQuery}`)
        const data = await response.json()
        if (cancelled) return
        if (!response.ok) {
          setError(data.error || 'That word is not in the lexicon.')
          setEntry(null)
          return
        }
        setEntry(data.entry)
      } catch {
        if (!cancelled) setError('The lexicon could not be read')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [strongs, language])

  if (loading) {
    return <p className="pt-8 text-sm text-muted-foreground">Opening the entry…</p>
  }

  if (error || !entry) {
    return (
      <div className="pt-8">
        <p className="text-sm text-destructive">{error || 'That word is not in the lexicon.'}</p>
        <Button asChild variant="outline" className="mt-4">
          <Link href="/lexicon">Back to the lexicon</Link>
        </Button>
      </div>
    )
  }

  const sound = [entry.transliteration, entry.phonetic ? `/${entry.phonetic}/` : ''].filter(Boolean).join(' · ')
  const ask = `Trace ${entry.transliteration || entry.lemma} (${entry.strongsNumber}) in the lexicon.`
  const rightToLeft = entry.language === 'hebrew' || entry.language === 'aramaic'

  return (
    <article>
      <Link href={`/lexicon?language=${entry.language}`} className="text-sm text-muted-foreground hover:text-foreground">
        ← {entry.language} lexicon
      </Link>
      <header className="mt-4 border-b border-border/60 pb-6">
        <div className="flex items-baseline justify-between gap-4">
          <h1 className="font-serif text-5xl leading-none">{entry.lemma}</h1>
          <p className="text-sm text-muted-foreground">
            {entry.language === 'latin' ? `Lemma ${entry.strongsNumber}` : entry.strongsNumber}
          </p>
        </div>
        {sound && <p className="mt-3 text-lg text-muted-foreground">{sound}</p>}
        <p className="mt-2 text-sm text-muted-foreground">
          {[entry.partOfSpeech, entry.frequency ? `${entry.frequency.toLocaleString()} occurrences` : '']
            .filter(Boolean)
            .join(' · ')}
        </p>
      </header>

      <section className="mt-6 max-w-3xl">
        <h2 className="text-xs uppercase tracking-wide text-muted-foreground">Gloss</h2>
        <p className="mt-2 whitespace-pre-wrap text-base leading-relaxed">{entry.definition}</p>
      </section>

      {entry.grammar.length > 0 && (
        <section className="mt-8">
          <h2 className="text-xs uppercase tracking-wide text-muted-foreground">Form</h2>
          <dl className="mt-3 grid gap-3 sm:grid-cols-2">
            {entry.grammar.map((item) => (
              <div key={item.label} className="border-b border-border/40 pb-2">
                <dt className="text-xs text-muted-foreground">{item.label}</dt>
                <dd className="text-sm">{item.value}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {entry.semanticDomain.length > 0 && (
        <p className="mt-6 text-sm text-muted-foreground">Domains: {entry.semanticDomain.join(', ')}</p>
      )}

      {entry.cognates.length > 0 && (
        <p className="mt-2 text-sm">
          Related:{' '}
          {entry.cognates.map((cognate, index) => (
            <span key={cognate}>
              {/^([GHA])\d+$/i.test(cognate) ? (
                <Link href={`/lexicon/${encodeURIComponent(cognate.toUpperCase())}`} className="underline-offset-2 hover:underline">
                  {cognate}
                </Link>
              ) : (
                cognate
              )}
              {index < entry.cognates.length - 1 ? ', ' : ''}
            </span>
          ))}
        </p>
      )}

      <div className="mt-8">
        <Button asChild>
          <Link href={`/study?mode=language&q=${encodeURIComponent(ask)}`}>Ask about this word</Link>
        </Button>
      </div>

      {entry.occurrences.length > 0 && (
        <section className="mt-10">
          <h2 className="text-xs uppercase tracking-wide text-muted-foreground">In the text</h2>
          <ul className="mt-3 divide-y divide-border/60 border-y border-border/60">
            {entry.occurrences.map((occurrence, index) => {
              const words =
                occurrence.words && occurrence.words.length > 0
                  ? occurrence.words
                  : occurrence.contextWindow.split(/\s+/).filter(Boolean).map((form) => ({ form, phonetic: '' }))
              return (
                <li key={`${occurrence.passage}-${index}`} className="py-4">
                  <p className="text-sm">
                    <span className="font-medium">{occurrence.passage || 'Passage'}</span>
                    {occurrence.form ? <span className="ml-2 font-serif">{occurrence.form}</span> : null}
                  </p>
                  {words.length > 0 && (
                    <ol
                      className={`mt-2 flex list-none flex-wrap gap-x-4 gap-y-3 ${rightToLeft ? 'justify-end' : ''}`}
                      dir={rightToLeft ? 'rtl' : 'ltr'}
                    >
                      {words.map((word, wordIndex) => (
                        <li
                          key={`${word.form}-${wordIndex}`}
                          className={`flex flex-col ${rightToLeft ? 'items-end' : 'items-start'} ${
                            sameWrittenForm(word.form, occurrence.form) ? 'rounded-sm bg-muted px-1.5 py-0.5' : ''
                          }`}
                        >
                          <span className="font-serif text-base leading-snug">{word.form}</span>
                          {word.phonetic ? (
                            <span className="text-[11px] tracking-wide text-muted-foreground" dir="ltr">
                              /{word.phonetic}/
                            </span>
                          ) : null}
                        </li>
                      ))}
                    </ol>
                  )}
                  {occurrence.english ? (
                    <p className="mt-2 max-w-3xl text-sm leading-relaxed" dir="ltr">
                      <span className="mr-2 text-[11px] uppercase tracking-wide text-muted-foreground">
                        {occurrence.englishVersion || 'English'}
                      </span>
                      {occurrence.english}
                    </p>
                  ) : null}
                </li>
              )
            })}
          </ul>
        </section>
      )}
    </article>
  )
}

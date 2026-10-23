'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import type { LexiconEntry, LexiconLanguage } from '@/lib/services/lexicon-catalog'

// `Language` mirrors the languages the catalogue knows about, including Latin,
// which is served from the Vulgate corpus rather than a Strong's lexicon.
type Language = LexiconLanguage

const LANGUAGES: { id: Language; label: string }[] = [
  { id: 'greek', label: 'Greek' },
  { id: 'hebrew', label: 'Hebrew' },
  { id: 'aramaic', label: 'Aramaic' },
  { id: 'latin', label: 'Latin' },
]

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')

export function LexiconBrowser() {
  const router = useRouter()
  const params = useSearchParams()
  const language = (LANGUAGES.some((item) => item.id === params.get('language'))
    ? params.get('language')
    : 'greek') as Language
  const letter = (params.get('letter') || '').toUpperCase()
  const queryParam = params.get('q') || ''

  const [draft, setDraft] = useState(queryParam)
  const [words, setWords] = useState<LexiconEntry[]>([])
  const [offset, setOffset] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [hasMore, setHasMore] = useState(false)

  useEffect(() => {
    setDraft(queryParam)
  }, [queryParam])

  const load = useCallback(async (nextOffset: number, append: boolean) => {
    setLoading(true)
    setError(null)
    const search = new URLSearchParams({ language, offset: String(nextOffset) })
    if (queryParam) search.set('q', queryParam)
    else if (letter) search.set('letter', letter)

    try {
      const response = await fetch(`/api/lexicon?${search.toString()}`)
      const data = await response.json()
      if (!response.ok) {
        setError(data.error || 'The lexicon could not be read')
        if (!append) setWords([])
        return
      }
      const page = (data.words || []) as LexiconEntry[]
      setWords((current) => (append ? [...current, ...page] : page))
      setOffset(nextOffset)
      setHasMore(page.length >= 40)
    } catch {
      setError('The lexicon could not be read')
    } finally {
      setLoading(false)
    }
  }, [language, letter, queryParam])

  useEffect(() => {
    load(0, false)
  }, [load])

  function push(next: { language?: Language; q?: string; letter?: string }) {
    const search = new URLSearchParams()
    const nextLanguage = next.language || language
    search.set('language', nextLanguage)
    if (next.q) search.set('q', next.q)
    else if (next.letter) search.set('letter', next.letter)
    router.push(`/lexicon?${search.toString()}`)
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-background pb-16">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <header className="border-b border-border/60 pb-6">
          <h1 className="font-serif text-4xl">Lexicon</h1>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
            Greek, Hebrew, and Aramaic words from the biblical text: the lemma, how it is written in Latin letters, the sound when we have it, and the gloss.
            A rough spelling of the sound is enough, such as hesed, ah-gah-pay, or theh-os.
            Latin is the Clementine Vulgate. It has no Strong’s numbers; the linked ones are the Greek or Hebrew words that Latin lemma translates. Psalm numbers in that edition follow the Greek.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {LANGUAGES.map((item) => (
              <Button
                key={item.id}
                type="button"
                size="sm"
                variant={language === item.id ? 'default' : 'outline'}
                onClick={() => push({ language: item.id })}
              >
                {item.label}
              </Button>
            ))}
          </div>
        </header>

        <form
          className="mt-6 flex gap-2"
          onSubmit={(event) => {
            event.preventDefault()
            push({ q: draft.trim(), language })
          }}
        >
          <Input
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Sound, transliteration, gloss, or Strong's number"
            aria-label="Search the lexicon"
          />
          <Button type="submit">Search</Button>
        </form>

        <div className="mt-4 flex flex-wrap gap-1">
          <Button
            type="button"
            size="sm"
            variant={!letter && !queryParam ? 'secondary' : 'ghost'}
            onClick={() => push({ language })}
          >
            Common
          </Button>
          {LETTERS.map((item) => (
            <Button
              key={item}
              type="button"
              size="sm"
              variant={letter === item && !queryParam ? 'secondary' : 'ghost'}
              onClick={() => push({ language, letter: item })}
            >
              {item}
            </Button>
          ))}
        </div>

        <p className="mt-6 text-xs uppercase tracking-wide text-muted-foreground">
          {queryParam ? `Results for “${queryParam}”` : letter ? `Transliterations starting with ${letter}` : 'Most frequent'}
        </p>

        {error && <p className="mt-4 text-sm text-destructive">{error}</p>}

        <ul className="mt-3 divide-y divide-border/60 border-y border-border/60">
          {words.map((word) => (
            <li key={`${word.language}-${word.strongsNumber}`}>
              <Link href={`/lexicon/${encodeURIComponent(word.strongsNumber)}?language=${word.language}`} className="block py-4 hover:bg-muted/40">
                <div className="flex items-baseline justify-between gap-4">
                  <span className="font-serif text-2xl leading-none">{word.lemma}</span>
                  <span className="shrink-0 text-xs text-muted-foreground">{word.strongsNumber}</span>
                </div>
                <p className="mt-1 text-sm text-muted-foreground">
                  {[word.transliteration, word.phonetic ? `/${word.phonetic}/` : '', word.partOfSpeech, word.frequency ? `${word.frequency.toLocaleString()}×` : '']
                    .filter(Boolean)
                    .join(' · ')}
                </p>
                <p className="mt-1 text-sm leading-relaxed">{clip(word.definition, 180)}</p>
              </Link>
            </li>
          ))}
        </ul>

        {!loading && words.length === 0 && !error && (
          <p className="mt-6 text-sm text-muted-foreground">No entry matched. Try another spelling of the sound, a Strong’s number, or the other language.</p>
        )}
        {loading && <p className="mt-4 text-sm text-muted-foreground">Opening the lexicon…</p>}
        {hasMore && !loading && (
          <div className="mt-4">
            <Button type="button" variant="outline" onClick={() => load(offset + 40, true)}>
              More entries
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}

function clip(text: string, max: number): string {
  const trimmed = text.replace(/\s+/g, ' ').trim()
  if (trimmed.length <= max) return trimmed
  return `${trimmed.slice(0, max)}…`
}

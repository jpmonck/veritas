'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import type { LexiconEntry, LexiconLanguage, LexiconSearchMatch } from '@/lib/services/lexicon-catalog'
import { describeDecomposition } from '@/lib/services/transliteration-match'
import { LexiconUntranslatedNote } from '@/components/lexicon-untranslated-note'
import { OriginalLanguageText } from '@/components/original-language'
import { PhraseResults } from '@/components/phrase-results'
import { scriptProps } from '@/lib/script-language'
import { lexiconEntryHref } from '@/lib/seo/lexicon-href'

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

  // Two or more words are read as a phrase: verses where those words stand
  // next to each other. This is a separate result type from the entry list
  // below, and it is only requested when the query really has two words, so a
  // single-word search makes exactly the requests it made before.
  const phraseQuery =
    queryParam.trim().split(/[\s\u05BE]+/).filter(Boolean).length >= 2 ? queryParam.trim() : ''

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
            Words from the biblical text in Greek, Hebrew, Aramaic, and Latin: the lemma, how it is written in Latin letters, the sound when we have it, and the gloss.
            A rough spelling of the sound is enough, such as hesed, ah-gah-pay, or theh-os. A prefixed spelling works too: bereshit finds{' '}
            <OriginalLanguageText text="רֵאשִׁית" /> (H7225){' '}
            and names the preposition <OriginalLanguageText text="בְּ" /> the token carries, without pretending the fused form is its own word.{' '}
            Latin is the Clementine Vulgate. Every form it prints can be looked up here; the 40 curated headwords carry a Veritas gloss, and an uncurated form shows its recorded occurrences and, where Whitaker’s Words reads the spelling, that dictionary’s lemma, parse and gloss. Latin has no Strong’s numbers. Psalm numbers in that edition follow the Greek.
          </p>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
            Two or more words are read as a phrase: the verses where those words are consecutive tokens, in that
            order, with the article and other bound prefixes allowed inside a token. The entry list below answers
            one word at a time.
          </p>
          <LexiconUntranslatedNote />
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
            placeholder={
              language === 'latin'
                ? 'A Latin form as the Vulgate prints it, e.g. laudem'
                : "Sound, transliteration, gloss, or Strong's number"
            }
            aria-label="Search the lexicon"
          />
          <Button type="submit">Search</Button>
        </form>

        {phraseQuery ? <PhraseResults key={phraseQuery} query={phraseQuery} /> : null}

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
              <Link href={lexiconEntryHref(word.strongsNumber, word.language)} className="block py-4 hover:bg-muted/40">
                <div className="flex items-baseline justify-between gap-4">
                  <span className="font-serif text-2xl leading-none" {...scriptProps(word.language)}>{word.lemma}</span>
                  {word.language !== 'latin' && (
                    <span className="shrink-0 text-xs text-muted-foreground">{word.strongsNumber}</span>
                  )}
                </div>
                <p className="mt-1 text-sm text-muted-foreground">
                  {[word.transliteration, word.phonetic ? `/${word.phonetic}/` : '', word.partOfSpeech, word.frequency ? `${word.frequency.toLocaleString('en-US')}×` : '']
                    .filter(Boolean)
                    .join(' · ')}
                </p>
                <p className="mt-1 text-sm leading-relaxed">
                  {word.definition ? (
                    <OriginalLanguageText text={clip(word.definition, 180)} />
                  ) : word.latin && word.latin.readings[0] ? (
                    <>
                      <OriginalLanguageText text={clip(word.latin.readings[0].gloss, 180)} />
                      <span className="ml-1 text-xs text-muted-foreground">&mdash; Whitaker&rsquo;s Words</span>
                    </>
                  ) : (
                    <span className="text-muted-foreground">
                      No published definition is imported for this form.
                    </span>
                  )}
                </p>
              </Link>
              {word.match ? <FusedMatch entry={word} match={word.match} /> : null}
            </li>
          ))}
        </ul>

        {!loading && words.length === 0 && !error && !phraseQuery && (
          <p className="mt-6 text-sm text-muted-foreground">
            {language === 'latin'
              ? 'No attested Clementine form matched. The Latin index holds every form the Vulgate prints; try the spelling as it appears in the text.'
              : 'No entry matched. Try another spelling of the sound, a Strong’s number, or the other language.'}
          </p>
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

/**
 * Why this result answered the query, when the query was a fused spelling.
 *
 * The entry above is still the lexical core (H7225). This block shows the
 * stored segmentation of the token that made the match, and names each bound
 * part from the stored morphology — preposition, article, conjunction,
 * direct-object marker — with the separate number the corpus uses for it.
 * The number comes only from the cited occurrence, so it is never a claim the
 * passage does not support; when no occurrence could be read, no number is
 * shown at all.
 */
function FusedMatch({ entry, match }: { entry: LexiconEntry; match: LexiconSearchMatch }) {
  const decomposition = match.decomposition
  const scriptLang = entry.language === 'aramaic' ? 'arc' : 'he'
  const core = { strongsNumber: entry.strongsNumber, lemma: entry.lemma }

  return (
    <div className="mb-4 mt-2 rounded-md border border-border/60 bg-muted/30 px-3 py-2" dir="ltr" lang="en">
      <p className="text-[10px] uppercase tracking-wide text-muted-foreground">
        Matched a fused written form{decomposition?.passage ? ` · ${decomposition.passage}` : ''}
      </p>
      {decomposition ? (
        <>
          <p className="mt-1 font-serif text-lg leading-snug" dir="rtl" lang={scriptLang}>
            {decomposition.form}
          </p>
          <ul className="mt-1 flex flex-wrap gap-x-5 gap-y-1 text-xs">
            {decomposition.parts.map((part, index) => (
              <li key={`${part.surface}-${index}`} className="flex flex-col">
                <span className="font-serif text-base leading-snug" dir="rtl" lang={scriptLang}>
                  {part.surface}
                </span>
                <span className="text-muted-foreground">
                  {part.name}
                  {part.gloss ? ` · “${part.gloss}”` : ''}
                  {part.strongsNumber ? ` · ${part.strongsNumber}` : ''}
                </span>
                {part.note ? (
                  <span className="text-[10px] italic leading-snug text-muted-foreground">{part.note}</span>
                ) : null}
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p className="mt-1 text-xs text-muted-foreground">
          {match.prefix.label}
          {match.prefix.gloss ? ` · “${match.prefix.gloss}”` : ''}
        </p>
      )}
      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
        {decomposition
          ? describeDecomposition(decomposition, core)
          : `You matched the lexical entry ${core.strongsNumber}${core.lemma ? ` ${core.lemma}` : ''}. The typed spelling reads it with ${match.prefix.label}${match.prefix.gloss ? ` (“${match.prefix.gloss}”)` : ''}${
              match.prefix.ambiguous
                ? `; the written form could be any of ${match.prefix.candidates.join(', ')}, so no part number is cited here.`
                : `. No stored occurrence was read for this page, so the part number is not cited here.`
            }`}
      </p>
      {decomposition ? (
        <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
          The result is the entry itself, so verses that use the noun without the prefix are included too.
        </p>
      ) : null}
    </div>
  )
}

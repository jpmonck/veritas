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
import { bareStrongsNumber } from '@/lib/lexicon/query'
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

const LANGUAGE_LABELS: Record<Language, string> = {
  greek: 'Greek',
  hebrew: 'Hebrew',
  aramaic: 'Aramaic',
  latin: 'Latin',
}

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')

/** One language's page of an entry search. Mirrors the API's `groups`. */
export interface LexiconResultGroup {
  language: Language
  words: LexiconEntry[]
}

export function LexiconBrowser() {
  const router = useRouter()
  const params = useSearchParams()
  const language = (LANGUAGES.some((item) => item.id === params.get('language'))
    ? params.get('language')
    : 'greek') as Language
  const letter = (params.get('letter') || '').toUpperCase()
  const queryParam = params.get('q') || ''

  const [draft, setDraft] = useState(queryParam)
  const [groups, setGroups] = useState<LexiconResultGroup[]>([])
  // Which languages the search actually read. The empty state names them, so
  // it never says "nothing anywhere" when a script rule skipped a language.
  const [searched, setSearched] = useState<Language[]>([language])
  const [failed, setFailed] = useState<Language[]>([])
  // The cap the server applied to the languages that were not selected.
  const [otherLimit, setOtherLimit] = useState<number | undefined>(undefined)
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
        if (!append) setGroups([])
        return
      }
      const page = (data.words || []) as LexiconEntry[]
      if (append) {
        // A continuation pages the selected language only; the other groups
        // stay as the first page left them.
        setGroups((current) =>
          current.map((group) =>
            group.language === language ? { ...group, words: [...group.words, ...page] } : group,
          ),
        )
      } else {
        const next: LexiconResultGroup[] =
          Array.isArray(data.groups) && data.groups.length > 0
            ? (data.groups as LexiconResultGroup[])
            : [{ language, words: page }]
        setGroups(next)
        setSearched(
          Array.isArray(data.searched) && data.searched.length > 0
            ? (data.searched as Language[])
            : [language],
        )
        setFailed(Array.isArray(data.failed) ? (data.failed as Language[]) : [])
        setOtherLimit(typeof data.otherLimit === 'number' ? data.otherLimit : undefined)
      }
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
            A typed word is searched in every language that can spell it, so a Latin form is found even while Greek is selected. Latin is the Clementine Vulgate. Every form it prints can be looked up here; the 40 curated headwords carry a Veritas gloss, and an uncurated form shows its recorded occurrences and, where Whitaker’s Words reads the spelling, that dictionary’s lemma, parse and gloss. Latin has no Strong’s numbers. Psalm numbers in that edition follow the Greek.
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
                // Keep a typed word when the reader changes language: the
                // cross-language list says "also in Latin", and this is the
                // click that follows it.
                onClick={() => push({ language: item.id, q: queryParam || undefined })}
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

        <LexiconSearchResults
          language={language}
          query={queryParam}
          phraseQuery={Boolean(phraseQuery)}
          groups={groups}
          searched={searched}
          failed={failed}
          otherLimit={otherLimit}
          loading={loading}
          error={error}
          hasMore={hasMore}
          onMore={() => load(offset + 40, true)}
        />
      </div>
    </div>
  )
}

/**
 * The entry results, grouped by the language each one actually came from.
 *
 * A typed word searches every language the script leaves possible, so one
 * query can have a Greek answer and a Hebrew one. They are never merged into
 * one ranked list — the corpora are not comparable, and a reader must know
 * which language a lemma belongs to. The selected language's group leads; the
 * others follow under their own heading.
 *
 * The notice is the load-bearing part of the zero-result fallback: when the
 * selected language had no match, the reader is told so plainly, and told which
 * language the matches below came from. Nothing is silently moved.
 *
 * Exported separately from the browser so a server render can pin the labels,
 * the notice and the entry hrefs without a browser.
 */
export function LexiconSearchResults({
  language,
  query,
  phraseQuery = false,
  groups,
  searched,
  failed = [],
  otherLimit,
  loading,
  error,
  hasMore,
  onMore,
}: {
  language: Language
  query: string
  /** A two-word query renders its own phrase panel; the entry list is extra. */
  phraseQuery?: boolean
  groups: LexiconResultGroup[]
  searched: Language[]
  failed?: Language[]
  otherLimit?: number
  loading: boolean
  error: string | null
  hasMore: boolean
  onMore: () => void
}) {
  const visible = groups.filter((group) => group.words.length > 0)
  const selectedWords = groups.find((group) => group.language === language)?.words ?? []
  // A bare number is the one query where two groups are not a coincidence: the
  // numbering restarts in each language, so both words are the answer. Say why
  // they are both here instead of leaving the reader to wonder which is "the"
  // word.
  const numeral = bareStrongsNumber(query)
  // Latin is never read for a numeral (it has no Strong's numbers), so saying
  // "no Latin entry matched" would claim a read that did not happen.
  const numeralUnderLatin = numeral !== null && language === 'latin'
  // A language that could not be read did not "have no match"; never say it did.
  const selectedMissed =
    Boolean(query) &&
    selectedWords.length === 0 &&
    visible.length > 0 &&
    !failed.includes(language) &&
    !numeralUnderLatin
  const showHeadings = visible.length > 1 || selectedMissed
  const languagesRead = searched.length > 0 ? searched : [language]

  return (
    <>
      {error && <p className="mt-4 text-sm text-destructive">{error}</p>}

      {selectedMissed && (
        <p
          role="status"
          className="mt-4 rounded-md border border-border/60 bg-muted/30 px-3 py-2 text-sm leading-relaxed"
        >
          No {LANGUAGE_LABELS[language]} entry matched “{query}”.{' '}
          {visible.length === 1 ? 'The match is in' : 'Matches are in'}{' '}
          {formatLanguages(visible.map((group) => group.language))}.
        </p>
      )}

      {numeral && visible.length > 1 && !numeralUnderLatin ? (
        <p
          role="status"
          className="mt-4 rounded-md border border-border/60 bg-muted/30 px-3 py-2 text-sm leading-relaxed"
        >
          {numeralNotice(numeral, visible)}
        </p>
      ) : null}

      {numeralUnderLatin && visible.length > 0 ? (
        <p
          role="status"
          className="mt-4 rounded-md border border-border/60 bg-muted/30 px-3 py-2 text-sm leading-relaxed"
        >
          {latinNumeralNotice(numeral, visible)}
        </p>
      ) : null}

      {/* A numeral short-circuits to one exact entry per numbering, so no cap
          applies and "up to 10" would describe a limit the reader is not
          seeing. */}
      {visible.length > 1 && otherLimit && numeral === null ? (
        <p className="mt-2 text-xs text-muted-foreground">
          Each other language shows up to {otherLimit} matches.
        </p>
      ) : null}

      {failed.length > 0 && (
        <p className="mt-2 text-sm text-muted-foreground">
          {failed.length === 1
            ? `The ${LANGUAGE_LABELS[failed[0]]} catalogue could not be read, so its entries are not listed here.`
            : `The ${formatLanguages(failed)} catalogues could not be read, so their entries are not listed here.`}
        </p>
      )}

      {visible.map((group) => (
        <section key={group.language} className="mt-3" aria-label={`${LANGUAGE_LABELS[group.language]} results`}>
          {showHeadings ? (
            <h2 className="mt-4 text-xs uppercase tracking-wide text-muted-foreground">
              {LANGUAGE_LABELS[group.language]}
            </h2>
          ) : null}
          <ul className="mt-3 divide-y divide-border/60 border-y border-border/60">
            {group.words.map((word) => (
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
        </section>
      ))}

      {!loading && visible.length === 0 && !error && !phraseQuery && (
        <p className="mt-6 text-sm text-muted-foreground">
          {query
            ? failed.length > 0
              ? `No entry matched “${query}” in the languages that could be read.`
              : numeral
                ? `No entry in ${formatLanguages(languagesRead)} carries the number “${query}”.`
                : `No entry in ${formatLanguages(languagesRead)} matched “${query}”. Try another spelling of the sound, a Strong’s number, or another language.`
            : language === 'latin'
              ? 'No attested Clementine form matched. The Latin index holds every form the Vulgate prints; try the spelling as it appears in the text.'
              : 'No entry matched. Try another spelling of the sound, a Strong’s number, or the other language.'}
        </p>
      )}
      {loading && <p className="mt-4 text-sm text-muted-foreground">Opening the lexicon…</p>}
      {hasMore && !loading && (
        <div className="mt-4">
          <Button type="button" variant="outline" onClick={onMore}>
            More entries
          </Button>
        </div>
      )}
    </>
  )
}

function formatList(items: string[]): string {
  if (items.length <= 1) return items[0] ?? ''
  return `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`
}

function formatLanguages(languages: Language[]): string {
  return formatList(languages.map((language) => LANGUAGE_LABELS[language] ?? language))
}

/**
 * Why a bare number answered in more than one language. Each group is named
 * with the id the reader will see on its entry, so the two words are
 * distinguishable at a glance; nothing is called "the" answer.
 */
function numeralNotice(numeral: string, groups: LexiconResultGroup[]): string {
  const parts = groups.map((group) => {
    const id = group.words[0]?.strongsNumber || numeral
    return `${id} (${LANGUAGE_LABELS[group.language]})`
  })
  return `“${numeral}” is a Strong’s number, and more than one numbering has an entry under it here: ${formatList(parts)}. They are different words, so all are shown.`
}

/**
 * The same explanation when Latin is the selected language. The numeral is
 * looked up in the Strong's numberings, but Latin is never read for one, so
 * this must not reuse the "no Latin entry matched" notice: that would claim a
 * read that did not happen.
 */
function latinNumeralNotice(numeral: string, groups: LexiconResultGroup[]): string {
  const parts = groups.map((group) => {
    const id = group.words[0]?.strongsNumber || numeral
    return `${id} (${LANGUAGE_LABELS[group.language]})`
  })
  return `“${numeral}” is a Strong’s number, and Latin has no Strong’s numbers, so it was looked up in the languages that number their words: ${formatList(parts)}.`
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

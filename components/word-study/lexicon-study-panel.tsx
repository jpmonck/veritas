'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { Lock } from 'lucide-react'

import { useAuth } from '@/contexts/auth-context'
import {
  resolveWordStudyIdentity,
  WORD_STUDY_LANGUAGES,
  type WordStudyLanguage,
  type WordStudyWordInput,
} from '@/lib/word-study/identity'
import type { WordStudyEntry } from '@/lib/word-study/entry'
import { fullGloss } from '@/lib/services/chapter-lexicon'
import { fetchWordStudyEntry } from './api'
import { WordStudyNoteEditor } from './word-study-note-editor'
import { WordStudyStarButton } from './word-study-star-button'

interface LexiconIdentityAnswer {
  language: string
  strongsNumber: string
  lemma: string
  transliteration: string
  definition: string
  personal?: { coreDefinition?: string } | null
}

/**
 * The private study panel on one lexicon page.
 *
 * It lives in its own bordered section, not inside the entry article, and it
 * uses a different surface (dashed amber, sans-serif note field, an explicit
 * lock heading) so a user's note cannot be mistaken for an attested BDB or
 * Gesenius statement. The gloss captured as a snapshot is the *core* definition
 * (`personal.coreDefinition` when a personal overlay is present), never the
 * user's own overlay, so the export never labels user text as lexicography.
 */
export function LexiconStudyPanel({ strongs, language }: { strongs: string; language?: string }) {
  const { user } = useAuth()
  const [answer, setAnswer] = useState<LexiconIdentityAnswer | null>(null)
  const [studyEntry, setStudyEntry] = useState<WordStudyEntry | null>(null)
  const [reading, setReading] = useState(true)
  const [studyLoading, setStudyLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    async function load() {
      setReading(true)
      setError(null)
      try {
        const query = language ? `?language=${encodeURIComponent(language)}` : ''
        const response = await fetch(
          `/api/lexicon/${encodeURIComponent(strongs)}${query}`,
          { cache: 'no-store' },
        )
        const body = await response.json()
        if (cancelled) return
        if (!response.ok || !body.entry) {
          setAnswer(null)
          setError(typeof body.error === 'string' ? body.error : 'That word is not in the lexicon.')
          return
        }
        setAnswer(body.entry as LexiconIdentityAnswer)
      } catch {
        if (!cancelled) setError('The lexicon could not be read just now.')
      } finally {
        if (!cancelled) setReading(false)
      }
    }
    void load()
    return () => {
      cancelled = true
    }
  }, [strongs, language])

  const word = useMemo<WordStudyWordInput | null>(() => {
    if (!answer) return null
    if (!(WORD_STUDY_LANGUAGES as readonly string[]).includes(answer.language)) return null
    // The lexicon entry's `definition` is the stored field dump, exactly as the
    // reader card's was: head sense, then "1) … 1a) …" and a `Variants:` tail.
    // The panel still renders the full record, but the gloss it *snapshots* into
    // a saved study is the head sense — the same reading the reader card stores
    // for the same word (`fullGloss` in the verse-unit detail read).
    const coreDefinition = answer.personal?.coreDefinition
    const definition = fullGloss(answer.definition) || answer.definition
    return {
      kind: 'strongs',
      language: answer.language as WordStudyLanguage,
      strongsNumber: answer.strongsNumber,
      surfaceForm: answer.lemma,
      lemma: answer.lemma,
      transliteration: answer.transliteration,
      gloss: coreDefinition || definition,
    }
  }, [answer])

  const wordKey = useMemo(() => {
    if (!word) return null
    try {
      return resolveWordStudyIdentity(word).wordKey
    } catch {
      return null
    }
  }, [word])

  useEffect(() => {
    if (!wordKey) return
    if (!user) {
      setStudyEntry(null)
      setStudyLoading(false)
      return
    }
    let cancelled = false
    setStudyLoading(true)
    fetchWordStudyEntry(wordKey)
      .then((entry) => {
        if (!cancelled) setStudyEntry(entry)
      })
      .catch(() => {
        if (!cancelled) setStudyEntry(null)
      })
      .finally(() => {
        if (!cancelled) setStudyLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [wordKey, user?.id, user])

  if (reading) {
    return (
      <p className="mt-10 border-t border-dashed border-border pt-4 text-sm text-muted-foreground">
        Reading your private study state…
      </p>
    )
  }

  if (!word || !wordKey) {
    // The page itself already reports an unreadable or absent entry; a second
    // error block would only duplicate it.
    return error ? null : null
  }

  return (
    <section
      aria-labelledby="lexicon-private-study-heading"
      className="mt-12 rounded-lg border border-dashed border-amber-500/50 bg-amber-50/30 p-4 sm:p-5 dark:bg-amber-950/10"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2
          id="lexicon-private-study-heading"
          className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.16em] text-amber-900 dark:text-amber-300"
        >
          <Lock className="h-4 w-4" aria-hidden="true" />
          Your word study — private
        </h2>
        <Link href="/word-study" className="text-xs text-muted-foreground underline-offset-2 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">
          Open my word study →
        </Link>
      </div>
      <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-muted-foreground">
        Save this word and keep notes for yourself. Only your account can read this section. Your
        note is your own commentary — it is not a lexicon entry and is never presented as one.
      </p>

      <div className="mt-4 flex flex-wrap items-start gap-3">
        <WordStudyStarButton
          word={word}
          initialFavourited={Boolean(studyEntry?.favouritedAt)}
          onChanged={(entry) => setStudyEntry(entry)}
        />
        {studyEntry?.favouritedAt && (
          <p className="pt-1.5 text-xs text-muted-foreground">
            Starred {new Date(studyEntry.favouritedAt).toLocaleDateString('en-US')}
          </p>
        )}
      </div>

      <div className="mt-4">
        {studyLoading ? (
          <p className="text-xs text-muted-foreground">Reading your private note…</p>
        ) : (
          <WordStudyNoteEditor
            word={word}
            wordKey={wordKey}
            initialNote={studyEntry?.note ?? null}
            enabled={Boolean(user)}
            onSaved={(entry) => setStudyEntry(entry)}
          />
        )}
      </div>
    </section>
  )
}

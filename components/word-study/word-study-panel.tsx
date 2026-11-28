'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { Download, Loader2, Lock, Plus, Star } from 'lucide-react'

import { useAuth } from '@/contexts/auth-context'
import { AuthModal } from '@/components/auth-modal'
import { WordStudyNoteEditor } from './word-study-note-editor'
import { WordStudyStarButton } from './word-study-star-button'
import { deleteWordStudy, fetchWordStudy, patchWordStudy } from './api'
import {
  isNoteOnly,
  wordStudyInputFromEntry,
  type WordStudyEntry,
} from '@/lib/word-study/entry'
import type { WordStudyLanguage, WordStudyWordInput } from '@/lib/word-study/identity'
import {
  WORD_STUDY_SORTS,
  WORD_STUDY_SORT_LABELS,
  type WordStudySort,
} from '@/lib/word-study/sort'
import type { WordStudyCounts } from './api'

const LANGUAGES: Array<{ value: WordStudyLanguage; label: string }> = [
  { value: 'hebrew', label: 'Hebrew' },
  { value: 'aramaic', label: 'Aramaic' },
  { value: 'greek', label: 'Greek' },
  { value: 'latin', label: 'Latin' },
]

function scriptProps(language: WordStudyLanguage) {
  if (language === 'hebrew') {
    return {
      className: 'font-[family-name:var(--font-hebrew)]',
      lang: 'he',
      dir: 'rtl' as const,
    }
  }
  if (language === 'aramaic') {
    return {
      className: 'font-[family-name:var(--font-hebrew)]',
      lang: 'arc',
      dir: 'rtl' as const,
    }
  }
  if (language === 'greek') {
    return {
      className: 'font-[family-name:var(--font-script)]',
      lang: 'grc',
      dir: 'ltr' as const,
    }
  }
  return {
    className: 'font-[family-name:var(--font-script)]',
    lang: 'la',
    dir: 'ltr' as const,
  }
}

function displayForm(entry: WordStudyEntry): string {
  return entry.surfaceForm || entry.lemma || entry.strongsNumber || entry.wordKey
}

function shortDate(iso: string | null): string {
  if (!iso) return '—'
  const date = new Date(iso)
  return Number.isNaN(date.getTime()) ? iso : date.toLocaleDateString('en-US')
}

export function WordStudyPanel() {
  const { user, loading: authLoading } = useAuth()
  const [sort, setSort] = useState<WordStudySort>('alphabetical')
  const [entries, setEntries] = useState<WordStudyEntry[]>([])
  const [counts, setCounts] = useState<WordStudyCounts>({ total: 0, favourites: 0, notes: 0 })
  const [state, setState] = useState<'signed-out' | 'loading' | 'ready' | 'error'>('loading')
  const [error, setError] = useState<string | null>(null)
  const [authOpen, setAuthOpen] = useState(false)
  const [removeError, setRemoveError] = useState<string | null>(null)

  const load = useCallback(async (nextSort: WordStudySort) => {
    setState('loading')
    setError(null)
    try {
      const answer = await fetchWordStudy(nextSort)
      setEntries(answer.entries)
      setCounts(answer.counts)
      setState('ready')
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Could not load your word study.')
      setState('error')
    }
  }, [])

  useEffect(() => {
    if (authLoading) return
    if (!user) {
      setEntries([])
      setCounts({ total: 0, favourites: 0, notes: 0 })
      setState('signed-out')
      return
    }
    void load(sort)
  }, [authLoading, user, sort, load])

  function replaceEntry(entry: WordStudyEntry | null) {
    if (!entry) return
    setEntries((current) => {
      const next = current.filter((item) => item.wordKey !== entry.wordKey)
      next.push(entry)
      return next
    })
  }

  async function removeEntry(entry: WordStudyEntry) {
    const label = displayForm(entry)
    if (
      !window.confirm(
        `Remove ${label} from your word study? Its star${entry.note ? ' and private note' : ''} will be deleted.`,
      )
    ) {
      return
    }
    setRemoveError(null)
    try {
      await deleteWordStudy(entry.wordKey)
      setEntries((current) => current.filter((item) => item.wordKey !== entry.wordKey))
      setCounts((current) => ({
        total: Math.max(0, current.total - 1),
        favourites: Math.max(0, current.favourites - (entry.favouritedAt ? 1 : 0)),
        notes: Math.max(0, current.notes - (entry.note ? 1 : 0)),
      }))
    } catch (failure) {
      setRemoveError(
        failure instanceof Error ? failure.message : 'Could not remove that word from your study.',
      )
    }
  }

  if (authLoading) {
    return <p className="text-sm text-muted-foreground">Checking your session…</p>
  }

  if (!user || state === 'signed-out') {
    return (
      <div className="rounded-lg border border-border bg-card p-6">
        <h2 className="flex items-center gap-2 font-serif text-xl">
          <Lock className="h-5 w-5 text-amber-700 dark:text-amber-400" aria-hidden="true" />
          Your word study is private
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Sign in to star words and keep notes across the lexicons. The database only returns rows
          belonging to the signed-in account, so no other reader — and no public page — can read
          what you save here.
        </p>
        <button
          type="button"
          onClick={() => setAuthOpen(true)}
          className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <Star className="h-4 w-4" aria-hidden="true" />
          Sign in to start
        </button>
        <AuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <section className="rounded-lg border border-border bg-card p-4 sm:p-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-serif text-2xl">My word study</h2>
            <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted-foreground">
              Words you have starred and the private notes you keep on them. Alphabetical order is
              by transliteration — native-script collation and Strong’s-number order are not
              alphabetical, and the lexicon already stores a transliteration for every entry.
            </p>
          </div>
          <div className="text-sm text-muted-foreground">
            {counts.total.toLocaleString('en-US')} {counts.total === 1 ? 'word' : 'words'} ·{' '}
            {counts.favourites.toLocaleString('en-US')} starred · {counts.notes.toLocaleString('en-US')} with notes
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-end justify-between gap-3 border-t border-border/60 pt-4">
          <label className="flex flex-col gap-1 text-xs text-muted-foreground">
            Sort
            <select
              value={sort}
              onChange={(event) => setSort(event.target.value as WordStudySort)}
              className="rounded-md border border-border bg-background px-2.5 py-1.5 text-sm text-foreground"
            >
              {WORD_STUDY_SORTS.map((option) => (
                <option key={option} value={option}>
                  {WORD_STUDY_SORT_LABELS[option]}
                </option>
              ))}
            </select>
          </label>

          <div className="flex flex-wrap gap-2">
            <a
              href={`/api/word-study/export?format=markdown&sort=${sort}`}
              download
              className="inline-flex min-h-11 items-center gap-2 rounded-md border border-border px-3 py-1.5 text-sm hover:bg-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              Export Markdown
            </a>
            <a
              href={`/api/word-study/export?format=json&sort=${sort}`}
              download
              className="inline-flex min-h-11 items-center gap-2 rounded-md border border-border px-3 py-1.5 text-sm hover:bg-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              Export JSON
            </a>
          </div>
        </div>
      </section>

      {state === 'loading' && (
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          Loading your saved words…
        </p>
      )}

      {state === 'error' && (
        <div className="rounded-md border border-destructive/40 bg-destructive/5 p-4">
          <p className="text-sm text-destructive">{error || 'Your word study could not be loaded.'}</p>
          <button
            type="button"
            onClick={() => void load(sort)}
            className="mt-2 inline-flex min-h-11 items-center rounded-md border border-border px-3 py-1.5 text-sm hover:bg-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Try again
          </button>
        </div>
      )}

      {removeError && (
        <p className="text-sm text-destructive" role="alert">
          {removeError}
        </p>
      )}

      {state === 'ready' && entries.length === 0 && (
        <div className="rounded-lg border border-dashed border-border p-6">
          <h3 className="font-serif text-lg">No saved words yet</h3>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Open any lexicon entry and choose “Save to my word study”, or add a word below if the
            occurrence you are studying has no Strong’s number. Nothing is shown here that you did
            not save yourself.
          </p>
        </div>
      )}

      {entries.length > 0 && (
        <div className="space-y-4">
          {entries.map((entry) => {
            const script = scriptProps(entry.language)
            return (
              <article
                key={entry.wordKey}
                className="rounded-lg border border-border bg-card p-4 sm:p-5"
                aria-label={`Saved word ${displayForm(entry)}`}
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p
                      className={`${script.className} text-3xl leading-tight`}
                      lang={script.lang}
                      dir={script.dir}
                    >
                      {displayForm(entry)}
                    </p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {[
                        entry.transliteration,
                        entry.language,
                        entry.strongsNumber
                          ? entry.strongsNumber
                          : 'no Strong’s number recorded',
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                    </p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">
                      Added {shortDate(entry.createdAt)}
                      {entry.favouritedAt ? ` · starred ${shortDate(entry.favouritedAt)}` : ''}
                      {entry.kind === 'fused'
                        ? ` · fused form, ${entry.components.length} ${
                            entry.components.length === 1 ? 'component' : 'components'
                          }`
                        : ''}
                      {isNoteOnly(entry) ? ' · note only (not starred)' : ''}
                    </p>
                    {entry.components.length > 0 && (
                      <p className="mt-1 text-xs text-muted-foreground" dir="auto">
                        Components: {entry.components.map((part) => part.form || part.strongsNumber).join(' + ')}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <WordStudyStarButton
                      word={wordStudyInputFromEntry(entry)}
                      initialFavourited={Boolean(entry.favouritedAt)}
                      onChanged={(updated) => replaceEntry(updated)}
                    />
                    <button
                      type="button"
                      onClick={() => void removeEntry(entry)}
                      className="inline-flex min-h-11 items-center rounded-md border border-border px-2.5 py-1.5 text-xs text-muted-foreground hover:bg-muted hover:text-destructive focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-destructive"
                    >
                      Remove
                    </button>
                  </div>
                </div>

                {entry.glossSnapshot && (
                  <p className="mt-3 border-l-2 border-border pl-3 text-sm leading-relaxed text-muted-foreground">
                    <span className="text-[10px] uppercase tracking-wide">Lexicon gloss at save time (reference)</span>
                    <br />
                    {entry.glossSnapshot}
                  </p>
                )}

                <div className="mt-4">
                  <WordStudyNoteEditor
                    word={wordStudyInputFromEntry(entry)}
                    wordKey={entry.wordKey}
                    initialNote={entry.note}
                    enabled={Boolean(user)}
                    compact
                    onSaved={(updated) => replaceEntry(updated)}
                  />
                </div>
              </article>
            )
          })}
        </div>
      )}

      <AddWordForm
        onAdded={() => {
          void load(sort)
        }}
      />
    </div>
  )
}

/**
 * The honest path for a word the lexicon cannot name: a token with no Strong's
 * number, or a fused form with no entry of its own. No gloss is asked for
 * because there is no reference gloss to record; the user's own words belong in
 * the private note, not in a fabricated lexicon field.
 */
function AddWordForm({ onAdded }: { onAdded: () => void }) {
  const [language, setLanguage] = useState<WordStudyLanguage>('hebrew')
  const [form, setForm] = useState('')
  const [transliteration, setTransliteration] = useState('')
  const [strongsNumber, setStrongsNumber] = useState('')
  const [componentText, setComponentText] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const components = useMemo(
    () =>
      componentText
        .split(',')
        .map((part) => part.trim())
        .filter(Boolean)
        .map((part) =>
          /^[GHAL]\d+$/i.test(part)
            ? { form: '', strongsNumber: part }
            : { form: part },
        ),
    [componentText],
  )

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    setError(null)
    setMessage(null)
    if (!form.trim()) {
      setError('Enter the written form you want to study.')
      return
    }
    const word: WordStudyWordInput = {
      language,
      surfaceForm: form.trim(),
      transliteration: transliteration.trim() || null,
      strongsNumber: strongsNumber.trim() || null,
      components: components.length > 0 ? components : undefined,
      // No gloss: there is no reference-work entry to snapshot here.
    }
    setBusy(true)
    try {
      await patchWordStudy(word, { favourited: true })
      setMessage('Saved to your word study.')
      setForm('')
      setTransliteration('')
      setStrongsNumber('')
      setComponentText('')
      onAdded()
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Could not save that word.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <details className="rounded-lg border border-border bg-card p-4 sm:p-5">
      <summary className="flex cursor-pointer items-center gap-2 text-sm font-medium">
        <Plus className="h-4 w-4" aria-hidden="true" />
        Add a word with no lexicon entry (or a fused form)
      </summary>
      <p className="mt-2 max-w-2xl text-xs leading-relaxed text-muted-foreground">
        Use this for a token whose stored occurrence has no Strong’s number. Its identity comes from
        the written form and language, never from a fabricated Strong’s number. If the word is a
        fused form, list its stored components below to keep it distinct from a simple form.
      </p>
      <form onSubmit={submit} className="mt-4 grid gap-3 sm:grid-cols-2">
        <label className="flex flex-col gap-1 text-xs text-muted-foreground">
          Language
          <select
            value={language}
            onChange={(event) => setLanguage(event.target.value as WordStudyLanguage)}
            className="rounded-md border border-border bg-background px-2.5 py-1.5 text-sm text-foreground"
          >
            {LANGUAGES.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-xs text-muted-foreground">
          Written form
          <input
            value={form}
            onChange={(event) => setForm(event.target.value)}
            placeholder="e.g. עַל־פְּנֵי"
            className="rounded-md border border-border bg-background px-2.5 py-1.5 text-sm text-foreground"
          />
        </label>
        <label className="flex flex-col gap-1 text-xs text-muted-foreground">
          Transliteration (optional; used for alphabetical order)
          <input
            value={transliteration}
            onChange={(event) => setTransliteration(event.target.value)}
            placeholder="e.g. al-pene"
            className="rounded-md border border-border bg-background px-2.5 py-1.5 text-sm text-foreground"
          />
        </label>
        <label className="flex flex-col gap-1 text-xs text-muted-foreground">
          Strong’s number (optional)
          <input
            value={strongsNumber}
            onChange={(event) => setStrongsNumber(event.target.value)}
            placeholder="e.g. H6440 — leave blank if none is recorded"
            className="rounded-md border border-border bg-background px-2.5 py-1.5 text-sm text-foreground"
          />
        </label>
        <label className="flex flex-col gap-1 text-xs text-muted-foreground sm:col-span-2">
          Fused-form components (optional, comma-separated forms or Strong’s numbers)
          <input
            value={componentText}
            onChange={(event) => setComponentText(event.target.value)}
            placeholder="e.g. H5921, פְּנֵי"
            className="rounded-md border border-border bg-background px-2.5 py-1.5 text-sm text-foreground"
          />
        </label>
        <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
          <button
            type="submit"
            disabled={busy}
            className="inline-flex min-h-11 items-center gap-2 rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Star className="h-4 w-4" aria-hidden="true" />}
            Save to my word study
          </button>
          {message && <p className="text-xs text-muted-foreground">{message}</p>}
          {error && <p className="text-xs text-destructive">{error}</p>}
        </div>
      </form>
    </details>
  )
}

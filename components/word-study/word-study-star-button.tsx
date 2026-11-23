'use client'

import { useEffect, useState } from 'react'
import { Star } from 'lucide-react'

import { useAuth } from '@/contexts/auth-context'
import type { WordStudyEntry } from '@/lib/word-study/entry'
import type { WordStudyWordInput } from '@/lib/word-study/identity'
import { AuthModal } from '@/components/auth-modal'
import { useI18n } from '@/components/i18n-provider'
import { patchWordStudy } from './api'

export interface WordStudyStarButtonProps {
  word: WordStudyWordInput
  initialFavourited: boolean
  onChanged?: (entry: WordStudyEntry | null) => void
}

/**
 * Desired-state star. The server is idempotent: starring an already-starred
 * word keeps its original star date, so a double click or a retry cannot
 * reorder the user's study by accident.
 */
export function WordStudyStarButton({
  word,
  initialFavourited,
  onChanged,
}: WordStudyStarButtonProps) {
  const { t } = useI18n()
  const { user, loading } = useAuth()
  const [favourited, setFavourited] = useState(initialFavourited)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [authOpen, setAuthOpen] = useState(false)

  // Every mount point reads the saved entry asynchronously, so the honest
  // value can arrive after the button has rendered. Following the prop keeps a
  // starred word from rendering as unstarred on the lexicon page (and vice
  // versa after a patch), without changing the desired-state request itself.
  useEffect(() => {
    setFavourited(initialFavourited)
  }, [initialFavourited])

  async function toggle() {
    if (!user) {
      setAuthOpen(true)
      return
    }
    const next = !favourited
    setBusy(true)
    setError(null)
    try {
      const entry = await patchWordStudy(word, { favourited: next })
      setFavourited(Boolean(entry?.favouritedAt))
      onChanged?.(entry)
    } catch (failure) {
      setError(
        failure instanceof Error
          ? failure.message
          : t('word.study.error', 'Could not save that word.'),
      )
    } finally {
      setBusy(false)
    }
  }

  if (loading) {
    return (
      <button
        type="button"
        disabled
        className="inline-flex min-h-11 items-center gap-2 rounded-md border border-border px-3 py-1.5 text-sm text-muted-foreground"
      >
        <Star className="h-4 w-4" aria-hidden="true" />
        {t('word.study.checking', 'Checking sign-in…')}
      </button>
    )
  }

  return (
    <div className="inline-flex flex-col items-start gap-1">
      <button
        type="button"
        onClick={toggle}
        disabled={busy}
        aria-pressed={favourited}
        className={`inline-flex min-h-11 items-center gap-2 rounded-md border px-3 py-1.5 text-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
          favourited
            ? 'border-amber-500/60 bg-amber-100/70 text-amber-950 hover:bg-amber-100 dark:bg-amber-900/30 dark:text-amber-100'
            : 'border-border hover:bg-muted'
        } disabled:opacity-60`}
      >
        <Star
          className={`h-4 w-4 ${favourited ? 'fill-current' : ''}`}
          aria-hidden="true"
        />
        {favourited
          ? t('word.study.inStudy', 'In my word study')
          : user
            ? t('word.study.save', 'Save to my word study')
            : t('word.study.signIn', 'Sign in to save this word')}
      </button>
      {error && (
        <p className="text-[11px] text-destructive" role="alert">
          {error}
        </p>
      )}
      <AuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} />
    </div>
  )
}

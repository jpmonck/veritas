'use client'

import { useState } from 'react'
import Link from 'next/link'
import { KeyRound, Mail } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useAuth } from '@/contexts/auth-context'
import { useOptionalI18n } from '@/components/i18n-provider'
import { formatMessage } from '@/lib/bible/edition-copy'
import {
  MAX_PASSWORD_LENGTH,
  MIN_PASSWORD_LENGTH,
  passwordProblem,
} from '@/lib/auth/password'
import {
  FORGOT_PASSWORD_PATH,
  passwordUpdateProblem,
} from '@/lib/auth/recovery'

/**
 * The new-password form behind a recovery link.
 *
 * The link's code was already exchanged by `/auth/callback` before this page
 * loaded, so "the link is valid" is simply "there is a session". A visitor with
 * no session sees the honest explanation and a way to request another link;
 * the form is never rendered for them, so this page cannot be used to set a
 * password on an account the browser is not authenticated as.
 */
export function ResetPasswordForm() {
  const { user, loading, updatePassword } = useAuth()
  const { t } = useOptionalI18n()
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [changed, setChanged] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    const problem = passwordProblem(password, confirmation)
    if (problem === 'too_short') {
      setError(
        formatMessage(
          t('auth.reset.error.short', 'Use at least {min} characters.'),
          { min: MIN_PASSWORD_LENGTH },
        ),
      )
      return
    }
    if (problem === 'too_long') {
      setError(
        formatMessage(
          t('auth.reset.error.long', 'Use at most {max} characters.'),
          { max: MAX_PASSWORD_LENGTH },
        ),
      )
      return
    }
    if (problem === 'mismatch') {
      setError(
        t('auth.reset.error.mismatch', 'The two passwords do not match.'),
      )
      return
    }

    setSubmitting(true)
    const { error: updateError } = await updatePassword(password)
    setSubmitting(false)

    if (!updateError) {
      setChanged(true)
      setPassword('')
      setConfirmation('')
      return
    }

    const reason = passwordUpdateProblem(updateError)
    if (reason === 'same') {
      setError(
        t(
          'auth.reset.error.same',
          'Choose a password different from the current one.',
        ),
      )
    } else if (reason === 'rate_limited') {
      setError(
        t(
          'auth.reset.error.rate',
          'Too many password-change attempts. Wait a moment, then try again.',
        ),
      )
    } else if (reason === 'weak') {
      setError(
        t(
          'auth.reset.error.weak',
          'That password is too easy to guess. Choose a longer, less common one.',
        ),
      )
    } else if (reason === 'too_short') {
      setError(
        formatMessage(
          t('auth.reset.error.short', 'Use at least {min} characters.'),
          { min: MIN_PASSWORD_LENGTH },
        ),
      )
    } else {
      setError(
        t(
          'auth.reset.error.failed',
          'The password could not be changed. The link may have expired; request a new one.',
        ),
      )
    }
  }

  if (loading) {
    return (
      <Card className="w-full max-w-md mx-auto">
        <CardContent className="py-8 text-center text-sm text-muted-foreground" role="status">
          {t('auth.reset.checking', 'Checking this reset link…')}
        </CardContent>
      </Card>
    )
  }

  if (!user) {
    return (
      <Card className="w-full max-w-md mx-auto">
        <CardHeader>
          <CardTitle className="font-serif text-2xl text-accent">
            {t('auth.reset.noSessionTitle', 'This reset link cannot be used')}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            {t(
              'auth.reset.noSessionBody',
              'The link has expired, was already used, or was opened in a different browser. Request a new reset link and open it in the same browser.',
            )}
          </p>
          <Link
            href={FORGOT_PASSWORD_PATH}
            className="inline-flex items-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            <Mail className="h-4 w-4 mr-2" aria-hidden="true" />
            {t('auth.reset.noSessionAction', 'Request a new link')}
          </Link>
        </CardContent>
      </Card>
    )
  }

  if (changed) {
    return (
      <Card className="w-full max-w-md mx-auto">
        <CardHeader>
          <CardTitle className="font-serif text-2xl text-accent">
            {t('auth.reset.successTitle', 'Password changed')}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-foreground" role="status">
            {t(
              'auth.reset.successBody',
              'Your password has been changed, and you are signed in on this device. Use the new password next time you sign in.',
            )}
          </p>
          <Link
            href="/word-study"
            className="inline-flex items-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            {t('auth.reset.successAction', 'Continue')}
          </Link>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <CardTitle className="font-serif text-2xl text-accent">
          {t('auth.reset.title', 'Choose a new password')}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground">
          {formatMessage(
            t(
              'auth.reset.intro',
              'Set a new password for {email}. You will stay signed in on this device.',
            ),
            { email: user.email ?? '' },
          )}
        </p>

        <form onSubmit={handleSubmit} className="space-y-3">
          <Input
            type="password"
            placeholder={t('auth.reset.newPassword', 'New password')}
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            disabled={submitting}
            minLength={MIN_PASSWORD_LENGTH}
            maxLength={MAX_PASSWORD_LENGTH}
            aria-label={t('auth.reset.newPassword', 'New password')}
          />
          <Input
            type="password"
            placeholder={t('auth.reset.confirmPassword', 'Confirm new password')}
            autoComplete="new-password"
            value={confirmation}
            onChange={(e) => setConfirmation(e.target.value)}
            required
            disabled={submitting}
            minLength={MIN_PASSWORD_LENGTH}
            maxLength={MAX_PASSWORD_LENGTH}
            aria-label={t('auth.reset.confirmPassword', 'Confirm new password')}
          />
          <Button type="submit" className="w-full" disabled={submitting || !password || !confirmation}>
            <KeyRound className="h-4 w-4 mr-2" aria-hidden="true" />
            {submitting
              ? t('auth.reset.submitting', 'Changing…')
              : t('auth.reset.submit', 'Change password')}
          </Button>
        </form>

        {error && (
          <div
            className="p-3 bg-destructive/10 border border-destructive/20 rounded-lg text-sm text-destructive"
            role="alert"
          >
            {error}
          </div>
        )}

        <p className="text-xs text-muted-foreground">
          {formatMessage(
            t('auth.reset.hint', 'At least {min} characters.'),
            { min: MIN_PASSWORD_LENGTH },
          )}
        </p>
      </CardContent>
    </Card>
  )
}

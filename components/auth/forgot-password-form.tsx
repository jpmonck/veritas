'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Mail } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useAuth } from '@/contexts/auth-context'
import { useOptionalI18n } from '@/components/i18n-provider'
import { formatMessage } from '@/lib/bible/edition-copy'
import { logger } from '@/lib/logger'

/**
 * Request a recovery email.
 *
 * The success state never says an email was sent, and never says whether the
 * address has an account. `/recover` answers 200 for both cases, and the two
 * remaining outcomes — a project-wide rate limit and a transport fault — are
 * equally address-blind, so neither can be used to probe for an account.
 */
export function ForgotPasswordForm() {
  const { requestPasswordReset } = useAuth()
  const { t } = useOptionalI18n()
  const [email, setEmail] = useState('')
  const [requested, setRequested] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const { outcome } = await requestPasswordReset(email.trim())

    if (outcome === 'sent') {
      setRequested(true)
    } else if (outcome === 'rate_limited') {
      setError(
        t(
          'auth.rateLimit',
          'Supabase is limiting auth emails for the whole app. Wait an hour, then try again. Signing in with your password sends no email.',
        ),
      )
    } else {
      logger.error('Password reset request did not reach the provider')
      setError(
        t(
          'auth.request.failed',
          'The request could not be made. This says nothing about whether an account exists. Try again shortly.',
        ),
      )
    }

    setLoading(false)
  }

  if (requested) {
    return (
      <Card className="w-full max-w-md mx-auto">
        <CardHeader>
          <CardTitle className="font-serif text-2xl text-accent">
            {t('auth.request.sentTitle', 'Request received')}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="w-16 h-16 bg-accent/10 rounded-full flex items-center justify-center mx-auto">
            <Mail className="h-8 w-8 text-accent" aria-hidden="true" />
          </div>
          <p className="text-sm text-foreground" role="status">
            {formatMessage(
              t(
                'auth.request.sentBody',
                'If an account exists for {email}, a reset link was requested. We cannot confirm whether an account exists.',
              ),
              { email },
            )}
          </p>
          <p className="text-sm text-muted-foreground">
            {t(
              'auth.emailLimit',
              'Auth email is capped for the whole project at two messages an hour, so the link may not arrive, or may arrive late. Signing in with a password sends no email.',
            )}
          </p>
          <div className="pt-2">
            <Link
              href="/"
              className="inline-flex items-center rounded-md border border-border px-4 py-2 text-sm font-medium hover:bg-muted"
            >
              {t('auth.request.back', 'Back to sign in')}
            </Link>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <CardTitle className="font-serif text-2xl text-accent">
          {t('auth.request.title', 'Reset your password')}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground">
          {t(
            'auth.request.intro',
            'Enter the email address for your account. If an account exists, a reset link will be requested.',
          )}
        </p>

        <form onSubmit={handleSubmit} className="space-y-3">
          <Input
            type="email"
            placeholder="your.email@example.com"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            disabled={loading}
            aria-label={t('auth.request.emailLabel', 'Email address')}
          />
          <Button type="submit" className="w-full" disabled={loading || !email}>
            <Mail className="h-4 w-4 mr-2" aria-hidden="true" />
            {loading
              ? t('auth.request.submitting', 'Requesting…')
              : t('auth.request.submit', 'Request reset link')}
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

        <div className="text-center">
          <Link
            href="/"
            className="text-sm text-muted-foreground hover:text-accent transition-colors"
          >
            {t('auth.request.back', 'Back to sign in')}
          </Link>
        </div>
      </CardContent>
    </Card>
  )
}

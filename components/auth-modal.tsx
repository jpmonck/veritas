'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useAuth } from '@/contexts/auth-context'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { X, Mail, Lock } from 'lucide-react'
import { TurnstileWidget } from '@/components/turnstile-widget'
import { useOptionalI18n } from '@/components/i18n-provider'
import { formatMessage } from '@/lib/bible/edition-copy'
import { MIN_PASSWORD_LENGTH, MAX_PASSWORD_LENGTH } from '@/lib/auth/password'
import { FORGOT_PASSWORD_PATH } from '@/lib/auth/recovery'
import { logger } from '@/lib/logger'

interface AuthModalProps {
  isOpen: boolean
  onClose: () => void
  defaultMode?: 'signin' | 'signup'
}

export function AuthModal({ isOpen, onClose, defaultMode = 'signin' }: AuthModalProps) {
  const [mode, setMode] = useState<'signin' | 'signup'>(defaultMode)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [usePassword, setUsePassword] = useState(true)
  // The request was accepted. This is deliberately not "an email was sent":
  // the provider's default sender is best-effort and capped project-wide, and
  // the answer must be the same whether or not the address has an account.
  const [requestAccepted, setRequestAccepted] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  // Turnstile tokens are single-use. Remounting the widget with a new key after
  // a failed signup gives the user a fresh challenge instead of a dead token.
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null)
  const [turnstileResetKey, setTurnstileResetKey] = useState(0)
  const turnstileConfigured = Boolean(process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY)
  const { signIn, signUp, signInWithPassword } = useAuth()
  const { t } = useOptionalI18n()

  const dialogRef = useRef<HTMLDivElement | null>(null)
  const restoreFocusRef = useRef<HTMLElement | null>(null)
  const titleId = useId()

  /*
   * A portal at document.body is visually modal but is not modal to assistive
   * technology until it says so. This gives it dialog semantics, moves focus
   * inside on open, keeps Tab inside, closes on Escape and puts focus back on
   * the control that opened it. It previously did none of those things.
   */
  useEffect(() => {
    if (!isOpen) return
    restoreFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null

    const focusables = () => {
      const dialog = dialogRef.current
      if (!dialog) return []
      return Array.from(
        dialog.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((element) => element.getAttribute('aria-hidden') !== 'true')
    }

    const timer = window.setTimeout(() => {
      const preferred = dialogRef.current?.querySelector<HTMLElement>('[data-autofocus]')
      ;(preferred ?? focusables()[0])?.focus()
    }, 0)

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
        return
      }
      if (event.key !== 'Tab') return
      const nodes = focusables()
      if (nodes.length === 0) return
      const first = nodes[0]
      const last = nodes[nodes.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', onKeyDown)
    return () => {
      window.clearTimeout(timer)
      document.removeEventListener('keydown', onKeyDown)
      restoreFocusRef.current?.focus()
    }
  }, [isOpen, onClose])

  if (!isOpen) return null

  const handleMagicLink = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const { outcome } = await signIn(email)

    if (outcome === 'rate_limited') {
      setError(
        t(
          'auth.rateLimit',
          'Supabase is limiting auth emails for the whole app. Sign in with a password. That does not send an email.',
        ),
      )
    } else if (outcome === 'sent') {
      setRequestAccepted(true)
    } else {
      setError(t('auth.magic.failed', 'Could not request a sign-in link. Try again shortly.'))
    }

    setLoading(false)
  }

  const handleEmailPassword = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const result = mode === 'signup'
      ? await signUp(email, password, turnstileToken ?? undefined)
      : await signInWithPassword(email, password)

    if (result.error) {
      setError(result.error.message || `${mode === 'signup' ? 'Failed to sign up' : 'Failed to sign in'}`)
      logger.error(`${mode} error`, result.error)
      if (mode === 'signup') {
        // The token may have been consumed (or rejected); force a new challenge.
        setTurnstileToken(null)
        setTurnstileResetKey((key) => key + 1)
      }
    } else {
      // Success - auth context will handle the state change
      onClose()
    }

    setLoading(false)
  }

  // Render modal in a portal at document.body level to escape nav bar container
  const modalContent = (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-[9999] p-4 overflow-y-auto"
    >
      <div className="flex items-center justify-center min-h-full w-full py-8">
        <Card className="w-full max-w-md relative mx-auto">
          <Button
            variant="ghost"
            size="icon"
            className="absolute top-4 right-4 z-10"
            onClick={onClose}
            aria-label={t('auth.modal.close', 'Close')}
          >
            <X className="h-4 w-4" />
          </Button>

          <CardHeader>
            <CardTitle id={titleId} className="font-serif text-2xl text-accent">
              {requestAccepted ? (
                t('auth.request.sentTitle', 'Request received')
              ) : mode === 'signup' ? (
                t('auth.modal.signupTitle', 'Join Veritas')
              ) : (
                t('auth.modal.signinTitle', 'Welcome Back')
              )}
            </CardTitle>
          </CardHeader>

          <CardContent className="space-y-4">
            {!requestAccepted && (
              <p className="text-sm text-muted-foreground">
                {t(
                  'auth.modal.hint',
                  'Use a password. Magic-link email is capped by Supabase for the whole app, so a password is what keeps sign-in available.',
                )}
              </p>
            )}
            {requestAccepted ? (
              <div className="text-center space-y-4 py-4">
                <div className="w-16 h-16 bg-accent/10 rounded-full flex items-center justify-center mx-auto">
                  <Mail className="h-8 w-8 text-accent" />
                </div>
                <div>
                  <p className="font-semibold text-foreground mb-2">
                    {formatMessage(
                      t(
                        'auth.magic.sentBody',
                        'If an account exists for {email}, a sign-in link was requested. We cannot confirm whether an account exists.',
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
                </div>
                <Button
                  variant="outline"
                  onClick={() => {
                    setRequestAccepted(false)
                    setEmail('')
                  }}
                >
                  {t('auth.magic.useDifferent', 'Use a different email')}
                </Button>
              </div>
            ) : (
              <>
                {/* Magic Link - Primary Method */}
                {!usePassword ? (
                  <>
                    <form onSubmit={handleMagicLink} className="space-y-3">
                      <div>
                        <label htmlFor="auth-magic-email" className="sr-only">
                          {t('auth.emailLabel', 'Email address')}
                        </label>
                        <Input
                          id="auth-magic-email"
                          type="email"
                          autoComplete="email"
                          data-autofocus
                          placeholder="your.email@example.com"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          required
                          disabled={loading}
                          className="w-full"
                        />
                      </div>

                      <Button
                        type="submit"
                        className="w-full"
                        disabled={loading || !email}
                      >
                        <Mail className="h-4 w-4 mr-2" />
                        {mode === 'signup'
                          ? t('auth.modal.magicSignup', 'Sign Up with Magic Link')
                          : t('auth.modal.magicSignin', 'Sign In with Magic Link')}
                      </Button>
                    </form>

                    {/* Toggle to Password */}
                    <div className="text-center">
                      <button
                        type="button"
                        onClick={() => setUsePassword(true)}
                        className="text-sm text-muted-foreground hover:text-accent transition-colors"
                      >
                        {t('auth.modal.usePassword', 'Use password instead')}
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    {/* Email/Password Form */}
                    <form onSubmit={handleEmailPassword} className="space-y-3">
                      <div>
                        <label htmlFor="auth-email" className="sr-only">
                          {t('auth.emailLabel', 'Email address')}
                        </label>
                        <Input
                          id="auth-email"
                          type="email"
                          autoComplete="email"
                          data-autofocus
                          placeholder="your.email@example.com"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          required
                          disabled={loading}
                        />
                      </div>

                      <div>
                        <label htmlFor="auth-password" className="sr-only">
                          {t('auth.passwordLabel', 'Password')}
                        </label>
                        <Input
                          id="auth-password"
                          type="password"
                          autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                          placeholder={
                            mode === 'signup'
                              ? t('auth.modal.passwordPlaceholder.signup', 'Create a password')
                              : t('auth.modal.passwordPlaceholder.signin', 'Enter your password')
                          }
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          required
                          disabled={loading}
                          minLength={MIN_PASSWORD_LENGTH}
                          maxLength={MAX_PASSWORD_LENGTH}
                        />
                      </div>

                      {mode === 'signin' && (
                        <div className="text-right">
                          {/* A plain anchor, not `router.push`: the modal is
                              portalled from the navigation, which survives a
                              client-side route change, so it would stay open
                              over the page it navigated to. A document
                              navigation also unmounts it cleanly. */}
                          <a
                            href={FORGOT_PASSWORD_PATH}
                            onClick={onClose}
                            className="text-sm text-muted-foreground hover:text-accent transition-colors"
                          >
                            {t('auth.forgotPassword', 'Forgot password?')}
                          </a>
                        </div>
                      )}

                      {mode === 'signup' && (
                        <TurnstileWidget
                          key={turnstileResetKey}
                          onVerify={setTurnstileToken}
                          className="flex justify-center"
                        />
                      )}

                      <Button
                        type="submit"
                        className="w-full"
                        disabled={
                          loading ||
                          !email ||
                          !password ||
                          // In production the site key is present; block until the
                          // human passes the challenge. Without a site key (local
                          // dev) the server decides, so do not trap the form.
                          (mode === 'signup' && turnstileConfigured && !turnstileToken)
                        }
                      >
                        <Lock className="h-4 w-4 mr-2" />
                        {mode === 'signup'
                          ? t('auth.modal.createAccount', 'Create Account')
                          : t('auth.modal.signIn', 'Sign In')}
                      </Button>
                    </form>

                    {/* Toggle to Magic Link */}
                    <div className="text-center">
                      <button
                        type="button"
                        onClick={() => setUsePassword(false)}
                        className="text-sm text-muted-foreground hover:text-accent transition-colors"
                      >
                        {t('auth.modal.useMagicLink', 'Use magic link instead')}
                      </button>
                    </div>
                  </>
                )}

                {/* Toggle Mode */}
                <div className="text-center text-sm text-muted-foreground pt-4 border-t border-border">
                  {mode === 'signin' ? (
                    <>
                      {t('auth.modal.noAccount', "Don't have an account?")}{' '}
                      <button
                        type="button"
                        onClick={() => {
                          setMode('signup')
                          setPassword('')
                          setTurnstileToken(null)
                          setTurnstileResetKey((key) => key + 1)
                        }}
                        className="text-accent hover:underline"
                      >
                        {t('auth.modal.signUp', 'Sign up')}
                      </button>
                    </>
                  ) : (
                    <>
                      {t('auth.modal.haveAccount', 'Already have an account?')}{' '}
                      <button
                        type="button"
                        onClick={() => {
                          setMode('signin')
                          setPassword('')
                          setTurnstileToken(null)
                        }}
                        className="text-accent hover:underline"
                      >
                        {t('auth.modal.signInLink', 'Sign in')}
                      </button>
                    </>
                  )}
                </div>
              </>
            )}

            {error && (
              <div
                role="alert"
                aria-live="assertive"
                className="p-3 bg-destructive/10 border border-destructive/20 rounded-lg text-sm text-destructive"
              >
                {error}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )

  // Portal the modal to document.body to escape nav bar container
  if (typeof window === 'undefined') return null
  return createPortal(modalContent, document.body)
}

'use client'

import { useState } from 'react'
import { createPortal } from 'react-dom'
import { useAuth } from '@/contexts/auth-context'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { X, Mail, Lock } from 'lucide-react'
import { TurnstileWidget } from '@/components/turnstile-widget'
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
  const [magicLinkSent, setMagicLinkSent] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  // Turnstile tokens are single-use. Remounting the widget with a new key after
  // a failed signup gives the user a fresh challenge instead of a dead token.
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null)
  const [turnstileResetKey, setTurnstileResetKey] = useState(0)
  const turnstileConfigured = Boolean(process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY)
  const { signIn, signUp, signInWithPassword } = useAuth()

  if (!isOpen) return null

  const handleMagicLink = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const { error } = await signIn(email)

    if (error) {
      setError(error.message || 'Failed to send magic link')
      logger.error('Magic link error', error)
    } else {
      setMagicLinkSent(true)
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
      setError(result.error.message || `Failed to ${mode === 'signup' ? 'sign up' : 'sign in'}`)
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
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[9999] p-4 overflow-y-auto">
      <div className="flex items-center justify-center min-h-full w-full py-8">
        <Card className="w-full max-w-md relative mx-auto">
          <Button
            variant="ghost"
            size="icon"
            className="absolute top-4 right-4 z-10"
            onClick={onClose}
          >
            <X className="h-4 w-4" />
          </Button>

          <CardHeader>
            <CardTitle className="font-serif text-2xl text-accent">
              {magicLinkSent ? (
                'Check Your Email'
              ) : mode === 'signup' ? (
                'Join Veritas'
              ) : (
                'Welcome Back'
              )}
            </CardTitle>
          </CardHeader>

          <CardContent className="space-y-4">
            {!magicLinkSent && (
              <p className="text-sm text-muted-foreground">
                Use a password. Magic-link email is capped by Supabase for the whole app, so a password is what keeps sign-in available.
              </p>
            )}
            {magicLinkSent ? (
              <div className="text-center space-y-4 py-4">
                <div className="w-16 h-16 bg-accent/10 rounded-full flex items-center justify-center mx-auto">
                  <Mail className="h-8 w-8 text-accent" />
                </div>
                <div>
                  <p className="font-semibold text-foreground mb-2">
                    We sent you a magic link!
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Check your email at <strong>{email}</strong> and click the link to sign in.
                  </p>
                </div>
                <Button
                  variant="outline"
                  onClick={() => {
                    setMagicLinkSent(false)
                    setEmail('')
                  }}
                >
                  Use Different Email
                </Button>
              </div>
            ) : (
              <>
                {/* Magic Link - Primary Method */}
                {!usePassword ? (
                  <>
                    <form onSubmit={handleMagicLink} className="space-y-3">
                      <div>
                        <Input
                          type="email"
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
                        {mode === 'signup' ? 'Sign Up with Magic Link' : 'Sign In with Magic Link'}
                      </Button>
                    </form>

                    {/* Toggle to Password */}
                    <div className="text-center">
                      <button
                        type="button"
                        onClick={() => setUsePassword(true)}
                        className="text-sm text-muted-foreground hover:text-accent transition-colors"
                      >
                        Use password instead
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    {/* Email/Password Form */}
                    <form onSubmit={handleEmailPassword} className="space-y-3">
                      <div>
                        <Input
                          type="email"
                          placeholder="your.email@example.com"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          required
                          disabled={loading}
                        />
                      </div>

                      <div>
                        <Input
                          type="password"
                          placeholder={mode === 'signup' ? 'Create a password' : 'Enter your password'}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          required
                          disabled={loading}
                          minLength={6}
                        />
                      </div>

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
                        {mode === 'signup' ? 'Create Account' : 'Sign In'}
                      </Button>
                    </form>

                    {/* Toggle to Magic Link */}
                    <div className="text-center">
                      <button
                        type="button"
                        onClick={() => setUsePassword(false)}
                        className="text-sm text-muted-foreground hover:text-accent transition-colors"
                      >
                        Use magic link instead
                      </button>
                    </div>
                  </>
                )}

                {/* Toggle Mode */}
                <div className="text-center text-sm text-muted-foreground pt-4 border-t border-border">
                  {mode === 'signin' ? (
                    <>
                      Don't have an account?{' '}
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
                        Sign up
                      </button>
                    </>
                  ) : (
                    <>
                      Already have an account?{' '}
                      <button
                        type="button"
                        onClick={() => {
                          setMode('signin')
                          setPassword('')
                          setTurnstileToken(null)
                        }}
                        className="text-accent hover:underline"
                      >
                        Sign in
                      </button>
                    </>
                  )}
                </div>
              </>
            )}

            {error && (
              <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-lg text-sm text-destructive">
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

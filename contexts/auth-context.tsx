'use client'

import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { User } from '@supabase/supabase-js'
import { logger } from '@/lib/logger'
import { authCallbackUrl } from '@/lib/auth/redirect'
import { signOutWithTimeout } from '@/lib/auth/sign-out'

interface AuthContextType {
  user: User | null
  loading: boolean
  signIn: (email: string) => Promise<{ error?: any }>
  signInWithPassword: (email: string, password: string) => Promise<{ error?: any }>
  signOut: () => Promise<void>
  signUp: (email: string, password: string, turnstileToken?: string) => Promise<{ error?: any }>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

/**
 * How long to wait for a remote sign-out revoke before signing out locally
 * anyway. Long enough for a slow network, short enough that a wedged call does
 * not leave the user apparently signed in.
 */
const SIGN_OUT_TIMEOUT_MS = 5_000

/**
 * Delete the Supabase session cookies without going through the auth client.
 *
 * `@supabase/ssr`'s browser client persists the session in cookies named
 * `sb-<project-ref>-auth-token`, split into `-0`, `-1`, ... chunks once the
 * JWT exceeds the per-cookie size limit. Matching on the prefix covers every
 * chunk and every project ref, so no URL parsing is needed.
 */
function clearSupabaseAuthCookies(): void {
  if (typeof document === 'undefined') return

  for (const cookie of document.cookie.split(';')) {
    const name = cookie.split('=')[0].trim()
    if (!name.startsWith('sb-') || !name.includes('-auth-token')) continue

    // Expire on every plausible path so a stray scoped copy cannot resurrect
    // the session on reload.
    for (const path of ['/', window.location.pathname]) {
      document.cookie = `${name}=; Max-Age=0; path=${path}`
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=${path}`
    }
  }
}

function readableAuthError(error: { message?: string } | null | undefined, fallback: string) {
  const message = error?.message || fallback
  if (/rate limit/i.test(message)) {
    return 'Supabase is limiting auth emails for the whole app. Sign in with a password. That does not send an email.'
  }
  return message
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  // Lazy state initialiser: creates the client once for the lifetime of the
  // provider instead of on every render (and keeps `.current` out of render).
  const [supabase] = useState(() => createClient())
  // Without Supabase configured there is nothing to wait for, so start settled.
  const [loading, setLoading] = useState(() => supabase !== null)

  // Memoised so the subscription effect below can list it as a dependency
  // without resubscribing on every render.
  const ensureUserProfile = useCallback(async (user: User) => {
    if (!supabase) return

    try {
      // Check if profile exists (user_id is the primary key)
      const { data: existingProfile, error: checkError } = await supabase
        .from('user_profiles')
        .select('user_id')
        .eq('user_id', user.id)
        .single()

      // If error is "PGRST116" (not found), that means profile doesn't exist
      // Other errors might be real issues
      if (checkError && checkError.code !== 'PGRST116') {
        logger.warn('Error checking user profile', checkError)
        return
      }

      // Create profile if it doesn't exist
      if (!existingProfile) {
        const { error } = await supabase.from('user_profiles').insert({
          user_id: user.id,
          // Only include fields that exist in the schema
          // The table has defaults for other fields
        })

        if (error) {
          // Check if it's a duplicate key error (race condition)
          if (error.code === '23505') {
            // Profile was created by another request - that's fine
            logger.info('User profile already exists (race condition)', { userId: user.id })
          } else {
            logger.error('Failed to create user profile', error)
          }
        } else {
          logger.info('User profile created', { userId: user.id })
        }
      }
    } catch (error: any) {
      // Profile table might not exist yet or other error - log but don't crash
      if (error?.code !== 'PGRST116' && error?.code !== '42P01') {
        logger.error('Error ensuring user profile', error)
      }
    }
  }, [supabase])

  useEffect(() => {
    if (!supabase) {
      return
    }

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      setUser(session?.user ?? null)
      setLoading(false)

      if ((event === 'INITIAL_SESSION' || event === 'SIGNED_IN') && session?.user) {
        logger.info('Auth state changed', { event, userId: session.user.id })
        // This callback runs SYNCHRONOUSLY while the Supabase client holds its
        // auth-token lock, and it must not await anything that re-enters that
        // lock. `ensureUserProfile` issues a `user_profiles` query, which does
        // exactly that: awaiting it here deadlocked the lock and every later
        // auth call — including `signOut()` — hung forever with no error, so
        // the session cookie survived and the user stayed signed in.
        // Defer to a macrotask, which runs after the lock is released.
        const user = session.user
        setTimeout(() => {
          void ensureUserProfile(user)
        }, 0)
      }
    })

    return () => subscription.unsubscribe()
  }, [supabase, ensureUserProfile])

  const signIn = async (email: string) => {
    if (!supabase) {
      return { error: new Error('Supabase not configured') }
    }

    try {
      // The link must return the reader to the host they are on, not to the
      // project's dashboard Site URL — which ships as `http://127.0.0.1:3000`,
      // so a defaulted link strands every reader on a dead host. The current
      // path is carried as `next` so a link requested from `/word-study`
      // comes back to `/word-study`; the callback sanitises it server-side.
      // `undefined` means "send no override", which is the right answer when
      // the origin is not a usable http(s) address (a sandboxed frame reports
      // the literal `"null"`).
      const emailRedirectTo = authCallbackUrl(
        window.location.origin,
        `${window.location.pathname}${window.location.search}`,
      )

      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: {
          ...(emailRedirectTo ? { emailRedirectTo } : {}),
          // Sign-in only. Allowing this call to create a user would let anyone
          // mint an account without passing the CAPTCHA on /api/auth/signup,
          // which is the whole point of the bot check.
          shouldCreateUser: false,
        },
      })

      if (error) {
        logger.error('Sign in error', error)
        return { error: new Error(readableAuthError(error, 'Failed to send magic link')) }
      }

      logger.info('Magic link sent', { email })
      return {}
    } catch (error) {
      logger.error('Sign in exception', error)
      return { error }
    }
  }

  const signInWithPassword = async (email: string, password: string) => {
    if (!supabase) {
      return { error: new Error('Supabase not configured') }
    }

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      // There is deliberately no "re-open the account" branch here. It used to
      // POST to /api/auth/signup to confirm an unconfirmed account and set its
      // password, which handed that account to whoever supplied the password.
      // Signing in must never modify an account.
      if (error) {
        if (/not confirmed/i.test(error.message || '')) {
          return {
            error: new Error(
              'This account still needs to be confirmed. Use the sign-in link that was emailed to you.',
            ),
          }
        }
        logger.error('Sign in with password error', error)
        return { error: new Error(readableAuthError(error, 'Could not sign in')) }
      }

      logger.info('User signed in with password', { email })
      return {}
    } catch (error) {
      logger.error('Sign in with password exception', error)
      return { error }
    }
  }

  const signUp = async (email: string, password: string, turnstileToken?: string) => {
    if (!supabase) {
      return { error: new Error('Supabase not configured') }
    }

    try {
      const response = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          password,
          ...(turnstileToken ? { turnstileToken } : {}),
        }),
      })
      const data = await response.json().catch(() => ({}))
      if (!response.ok) {
        const error = new Error(data.error || 'Could not create the account')
        logger.error('Sign up error', error)
        return { error }
      }

      return signInWithPassword(email, password)
    } catch (error) {
      logger.error('Sign up exception', error)
      return { error }
    }
  }

  /**
   * Sign out, and never leave the UI in a signed-in state.
   *
   * `supabase.auth.signOut()` acquires the same auth-token lock the state
   * listener runs under. It used to be that a deadlock there (see the
   * `onAuthStateChange` comment) meant this promise never settled: no error
   * branch, no `setUser(null)`, cookie intact after reload. The deadlock is
   * fixed at its source, but this function must not depend on that staying
   * true — a hung revoke should still sign the user out locally.
   */
  const signOut = async () => {
    if (!supabase) return

    const outcome = await signOutWithTimeout(supabase, SIGN_OUT_TIMEOUT_MS)

    // Local state is cleared on every outcome: a failed or hung revoke must
    // never leave the UI claiming the user is still signed in.
    setUser(null)

    if (outcome.ok) {
      logger.info('User signed out')
      return
    }

    if (outcome.reason === 'timeout') {
      logger.warn('Sign out timed out; clearing the session locally')
    } else {
      logger.error('Sign out error', outcome.error)
    }

    // The remote revoke failed or hung, so the client did not drop its own
    // storage. Evict it directly.
    //
    // `supabase.auth.signOut({ scope: 'local' })` is NOT a usable fallback
    // here: it routes through the same `_acquireLock(-1, ...)` with no
    // timeout, so if the lock is wedged it hangs exactly like the call above.
    // Purging the auth cookies is the only eviction that does not touch it.
    clearSupabaseAuthCookies()
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        signIn,
        signInWithPassword,
        signOut,
        signUp,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}


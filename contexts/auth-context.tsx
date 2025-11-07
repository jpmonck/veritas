'use client'

import { createContext, useContext, useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { User } from '@supabase/supabase-js'
import { logger } from '@/lib/logger'

interface AuthContextType {
  user: User | null
  loading: boolean
  signIn: (email: string) => Promise<{ error?: any }>
  signInWithPassword: (email: string, password: string) => Promise<{ error?: any }>
  signOut: () => Promise<void>
  signUp: (email: string, password: string) => Promise<{ error?: any }>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    // Skip if Supabase not configured
    if (!supabase) {
      setLoading(false)
      return
    }

    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null)
      setLoading(false)
      
      if (session?.user) {
        logger.info('User session restored', { userId: session.user.id })
        ensureUserProfile(session.user)
      }
    })

    // Listen for auth changes
    if (!supabase) return

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      setUser(session?.user ?? null)
      setLoading(false)

      if (session?.user) {
        logger.info('Auth state changed', { event, userId: session.user.id })
        await ensureUserProfile(session.user)
      } else {
        logger.info('User signed out')
      }
    })

    return () => subscription.unsubscribe()
  }, [])

  const ensureUserProfile = async (user: User) => {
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
  }

  const signIn = async (email: string) => {
    if (!supabase) {
      return { error: new Error('Supabase not configured') }
    }

    try {
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      })

      if (error) {
        logger.error('Sign in error', error)
        return { error }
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

      if (error) {
        logger.error('Sign in with password error', error)
        return { error }
      }

      logger.info('User signed in with password', { email })
      return {}
    } catch (error) {
      logger.error('Sign in with password exception', error)
      return { error }
    }
  }

  const signUp = async (email: string, password: string) => {
    if (!supabase) {
      return { error: new Error('Supabase not configured') }
    }

    try {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      })

      if (error) {
        logger.error('Sign up error', error)
        return { error }
      }

      logger.info('User signed up', { email })
      return {}
    } catch (error) {
      logger.error('Sign up exception', error)
      return { error }
    }
  }

  const signOut = async () => {
    if (!supabase) return

    const { error } = await supabase.auth.signOut()
    if (error) {
      logger.error('Sign out error', error)
    } else {
      setUser(null)
      logger.info('User signed out')
    }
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


import { createBrowserClient } from '@supabase/ssr'
import type { SupabaseClient } from '@supabase/supabase-js'

/**
 * The browser client, or `null` when the app runs without Supabase configured.
 *
 * The return annotation matters: without it the `null as any` mock widened the
 * inferred type to `any`, so every caller lost auth typings (the
 * `onAuthStateChange` callback arguments became implicit `any`).
 */
export function createClient(): SupabaseClient<any> {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  // Return null client if env vars not set (for development without Supabase)
  if (!supabaseUrl || !supabaseKey) {
    console.warn('Supabase environment variables not set. Auth features will be disabled.')
    // Return a mock client that won't crash
    return null as any
  }

  return createBrowserClient(supabaseUrl, supabaseKey)
}


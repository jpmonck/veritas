import { createBrowserClient } from '@supabase/ssr'

export function createClient() {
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


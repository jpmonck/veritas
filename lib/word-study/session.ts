import type { SupabaseClient, User } from '@supabase/supabase-js'

export type WordStudySession =
  | { ok: true; supabase: SupabaseClient; user: User }
  | { ok: false; status: number; error: string }

/**
 * The cookie-scoped session, the same shape the other authenticated routes use
 * (`app/api/personal-lexicon/route.ts`, `app/api/chat/route.ts`).
 *
 * This is a friendly failure, not the privacy boundary. Row-level security is
 * the boundary: even if this check were removed, the anon key plus these
 * policies would return no row belonging to another user.
 */
export async function resolveWordStudySession(
  supabase: SupabaseClient | null,
): Promise<WordStudySession> {
  if (!supabase) {
    return { ok: false, status: 500, error: 'Supabase is not configured.' }
  }

  const { data, error } = await supabase.auth.getUser()
  if (error || !data.user) {
    return { ok: false, status: 401, error: 'Sign in to use your word study.' }
  }

  return { ok: true, supabase, user: data.user }
}

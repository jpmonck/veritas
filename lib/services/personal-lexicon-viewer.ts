import type { PersonalLexiconViewer } from '@/lib/services/personal-lexicon'
import { createServerSupabaseClient } from '@/lib/supabase/server'

/**
 * The signed-in reader, or null.
 *
 * Shared by every route that wants to offer the personal lexicon overlay. A
 * caller without a session, without Supabase configured, or with an unreadable
 * cookie gets `null` and therefore the core lexicon only — never an error. The
 * personal layer is an enhancement; an anonymous reader must be able to open
 * any entry or chapter.
 *
 * The client is the cookie-scoped anon client, so row-level security is the
 * boundary; the resolver additionally filters every personal query by this id.
 */
export async function resolvePersonalLexiconViewer(): Promise<PersonalLexiconViewer | null> {
  try {
    const supabase = await createServerSupabaseClient()
    if (!supabase) return null
    const { data, error } = await supabase.auth.getUser()
    if (error || !data.user) return null
    return { client: supabase, userId: data.user.id }
  } catch {
    // A broken cookie must not fail a public read.
    return null
  }
}

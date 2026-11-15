/**
 * The signed-in check for the plain translate box.
 *
 * WHY THE BOX IS SIGNED-IN ONLY
 *
 * `POST /api/translate/text` is arbitrary free text in, model output out, billed
 * to the DeepSeek key. While it was anonymous the only fences were a 1,200
 * character cap and per-IP quotas, so the cost of one abusive script was shared
 * by every reader. The owner's decision is that free-text machine translation is
 * a feature for signed-in readers: a session turns an anonymous proxy into an
 * accountable account, which is better, and the per-user quota below still
 * bounds what one account can spend.
 *
 * What this does NOT gate: the reference-based view on `/translate`. It serves
 * public-domain published editions and costs no model tokens, so it stays
 * anonymous and free. The gate belongs where the marginal cost is.
 *
 * This mirrors `resolveWordStudySession`: the cookie-scoped client, a 401 for a
 * missing session, and a 500 only when Supabase itself is not configured. It is
 * a gate, not a privacy boundary — the box stores nothing about the caller.
 */
import type { SupabaseClient } from '@supabase/supabase-js'

export type TranslateBoxSession =
  | { ok: true; userId: string }
  | { ok: false; status: 401 | 500; error: string }

/**
 * The 401 body and the message a direct caller sees. It names the free surface
 * so a caller who reached this route with `curl` knows the feature is not gone,
 * only gated, and knows what still works without an account.
 */
export const BOX_SIGN_IN_REQUIRED =
  'Sign in to translate text. Free-text machine translation is available to signed-in readers only; the reference-based translate view stays free and needs no account.'

export async function resolveTranslateBoxSession(
  supabase: SupabaseClient | null,
): Promise<TranslateBoxSession> {
  if (!supabase) {
    return { ok: false, status: 500, error: 'Supabase is not configured.' }
  }

  const { data, error } = await supabase.auth.getUser()
  if (error || !data.user) {
    return { ok: false, status: 401, error: BOX_SIGN_IN_REQUIRED }
  }

  return { ok: true, userId: data.user.id }
}

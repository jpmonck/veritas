/**
 * Sign-out that cannot hang.
 *
 * `supabase.auth.signOut()` acquires the auth-token lock with `-1` (wait
 * forever). If that lock is ever wedged the call never settles: no error, no
 * cleanup, and the session cookie survives reloads with the user apparently
 * signed in. This wrapper bounds that wait so the caller always gets an answer.
 *
 * It only reports what happened. Clearing local state is the caller's job,
 * because the correct fallback (purging the session cookies directly) touches
 * `document` and must not live in a shared module.
 */
export interface SignOutClient {
  auth: {
    signOut: () => Promise<{ error: unknown }>
  }
}

export type SignOutOutcome =
  | { ok: true }
  | { ok: false; reason: 'error'; error: unknown }
  | { ok: false; reason: 'timeout' }

const TIMED_OUT = Symbol('sign-out-timeout')

export async function signOutWithTimeout(
  client: SignOutClient,
  timeoutMs: number,
): Promise<SignOutOutcome> {
  let timer: ReturnType<typeof setTimeout> | undefined

  try {
    const result = await Promise.race([
      client.auth.signOut(),
      new Promise<typeof TIMED_OUT>((resolve) => {
        timer = setTimeout(() => resolve(TIMED_OUT), timeoutMs)
      }),
    ])

    if (result === TIMED_OUT) return { ok: false, reason: 'timeout' }
    if (result.error) return { ok: false, reason: 'error', error: result.error }
    return { ok: true }
  } catch (error) {
    return { ok: false, reason: 'error', error }
  } finally {
    // Without this the process keeps a live timer for a call that already
    // finished, which holds the event loop open and delays shutdown.
    clearTimeout(timer)
  }
}

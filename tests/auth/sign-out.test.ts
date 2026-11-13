import { describe, expect, it, vi } from 'vitest'
import { signOutWithTimeout, type SignOutClient } from '@/lib/auth/sign-out'

function clientFor(signOut: () => Promise<{ error: unknown }>): SignOutClient {
  return { auth: { signOut } }
}

describe('signOutWithTimeout', () => {
  it('reports success when the revoke settles cleanly', async () => {
    const outcome = await signOutWithTimeout(clientFor(async () => ({ error: null })), 1_000)

    expect(outcome).toEqual({ ok: true })
  })

  it('reports the provider error without throwing', async () => {
    const error = { message: 'network down' }
    const outcome = await signOutWithTimeout(clientFor(async () => ({ error })), 1_000)

    expect(outcome).toEqual({ ok: false, reason: 'error', error })
  })

  it('reports a rejection as an error rather than propagating it', async () => {
    const boom = new Error('boom')
    const outcome = await signOutWithTimeout(
      clientFor(async () => {
        throw boom
      }),
      1_000,
    )

    expect(outcome).toEqual({ ok: false, reason: 'error', error: boom })
  })

  it('gives up on a call that never settles — the deadlock case', async () => {
    // This is the exact shape of the bug: `signOut()` returns a promise that
    // is never resolved or rejected because the auth lock is held forever.
    const outcome = await signOutWithTimeout(clientFor(() => new Promise(() => {})), 20)

    expect(outcome).toEqual({ ok: false, reason: 'timeout' })
  })

  it('does not leave a pending timer behind on the success path', async () => {
    vi.useFakeTimers()
    try {
      const pending = signOutWithTimeout(clientFor(async () => ({ error: null })), 60_000)
      await pending

      // If the timer were still scheduled, `vi.getTimerCount()` would be 1 and
      // the timeout would later fire against a settled call.
      expect(vi.getTimerCount()).toBe(0)
    } finally {
      vi.useRealTimers()
    }
  })

  it('still settles when the timeout wins the race against a slow success', async () => {
    const outcome = await signOutWithTimeout(
      clientFor(
        () =>
          new Promise((resolve) => {
            setTimeout(() => resolve({ error: null }), 200)
          }),
      ),
      10,
    )

    expect(outcome).toEqual({ ok: false, reason: 'timeout' })
  })
})

import { describe, expect, it, vi } from 'vitest'
import { mapWithConcurrency } from '@/lib/utils/concurrency'

describe('mapWithConcurrency', () => {
  it('preserves input order even when work finishes out of order', async () => {
    const items = [30, 5, 20, 1, 10]

    const result = await mapWithConcurrency(items, 2, async (ms) => {
      await new Promise((resolve) => setTimeout(resolve, ms))
      return ms * 2
    })

    expect(result).toEqual([60, 10, 40, 2, 20])
  })

  it('never exceeds the requested concurrency', async () => {
    let inFlight = 0
    let peak = 0

    await mapWithConcurrency(Array.from({ length: 21 }, (_, i) => i), 6, async () => {
      inFlight++
      peak = Math.max(peak, inFlight)
      await new Promise((resolve) => setTimeout(resolve, 5))
      inFlight--
    })

    expect(peak).toBe(6)
  })

  it('starts every item exactly once', async () => {
    const fn = vi.fn(async (n: number) => n)

    const result = await mapWithConcurrency([1, 2, 3, 4, 5, 6, 7], 3, fn)

    expect(fn).toHaveBeenCalledTimes(7)
    expect(result).toEqual([1, 2, 3, 4, 5, 6, 7])
    expect(fn.mock.calls.map(([n]) => n).sort((a, b) => a - b)).toEqual([1, 2, 3, 4, 5, 6, 7])
  })

  it('returns an empty array without calling fn for no items', async () => {
    const fn = vi.fn()

    await expect(mapWithConcurrency([], 4, fn)).resolves.toEqual([])
    expect(fn).not.toHaveBeenCalled()
  })

  it('clamps a non-positive limit to one worker instead of hanging', async () => {
    let inFlight = 0
    let peak = 0

    await mapWithConcurrency([1, 2, 3], 0, async () => {
      inFlight++
      peak = Math.max(peak, inFlight)
      inFlight--
    })

    expect(peak).toBe(1)
  })

  it('still finishes when a limit larger than the input is given', async () => {
    const result = await mapWithConcurrency([1, 2], 50, async (n) => n + 1)

    expect(result).toEqual([2, 3])
  })

  it('stops scheduling new items after the first failure', async () => {
    const started: number[] = []

    await expect(
      mapWithConcurrency([1, 2, 3, 4], 2, async (n) => {
        started.push(n)
        if (n === 2) throw new Error('boom')
        await new Promise((resolve) => setTimeout(resolve, 5))
        return n
      }),
    ).rejects.toThrow('boom')

    // Two workers start 1 and 2. 2 fails, so 3 and 4 must never be issued.
    expect(started.sort()).toEqual([1, 2])
  })

  it('lets in-flight work settle before rejecting', async () => {
    let completed = 0

    await expect(
      mapWithConcurrency([1, 2, 3, 4], 2, async (n) => {
        if (n === 2) throw new Error('boom')
        await new Promise((resolve) => setTimeout(resolve, 5))
        completed++
        return n
      }),
    ).rejects.toThrow('boom')

    // 1 was in flight alongside the failure; it must not be orphaned.
    expect(completed).toBe(1)
  })
})

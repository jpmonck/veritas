/**
 * When the devotional cron considers a subscriber due.
 *
 * The cron fires once per UTC hour and the rule is the subscriber's own clock,
 * so these are the two places a wrong answer loses or duplicates a day's
 * devotional. Exercised without a database, an email transport or a live clock.
 */
import { describe, expect, it } from 'vitest'
import { isDue, localClock, preferredHour } from '@/app/api/cron/daily-devotional/schedule'

describe('preferredHour', () => {
  it('reads the hour from a stored time', () => {
    expect(preferredHour('08:00:00')).toBe(8)
    expect(preferredHour('23:15:00')).toBe(23)
    expect(preferredHour('00:00:00')).toBe(0)
  })

  it('treats a missing preference as the documented 08:00 default', () => {
    expect(preferredHour(null)).toBe(8)
    expect(preferredHour(undefined)).toBe(8)
    expect(preferredHour('')).toBe(8)
  })

  it('falls back rather than selecting a nonexistent hour', () => {
    expect(preferredHour('not-a-time')).toBe(8)
    expect(preferredHour('25:00:00')).toBe(8)
  })
})

describe('isDue', () => {
  it('is due at the hour the subscriber chose', () => {
    expect(isDue(8, 8)).toBe(true)
    expect(isDue(0, 0)).toBe(true)
    expect(isDue(23, 23)).toBe(true)
  })

  it('is due in the following hour as a catch-up', () => {
    // A failed run at the chosen hour must not cost the subscriber the day.
    expect(isDue(9, 8)).toBe(true)
    expect(isDue(1, 0)).toBe(true)
    expect(isDue(23, 22)).toBe(true)
  })

  it('is not due at any other hour', () => {
    expect(isDue(7, 8)).toBe(false)
    expect(isDue(10, 8)).toBe(false)
    expect(isDue(22, 8)).toBe(false)
  })

  it('does not carry a 23:00 subscriber into the next calendar day', () => {
    // The catch-up would otherwise fire at 00:00 local, which is already the
    // *next* date: the subscriber would receive that day's devotional 23 hours
    // early and then skip the 23:00 they actually asked for.
    expect(isDue(0, 23)).toBe(false)
    expect(isDue(0, 22)).toBe(false)
  })
})

describe('localClock', () => {
  it('reads the local hour and date in the subscriber timezone', () => {
    // 21:00 UTC is 08:00 the next morning in Sydney (AEDT, +11).
    expect(localClock(new Date('2026-11-14T21:00:00Z'), 'Australia/Sydney')).toEqual({
      hour: 8,
      date: '2026-11-15',
    })
  })

  it('uses the subscriber date, not the UTC date', () => {
    // 23:30 UTC is already the next day in Sydney.
    expect(localClock(new Date('2026-11-14T23:30:00Z'), 'Australia/Sydney')).toEqual({
      hour: 10,
      date: '2026-11-15',
    })
  })

  it('handles UTC and northern-hemisphere winter offsets', () => {
    expect(localClock(new Date('2026-01-05T09:00:00Z'), 'UTC')).toEqual({
      hour: 9,
      date: '2026-01-05',
    })
    expect(localClock(new Date('2026-01-05T13:00:00Z'), 'America/New_York')).toEqual({
      hour: 8,
      date: '2026-01-05',
    })
  })

  it('falls back to UTC for an unparseable timezone', () => {
    // One bad row must not throw out of the selection loop.
    expect(localClock(new Date('2026-01-05T09:15:00Z'), 'Mars/Olympus_Mons')).toEqual({
      hour: 9,
      date: '2026-01-05',
    })
  })
})

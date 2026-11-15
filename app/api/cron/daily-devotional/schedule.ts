/**
 * When a subscriber's devotional is due.
 *
 * Kept out of the route module so the selection rule can be exercised
 * directly, without a database, an email transport or a clock.
 *
 * The cron fires once per UTC hour and the rule is stated in the subscriber's
 * own timezone, so an hour of the day is compared, never a timestamp:
 * `preferred_time` is stored as a `time`, and the subscriber's timezone turns
 * "now" into an hour and a calendar date.
 */

/** The chosen hour (0-23) from a stored `time`, e.g. `'08:00:00'` -> 8. */
export function preferredHour(value: string | null | undefined): number {
  const hour = Number(String(value || '08:00').slice(0, 2))
  return Number.isInteger(hour) && hour >= 0 && hour <= 23 ? hour : 8
}

/**
 * Is a subscriber due at this local hour?
 *
 * The chosen hour matches, plus the hour after it as a catch-up: if the run at
 * the chosen hour failed (a deploy, a provider outage) the next run still
 * delivers that day's devotional. The duplicate is prevented by
 * `devotional_sent_log`, not by this function.
 *
 * The catch-up deliberately does not wrap past midnight. For a subscriber who
 * chose 23:00, `(23 + 1) % 24` is 0, and the midnight run is already the *next*
 * calendar day: the grace would deliver the new day's devotional 23 hours
 * early, at 00:00 instead of 23:00. A missed 23:00 run is therefore missed
 * rather than sent on the wrong day.
 */
export function isDue(localHour: number, chosenHour: number): boolean {
  if (localHour === chosenHour) return true
  return chosenHour !== 23 && localHour === chosenHour + 1
}

/**
 * The subscriber's local hour and calendar date at an instant.
 *
 * An unparseable timezone falls back to UTC rather than throwing, so one bad
 * row cannot stop the run for every other subscriber.
 */
export function localClock(now: Date, timeZone: string): { hour: number; date: string } {
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone,
      hour: '2-digit',
      hourCycle: 'h23',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(now)
    const read = (type: string) => parts.find((part) => part.type === type)?.value || ''
    const hour = Number(read('hour'))
    return {
      hour: Number.isFinite(hour) ? hour : now.getUTCHours(),
      date: `${read('year')}-${read('month')}-${read('day')}`,
    }
  } catch {
    return {
      hour: now.getUTCHours(),
      date: now.toISOString().slice(0, 10),
    }
  }
}

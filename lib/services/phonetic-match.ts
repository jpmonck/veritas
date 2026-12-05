import { createStringMemo } from '@/lib/services/string-memo'

/**
 * Fold a guessed spelling and a stored respelling onto one sound key.
 * Stored forms look like "kheh-SED" and "ag-AH-pay". Guesses look like
 * "hesed", "chesed", or "ah-gah-pay".
 */

const VOWEL_SPELLINGS: Array<[string, string]> = [
  ['ah', 'a'],
  ['eh', 'e'],
  ['ih', 'i'],
  ['oh', 'o'],
  ['uh', 'u'],
  ['ay', 'e'],
  ['ai', 'e'],
  ['ee', 'i'],
  ['oo', 'u'],
  ['ou', 'u'],
  ['ei', 'i'],
]

const SOUND_KEY_MEMO = createStringMemo({
  limit: 131_072,
  maxLength: 200,
  compute: computeSoundKey,
})

/**
 * The folded key is pure, and a catalogue search asks for the same stored
 * spellings on every row of every query. Measured 2026-12-05 on `9f79c2f`: a
 * warm Greek search with the catalogue already in process made no database
 * call and spent 294 ms, 94 % of it in this fold (`applyDigraphs` 77 %,
 * `soundKey` itself 18 %). The corpus's spellings are a fixed set, so the
 * result is worth holding; the memo is capped and a miss past the cap folds
 * normally (see `string-memo.ts`).
 */
export function soundKey(value: string): string {
  return SOUND_KEY_MEMO.fold(value)
}

function computeSoundKey(value: string): string {
  let text = value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[^a-z]/g, '')

  if (!text) return ''

  text = text.replace(/j/g, 'y')
  text = applyDigraphs(text, VOWEL_SPELLINGS)
  text = text.replace(/ph/g, 'f')
  text = text.replace(/kh/g, 'h')
  text = text.replace(/ch/g, 'h')
  text = text.replace(/dz/g, 'z')
  text = text.replace(/ts/g, 's')
  text = text.replace(/tz/g, 's')
  text = text.replace(/sh/g, 's')
  text = text.replace(/th/g, 't')
  text = text.replace(/ck/g, 'k')
  text = text.replace(/qu/g, 'k')
  text = text.replace(/x/g, 'ks')
  text = text.replace(/c(?=[eiy])/g, 's')
  text = text.replace(/c/g, 'k')
  text = text.replace(/q/g, 'k')
  text = text.replace(/w/g, 'v')
  text = text.replace(/y/g, 'i')
  text = applyDigraphs(text, VOWEL_SPELLINGS)
  // Only a doubled *consonant* is the same consonant (`shabbat`, `haddam`).
  // A doubled vowel is two syllables' worth of vowel letters (`haadam` =
  // ha + adam), and collapsing it merged the article with a following `d`.
  text = text.replace(/([bcdfghjklmnpqrstvwxyz])\1+/g, '$1')
  return text
}

function applyDigraphs(value: string, pairs: Array<[string, string]>): string {
  let current = value
  for (let pass = 0; pass < 3; pass += 1) {
    let next = current
    for (const [from, to] of pairs) next = next.split(from).join(to)
    if (next === current) break
    current = next
  }
  return current
}

function maxDistance(length: number): number {
  if (length <= 4) return 0
  return 1
}

function substitutionCost(left: string, right: string): number {
  if (left === right) return 0
  if ((left === 'k' || left === 'h') && (right === 'k' || right === 'h')) return 0
  return 1
}

function editDistance(a: string, b: string, limit: number): number | null {
  if (Math.abs(a.length - b.length) > limit) return null
  let previous = Array.from({ length: b.length + 1 }, (_, index) => index)
  for (let i = 1; i <= a.length; i += 1) {
    const current = [i]
    let rowBest = current[0]
    for (let j = 1; j <= b.length; j += 1) {
      const cost = substitutionCost(a[i - 1], b[j - 1])
      const value = Math.min(current[j - 1] + 1, previous[j] + 1, previous[j - 1] + cost)
      current[j] = value
      if (value < rowBest) rowBest = value
    }
    if (rowBest > limit) return null
    previous = current
  }
  return previous[b.length] <= limit ? previous[b.length] : null
}

/**
 * How many sound-key edits apart two spellings are, or `null` when they are
 * further apart than the edit budget allows.
 *
 * This is an *edit distance* and nothing else. A stored key that merely starts
 * with the query key is **not** distance 0: `sed` is not a spelling of
 * `sedaka`, it is a prefix of it. The old implementation returned `limit` —
 * zero for every key of four letters or fewer — for a prefix, so `sed`/`sedaka`,
 * `son`/`tsone` and `law`/`law-kham` all came back as exact matches. That is
 * what `soundKeyPrefix` is for, and its answer is a weaker fact than sameness.
 */
export function phoneticDistance(guess: string, stored: string): number | null {
  const query = soundKey(guess)
  const target = soundKey(stored)
  if (query.length < 3 || target.length < 2) return null

  return editDistance(query, target, maxDistance(query.length))
}

/**
 * True when `stored` sounds like `guess` plus up to three extra letters at the
 * end — the stored key is a *strictly longer* string starting with the query
 * key.
 *
 * This is a recall signal, not an identity claim: it finds `sedaka` from `sed`
 * and `law-kham` from `law`, and the caller is expected to rank it below any
 * match on what the entry actually glosses. A reader's three-letter guess is
 * not the spelling of a six-letter word.
 */
export function soundKeyPrefix(guess: string, stored: string): boolean {
  const query = soundKey(guess)
  const target = soundKey(stored)
  if (query.length < 3 || target.length < 2) return false
  const gap = target.length - query.length
  return gap > 0 && gap <= 3 && target.startsWith(query)
}

/** True when any of the stored forms is a longer key starting with the guess. */
export function bestSoundKeyPrefix(guess: string, stored: string[]): boolean {
  return stored.some((value) => soundKeyPrefix(guess, value))
}

export function bestPhoneticDistance(guess: string, stored: string[]): number | null {
  let best: number | null = null
  for (const value of stored) {
    const distance = phoneticDistance(guess, value)
    if (distance === null) continue
    if (best === null || distance < best) best = distance
    if (best === 0) break
  }
  return best
}

/**
 * `bestPhoneticDistance` for callers that already hold the sound keys.
 *
 * A ranking pass over a large fixed word list computes `soundKey()` on the same
 * stored spellings for every query, so the caller can precompute them once and
 * hand them here. The answers are identical to `bestPhoneticDistance`: the
 * guards (`query.length < 3`, `target.length < 2`) and the edit budget are the
 * ones `phoneticDistance` applies, and the keys are the values it would have
 * computed.
 */
export function bestSoundKeyDistance(queryKey: string, storedKeys: string[]): number | null {
  if (queryKey.length < 3) return null
  const limit = maxDistance(queryKey.length)
  let best: number | null = null
  for (const target of storedKeys) {
    if (target.length < 2) continue
    const distance = editDistance(queryKey, target, limit)
    if (distance === null) continue
    if (best === null || distance < best) best = distance
    if (best === 0) break
  }
  return best
}

/** Test/diagnostic view of what the memo holds, without exposing the entries. */
export function soundKeyMemoSize(): number {
  return SOUND_KEY_MEMO.size()
}

/** Drop every memoised key. Exported for tests and operational resets. */
export function clearSoundKeyMemo(): void {
  SOUND_KEY_MEMO.clear()
}

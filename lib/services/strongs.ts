const STRONGS_ID = /^([A-Z])(\d+)$/

/**
 * Canonical Strong's key as stored in the lexicon tables.
 *
 * Accepts `g863`, `G0863`, ` H0863 ` and returns `G863`. Greek, Hebrew and
 * Aramaic rows store the number without leading zeros; Latin lemma ids keep a
 * four-digit pad (`L0001`, `L10345`).
 */
export function normalizeStrongsId(raw: string): string {
  const compact = String(raw ?? '')
    .trim()
    .toUpperCase()
    .replace(/\s+/g, '')
  const match = compact.match(STRONGS_ID)
  if (!match) return compact
  const [, letter, digits] = match
  if (letter === 'L') return `${letter}${String(Number(digits)).padStart(4, '0')}`
  return `${letter}${Number(digits)}`
}

/**
 * The key actually stored for a language. Aramaic words are filed under the
 * Hebrew numbering (`H4430`), so an `A4430` request is read as `H4430`.
 */
export function strongsLookupKey(language: string, normalized: string): string {
  if (language === 'aramaic' && /^A\d+$/.test(normalized)) return `H${normalized.slice(1)}`
  return normalized
}

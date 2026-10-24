/**
 * Strong's number normalisation.
 *
 * The occurrence tables and the lexicon disagree in presentation: `G3056` is
 * the canonical form, but a model writes `G 3056`, `g3056`, `G03056` or
 * `H1254A` (a disambiguated homograph). The suffix letter is part of the
 * lexicon's identity, not of the word family, so comparison uses the base
 * number and reports the full string as evidence.
 */
export function normaliseStrongs(value: string): string {
  const text = value.trim().toUpperCase().replace(/[\s.]/g, '')
  const match = text.match(/^([GHA])0*(\d+)([A-Z]?)$/)
  if (!match) return ''
  return `${match[1]}${Number(match[2])}${match[3]}`
}

/** The language family a Strong's number belongs to, when it is prefixed. */
export function strongsLanguage(value: string): 'greek' | 'hebrew' | 'aramaic' | null {
  const normalised = normaliseStrongs(value)
  if (normalised.startsWith('G')) return 'greek'
  if (normalised.startsWith('H')) return 'hebrew'
  if (normalised.startsWith('A')) return 'aramaic'
  return null
}

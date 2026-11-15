/**
 * Reader-facing provenance copy for a translation the provider chain did not
 * actually serve.
 *
 * `lib/services/bible-data-service.ts` marks the common stand-in by appending
 * an asterisk to the requested label (`NASB*`, `KJV*`, `CSB*`); each of those
 * resolves to World English Bible text. The asterisk is deliberately kept in
 * the payload as the machine-readable marker, but it cannot be the only thing
 * a reader sees, so every surface that renders verse text converts a served /
 * requested mismatch into one sentence in the reader's own words.
 *
 * The wording follows `bible-reader.tsx`'s existing `chapterNotice`: name the
 * requested edition, name the served edition, and say the text is genuine
 * Scripture of a different edition rather than invented or corrupt.
 */

import { textBaseNotice, type TextBase } from '@/lib/bible/text-base'

/** How the public-domain stand-in is named to readers. */
export const WEB_EDITION_NAME = 'the WEB (World English Bible)'

/**
 * Original-language provenance.
 *
 * The reader's "Original language" panel and the research API both describe a
 * verse whose Greek is the Textus Receptus rather than the critical text. The
 * wording lives in `lib/bible/text-base.ts` so the serving layer and the reader
 * cannot drift apart; this is the reader-facing entry point for it.
 */
export { TEXTUS_RECEPTUS_BADGE } from '@/lib/bible/text-base'

export function originalLanguageNotice(textBase: TextBase | null): string | null {
  return textBaseNotice(textBase)
}

/** Raw served codes, e.g. `['ESV', 'WEB']` for a per-verse mixed chapter. */
export function parseServedCodes(servedVersion: unknown): string[] {
  if (typeof servedVersion !== 'string') return []
  return servedVersion
    .split('+')
    .map((part) => part.trim().toUpperCase())
    .filter(Boolean)
}

/** `X*` is the provider chain's marker for "requested X, served WEB". */
function isWebStandIn(code: string): boolean {
  return code.endsWith('*')
}

/**
 * Human-readable name for the edition actually returned by the API.
 *
 * Exported so incomplete-chapter copy can name the served edition instead of
 * echoing a bare `CSB*` label.
 */
export function servedEditionName(servedVersion: unknown): string {
  const codes = Array.from(new Set(parseServedCodes(servedVersion)))
  if (codes.length === 0) return ''
  if (codes.length === 1) {
    return isWebStandIn(codes[0]) ? WEB_EDITION_NAME : codes[0]
  }
  // A chapter can mix editions when some verses fall back and others do not.
  // Codes are enough here; spelling out every edition makes the sentence
  // unreadable, and the important fact is that the chapter is not one edition.
  return `a mixture of editions (${codes.join(', ')})`
}

/**
 * The notice to show when the served edition is not the requested one, or
 * `null` when the reader is looking at the translation they asked for.
 *
 * Returning `null` is meaningful: callers must clear any previous notice, so a
 * disclosure from an earlier chapter or translation can never persist.
 */
export function servedEditionNotice(
  servedVersion: unknown,
  requestedVersion: unknown,
  scope: 'chapter' | 'verse' = 'chapter',
): string | null {
  const served = servedEditionName(servedVersion)
  if (!served) return null
  if (typeof requestedVersion !== 'string') return null

  const requested = requestedVersion.trim().toUpperCase()
  if (!requested) return null

  // Compare the raw served codes, not the prose name, so a genuine `ESV`
  // response stays silent while `ESV*` (a WEB stand-in) does not.
  const codes = parseServedCodes(servedVersion)
  if (codes.length === 1 && codes[0] === requested) return null

  if (scope === 'verse') {
    return (
      `The ${requested} provider did not serve this verse. ` +
      `The verse shown is from ${served}; it is genuine Scripture, but not ${requested}.`
    )
  }

  return (
    `The ${requested} provider did not serve this chapter. ` +
    `The verses shown are from ${served}; they are genuine Scripture, but not ${requested}.`
  )
}

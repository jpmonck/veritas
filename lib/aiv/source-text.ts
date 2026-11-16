/**
 * Which source text a cached AIV translation was built from.
 *
 * Why this module exists
 * ----------------------
 * `cached_translations` records the prompt (`metadata.promptVersion`) and the
 * verifier's report, but not the *source*. On 2026-11-15 the Greek
 * `original_text` was repaired (6,522 rows re-derived from
 * `greek_occurrences`): the stored translation beside it was produced from the
 * old, corrupted text, and nothing in the row said so. That is the same bug
 * class as `promptVersion` (4afde79) and `reportIsCurrent` (f143ba0): a
 * provenance dimension that only the write path knew about, recoverable later
 * only by guessing.
 *
 * The stamp is a sha256 of the exact `original_text` string the prompt printed
 * and the model was given. It is written on generation only — never backfilled:
 * 29,372 English rows predate it and must keep reading normally as `legacy`.
 * A stamp that no longer matches the stored text is `superseded`: the row is
 * attributable (we know what it was translated from) but the text on display is
 * not that source, so its stored translation cannot be re-validated against the
 * current text without knowing that.
 *
 * The hash is over the bytes, not a normalised form: whitespace, critical-sign
 * markers and accent encoding are part of the source the model saw. A hash that
 * ignored them would call two different prompts the same.
 */
import { createHash } from 'node:crypto'

/** `metadata.sourceTextHash` is this algorithm's lowercase hex digest. */
export const SOURCE_TEXT_HASH_ALGORITHM = 'sha256'

const SOURCE_TEXT_HASH_PATTERN = /^[0-9a-f]{64}$/

/**
 * The stable hash of a source-text string. The single named helper the writer
 * stamps with and the reader compares against, so the two can never disagree
 * about how the value is produced.
 */
export function sourceTextHash(text: string): string {
  return createHash(SOURCE_TEXT_HASH_ALGORITHM).update(text, 'utf8').digest('hex')
}

/** The stamp written into `metadata` on every fresh generation. */
export function aivSourceTextStamp(originalText: string): { sourceTextHash: string } {
  return { sourceTextHash: sourceTextHash(originalText) }
}

/**
 * The stored provenance of a row's source text.
 *
 * `legacy` is a first-class state, not an error: a row written before this
 * stamp existed is not attributable, and saying so is the honest description.
 * A malformed value reads as `legacy` too — guessing that a truncated or
 * foreign stamp describes this text would be worse than admitting we do not
 * know.
 *
 * `superseded` means the row *does* name its source, and the text now stored
 * beside the translation is not that source: exactly what the 2026-11-15 repair
 * did to the rows it rewrote. The translation is still the one generated from
 * `hash`; `current` is the hash of the text being served now.
 */
export type AivSourceTextProvenance =
  | { status: 'current'; hash: string }
  | { status: 'superseded'; hash: string; current: string }
  | { status: 'legacy'; hash: null; current: null }

export function aivSourceTextProvenance(
  metadata: unknown,
  storedOriginalText: string | null | undefined,
): AivSourceTextProvenance {
  const record =
    metadata && typeof metadata === 'object' && !Array.isArray(metadata)
      ? (metadata as Record<string, unknown>)
      : null
  const stamp = record?.sourceTextHash
  if (typeof stamp !== 'string' || !SOURCE_TEXT_HASH_PATTERN.test(stamp)) {
    return { status: 'legacy', hash: null, current: null }
  }
  const current = sourceTextHash(storedOriginalText ?? '')
  return stamp === current
    ? { status: 'current', hash: stamp }
    : { status: 'superseded', hash: stamp, current }
}

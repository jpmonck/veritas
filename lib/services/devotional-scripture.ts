/**
 * Served-edition provenance for generated devotional content.
 *
 * The devotional generators fetch Scripture through `BibleDataService` and then
 * hand the text to a language model. `BibleDataService` says which edition it
 * actually served in `verse.version` — `ESV`, `NASB`, or the `NASB*` marker for
 * "you asked for NASB, the provider served the WEB stand-in" — so the generator
 * must record that value instead of assuming the request was honoured.
 *
 * This module is the single place that turns a fetch into (a) the text the
 * model receives, (b) the edition name it is allowed to print, and (c) the
 * disclosure a reader needs when the edition is not the one they chose.
 * `components/edition-notice.ts` holds the marker decoding; it is a plain
 * TypeScript module (no `'use client'`), so it is imported directly rather than
 * copied.
 */

import { WEB_EDITION_NAME, servedEditionName, servedEditionNotice } from '@/components/edition-notice'
import { isUsableVerse } from '@/lib/bible/verse-text'
import type { VerseText } from '@/lib/services/bible-data-service'
import { extractVerseFromQuery, formatVerseForApi } from '@/lib/utils/verse-parser'

/** The small slice of `BibleDataService` this module needs (kept fakeable). */
export interface DevotionalVerseSource {
  getVerse(reference: string, version?: string): Promise<VerseText | null>
}

export interface DevotionalScripture {
  /** Canonical reference that was requested from the provider. */
  reference: string
  /** Text the provider actually served. */
  text: string
  /** Edition the generator asked for, upper-cased. */
  requestedVersion: string
  /** Raw served marker from `verse.version` (`NASB*`, `WEB`, `ESV`, ...). */
  servedVersion: string
  /** Reader-facing name, e.g. `ESV` or `the WEB (World English Bible)`. */
  servedEdition: string
  /** Short label for a heading, e.g. `ESV`, `WEB`, `a mixture of editions (ESV, WEB)`. */
  label: string
  /** Reader-facing disclosure when served !== requested, otherwise `null`. */
  notice: string | null
}

/**
 * Why no Scripture reached the model. `no-reference` is not a failure: a
 * topic-only devotional has no passage to fetch.
 */
export type DevotionalScriptureFailure = 'no-reference' | 'no-verse' | 'fetch-error'

export type DevotionalScriptureResult =
  | { ok: true; scripture: DevotionalScripture }
  | {
      ok: false
      reason: DevotionalScriptureFailure
      /** Canonical reference, when the passage parsed far enough to try. */
      reference?: string
      /** Provider/exception message for the server log. */
      detail?: string
    }

/**
 * Short heading label for the served edition.
 *
 * `servedEditionName` spells the WEB stand-in out in full so prose reads well;
 * a heading wants the bare code. The `*` marker itself is never decoded here —
 * only the shared constant is mapped back to `WEB`.
 */
export function servedEditionLabel(servedVersion: unknown): string {
  const name = servedEditionName(servedVersion)
  if (!name) return ''
  return name === WEB_EDITION_NAME ? 'WEB' : name
}

/**
 * Fetch the passage and record which edition was served.
 *
 * A passage that is not a reference (a topic, a natural-language question)
 * returns `no-reference` without a fetch. A provider miss returns `no-verse`;
 * a thrown error returns `fetch-error`. Callers keep generating without
 * Scripture in every failure case — an absent verse is better than an invented
 * one — but must not let the model fill the gap from memory.
 */
export async function fetchDevotionalScripture(
  source: DevotionalVerseSource,
  passage: string | undefined,
  requestedVersion: string,
): Promise<DevotionalScriptureResult> {
  const requested = requestedVersion.trim().toUpperCase()
  if (!passage || !passage.trim()) return { ok: false, reason: 'no-reference' }

  const parsed = extractVerseFromQuery(passage)
  if (!parsed) return { ok: false, reason: 'no-reference' }

  const reference = formatVerseForApi(parsed)

  try {
    const verse = await source.getVerse(reference, requested)
    if (!isUsableVerse(verse)) {
      // `getVerse` answers null when every provider failed; a status string is
      // filtered by `isUsableVerse`. Neither is Scripture, so neither is sent.
      return { ok: false, reason: 'no-verse', reference }
    }

    const servedVersion = typeof verse.version === 'string' ? verse.version.trim() : ''
    return {
      ok: true,
      scripture: {
        reference,
        text: verse.text,
        requestedVersion: requested,
        servedVersion,
        servedEdition: servedEditionName(servedVersion),
        label: servedEditionLabel(servedVersion),
        notice: servedEditionNotice(servedVersion, requested, 'verse'),
      },
    }
  } catch (error) {
    return {
      ok: false,
      reason: 'fetch-error',
      reference,
      detail: error instanceof Error ? error.message : String(error),
    }
  }
}

/**
 * The prompt block that tells the model exactly what Scripture it has, which
 * edition to name, and what to do when nothing arrived.
 *
 * The instruction is phrased per case rather than as one generic rule: a model
 * that is merely asked to "be accurate" will still label recalled text with the
 * edition it was asked about.
 */
export function devotionalScripturePrompt(result: DevotionalScriptureResult): string {
  if (!result.ok) {
    const why =
      result.reason === 'no-reference'
        ? 'no usable passage reference was supplied for this request'
        : result.reason === 'no-verse'
          ? 'the Bible providers returned no usable text for the passage'
          : 'the Bible providers could not be reached for the passage'

    return [
      'NO SCRIPTURE TEXT WAS RETRIEVED FOR THIS REQUEST —',
      `${why}.`,
      'Do not quote, paraphrase, or reconstruct any verse text, and do not attribute wording to any translation.',
      'You may name a passage by reference only. Say plainly that the Scripture text could not be retrieved rather than filling the gap from memory.',
    ].join(' ')
  }

  const { scripture } = result

  // A provider response with no version at all cannot be named. Printing the
  // text without a label is honest; guessing the edition is not.
  if (!scripture.servedEdition || !scripture.label) {
    return (
      'SCRIPTURE (the provider did not report which edition this text is from):\n' +
      `${scripture.text}\n\n` +
      'Print this exact text as the Opening Scripture without naming any edition or translation. ' +
      'Do not paraphrase it and do not add a label such as ESV, NIV, NASB, KJV or WEB.'
    )
  }

  const header = scripture.notice
    ? `SCRIPTURE (served edition: ${scripture.servedEdition}; the requested ${scripture.requestedVersion} was not available):`
    : `SCRIPTURE (served edition: ${scripture.servedEdition}):`

  const instruction = scripture.notice
    ? `Print this exact text as the Opening Scripture and label it "Scripture (${scripture.label})". ` +
      `The ${scripture.requestedVersion} provider did not serve this passage, so do not label the text ` +
      `${scripture.requestedVersion} or any other edition, and do not replace it with wording you recall from ${scripture.requestedVersion}.`
    : `Print this exact text as the Opening Scripture and label it "Scripture (${scripture.label})". ` +
      `Do not paraphrase it and do not label it as any other edition.`

  return `${header}\n${scripture.text}\n\n${instruction}`
}

/** Provenance-only view of a fetch, for payloads and email templates. */
export interface DevotionalScriptureSummary {
  reference: string
  requestedVersion: string
  servedVersion: string
  servedEdition: string
  label: string
  notice: string | null
}

export function devotionalScriptureSummary(
  scripture: DevotionalScripture,
): DevotionalScriptureSummary {
  return {
    reference: scripture.reference,
    requestedVersion: scripture.requestedVersion,
    servedVersion: scripture.servedVersion,
    servedEdition: scripture.servedEdition,
    label: scripture.label,
    notice: scripture.notice,
  }
}

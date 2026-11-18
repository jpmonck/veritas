/**
 * The layered translate payload, as pure functions.
 *
 * The design is a stack, and each layer says what it is:
 *
 *   1. the stored source tokens, with segmentation and Strong's numbers;
 *   2. an attested lexicon gloss per token, or an explicit "no lexicon entry
 *      recorded" — never a guess;
 *   3. the published edition in the target language, when one exists;
 *   4. ONLY where 3 does not exist, a machine rendering that is labelled as
 *      machine-generated every time it is shown.
 *
 * The invariants live here rather than in the route so they can be tested
 * without a provider or a database:
 *
 * - a machine rendering is NEVER produced when a published edition serves the
 *   verse. `decideMachineLayer` returns `not-needed` in that case, and the
 *   route is not even asked for one.
 * - a machine rendering is never produced from an empty source. A verse whose
 *   tokens are absent is reported as absent; English is never translated back
 *   into a claim about Hebrew.
 * - a token with no stored gloss is `none-recorded`, not an empty string that
 *   could be read as "this word means nothing".
 */
import type { SourceToken, VerseUnit } from './verse-unit'
import { truncateGloss } from './verse-unit'
import { sourceLanguageLabel, type TranslateSourceLanguage } from './translation-targets'
import type { LatinHover } from '@/lib/latin/lemmas'

/** The sentence that must accompany every machine rendering, verbatim. */
export const MACHINE_TRANSLATION_LABEL =
  'Machine-generated rendering. Not a published edition; no human editorial review.'

export interface AttestedToken {
  index: number
  form: string
  language?: SourceToken['language']
  strongs?: string
  lemma?: string
  transliteration?: string
  /** The stored lexicon gloss, or null when no entry is recorded. */
  gloss: string | null
  glossState: 'attested' | 'none-recorded'
  /** `/lexicon/<strongs>` when the token has a real Strong's number. */
  lexiconHref: string | null
}

export interface GlossCoverage {
  total: number
  attested: number
  missing: number
}

export interface PublishedLine {
  code: string
  name: string
  language: string
  text: string
  attribution: string
  /** Set when the provider served a different edition (e.g. WEB for NASB). */
  notice: string | null
  /** The code the provider actually served, e.g. `WEB` for a `CSB*` marker. */
  servedCode: string
  /** True when this edition is itself translated from the Vulgate. */
  vulgateBased: boolean
}

export interface MachineLine {
  text: string
  /** Always `MACHINE_TRANSLATION_LABEL`; carried in the payload so a client
   *  cannot render the text without the label it was given. */
  label: string
  provider: string
  model: string
  cached: boolean
}

export type MachineLayer =
  | { status: 'not-needed'; reason: string }
  | { status: 'available'; line: MachineLine }
  | { status: 'unavailable'; reason: string }

export interface TranslateSourceLayer {
  language: TranslateSourceLanguage
  label: string
  /** How the language was decided, so the UI never implies a user's choice. */
  detection: 'stored-tokens' | 'vulgate' | 'none'
  tokens: AttestedToken[]
  runningText: string | null
  coverageComplete: boolean
  glosses: GlossCoverage
  /** Latin only: the Vulgate's own verse text, which is the source here. */
  text?: string
  /**
   * Latin only: the same text split into runs, each word carrying the readings
   * Whitaker's Words gives it. Served only when the hover flag is on, and only
   * as an addition to `text`, which remains the rendered fallback.
   */
  latinHover?: LatinHover
}

export interface TranslateLayers {
  reference: string
  source: TranslateSourceLayer
  published: PublishedLine | null
  machine: MachineLayer
  links: {
    /** Lexicon entries for the verse's Strong's numbers, ordered, unique. */
    lexicon: string[]
    wordStudy: string
  }
}

const STRONGS_PATTERN = /^[HAG]\d+$/

export function lexiconHrefFor(strongs: string | null | undefined): string | null {
  const value = (strongs ?? '').trim().toUpperCase()
  return STRONGS_PATTERN.test(value) ? `/lexicon/${value}` : null
}

/**
 * Whether a machine layer may be generated at all.
 *
 * Exported because it is the rule the route and the tests share: a published
 * edition makes machine output unnecessary, and no source tokens makes it
 * fabrication.
 */
export function machineLayerAllowed(input: {
  hasPublishedEdition: boolean
  sourceLanguage: TranslateSourceLanguage
  sourceTokenCount: number
  sourceText: string | null
}): { allowed: true } | { allowed: false; reason: string } {
  if (input.hasPublishedEdition) {
    return { allowed: false, reason: 'a published edition serves this verse' }
  }
  if (input.sourceLanguage === 'latin') {
    return input.sourceText && input.sourceText.trim().length > 0
      ? { allowed: true }
      : { allowed: false, reason: 'the Vulgate text could not be read for this verse' }
  }
  if (input.sourceTokenCount === 0) {
    return {
      allowed: false,
      reason: 'no stored source text exists for this verse, so there is nothing to translate',
    }
  }
  if (input.sourceLanguage === 'unknown') {
    return { allowed: false, reason: 'the stored tokens have no classifiable language' }
  }
  return { allowed: true }
}

export interface BuildTranslateLayersInput {
  reference: string
  sourceLanguage: TranslateSourceLanguage
  unit: VerseUnit | null
  /** Latin only: the Vulgate verse text, read through the VUL edition. */
  latinText?: string | null
  /** Latin only: analyses of that text, when the hover flag is on. */
  latinHover?: LatinHover | null
  published: PublishedLine | null
  /** A machine result, only when `machineLayerAllowed` said yes. */
  machine?: { text: string; provider: string; model: string; cached: boolean } | null
  /** Why a machine attempt was refused or failed, when it was attempted. */
  machineReason?: string
}

/**
 * The lexicon's headword sense, without its numbered apparatus.
 *
 * A stored definition runs the sense into "1) … 1a) …" sub-senses and
 * cross-references. Those belong in the word-study page, not beside a word in a
 * chip: cutting at the first numbered marker leaves the part a lexicon actually
 * gives as the gloss, and removes nothing that was attested.
 */
function headwordGloss(value: string): string {
  return value
    .split('|')[0]
    .replace(/\s+\d+[a-z]?\)[\s\S]*$/i, '')
    .replace(/\s*§[\s\S]*$/, '')
    .trim()
}

export function buildAttestedTokens(tokens: readonly SourceToken[]): AttestedToken[] {
  return tokens.map((token) => {
    // The single-verse read keeps the WHOLE stored definition ("first, beginning,
    // best, chief … 1a) beginning 1b) first …"), which is right for the reader's
    // popover and wrong for a word chip. Truncation only removes trailing
    // apparatus — no sense is invented or paraphrased.
    const gloss = truncateGloss(headwordGloss(token.gloss ?? ''), 16)
    return {
      index: token.index,
      form: token.form,
      ...(token.language ? { language: token.language } : {}),
      ...(token.strongs ? { strongs: token.strongs } : {}),
      ...(token.lemma ? { lemma: token.lemma } : {}),
      ...(token.transliteration ? { transliteration: token.transliteration } : {}),
      gloss: gloss.length > 0 ? gloss : null,
      glossState: gloss.length > 0 ? 'attested' : 'none-recorded',
      lexiconHref: lexiconHrefFor(token.strongs),
    }
  })
}

function uniqueLexiconLinks(tokens: readonly AttestedToken[]): string[] {
  const seen = new Set<string>()
  const links: string[] = []
  for (const token of tokens) {
    if (!token.lexiconHref || seen.has(token.lexiconHref)) continue
    seen.add(token.lexiconHref)
    links.push(token.lexiconHref)
  }
  return links
}

export function decideMachineLayer(
  input: Pick<BuildTranslateLayersInput, 'published' | 'machine' | 'machineReason'> & {
    sourceLanguage: TranslateSourceLanguage
    sourceTokenCount: number
    sourceText: string | null
  },
): MachineLayer {
  if (input.published) {
    return { status: 'not-needed', reason: 'a published edition serves this verse' }
  }

  const allowed = machineLayerAllowed({
    hasPublishedEdition: false,
    sourceLanguage: input.sourceLanguage,
    sourceTokenCount: input.sourceTokenCount,
    sourceText: input.sourceText,
  })
  if (!allowed.allowed) return { status: 'unavailable', reason: allowed.reason }

  if (!input.machine) {
    return {
      status: 'unavailable',
      reason: input.machineReason ?? 'no machine rendering was produced',
    }
  }

  return {
    status: 'available',
    line: {
      text: input.machine.text,
      label: MACHINE_TRANSLATION_LABEL,
      provider: input.machine.provider,
      model: input.machine.model,
      cached: input.machine.cached,
    },
  }
}

export function buildTranslateLayers(input: BuildTranslateLayersInput): TranslateLayers {
  const tokens = buildAttestedTokens(input.unit?.source.tokens ?? [])
  const attested = tokens.filter((token) => token.glossState === 'attested').length
  const latinText = (input.latinText ?? '').trim()
  const latin = input.sourceLanguage === 'latin'

  const source: TranslateSourceLayer = {
    language: input.sourceLanguage,
    label: sourceLanguageLabel(input.sourceLanguage),
    detection: latin ? 'vulgate' : tokens.length > 0 ? 'stored-tokens' : 'none',
    tokens: latin ? [] : tokens,
    runningText: latin ? null : input.unit?.source.runningText ?? null,
    coverageComplete: latin ? latinText.length > 0 : Boolean(input.unit?.source.coverage.complete),
    glosses: latin ? { total: 0, attested: 0, missing: 0 } : {
      total: tokens.length,
      attested,
      missing: tokens.length - attested,
    },
    ...(latin ? { text: latinText || undefined } : {}),
    ...(latin && input.latinHover ? { latinHover: input.latinHover } : {}),
  }

  return {
    reference: input.reference,
    source,
    published: input.published,
    machine: decideMachineLayer({
      published: input.published,
      machine: input.machine ?? null,
      machineReason: input.machineReason,
      sourceLanguage: input.sourceLanguage,
      sourceTokenCount: tokens.length,
      sourceText: latinText || null,
    }),
    links: {
      lexicon: uniqueLexiconLinks(tokens),
      wordStudy: '/word-study',
    },
  }
}

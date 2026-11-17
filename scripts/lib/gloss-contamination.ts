/**
 * Is a lexicon entry's reader-facing gloss its own, or borrowed from another
 * entry?
 *
 * The defect this encodes (2026-11-17/18): the `hebrew_words` row for **H7462
 * רָעָה** ("to pasture, tend") was overwritten on 2025-11-07 with H1044's entry
 * (`בֵּית־עֵקֶד הָרֹעִים`, "Beth-eked of the shepherds"). The lemma and
 * transliteration were repaired the next day, but the **definition** kept
 * H1044's material, so its first line — the head gloss the reader is shown —
 * was `House of Shepherds`, a place name, on all 164 occurrences of a verb.
 *
 * The write path builds a gloss from the entry's own reference works
 * (`lexicon_reference_entries`: BDB, Strong's, TBESH, TBESG, Gesenius). So the
 * discriminator is **provenance, not plausibility**: for a multiword head
 * gloss, the same words must occur, in order and close together, in one of
 * *this* Strong's number's own reference entries. If they do not, and they do
 * occur as an ordered run in another number's reference entry, the gloss was
 * borrowed from that number — the exact shape of the H7462 damage.
 *
 * Deliberately narrow:
 *
 * - A head with no significant token at all ("to be") returns `single-word`
 *   and is not looked up. A one-token head *is* judged ("Mahalab", "agony");
 *   that is deliberate, because H2256's damage was exactly a one-word place
 *   name, but it costs some false positives — a legitimate single-word gloss
 *   will be flagged `borrowed` when the same word also appears in another
 *   number's reference text. Treat those as triage items, not verdicts.
 * - `borrowed` is only returned when *every* significant token of the head
 *   appears in exactly one other number's works as a run of at most
 *   `MAX_GAP` words between neighbours. H1044's BDB text says "binding-house
 *   of the shepherds"; the head is "House of Shepherds", so the run is
 *   house → shepherds with "of the" between.
 * - `unsupported` and `ambiguous` are informational. Many stored head lines
 *   are curated summaries, not verbatim reference text, so an unsupported head
 *   is a prompt to look, not a verdict. Only `borrowed` fails a build.
 *
 * No database access and no I/O here, so the rule is unit-testable.
 */

/** Words that carry no identity on their own. */
const STOPWORDS = new Set([
  'a',
  'an',
  'and',
  'as',
  'at',
  'be',
  'by',
  'for',
  'from',
  'in',
  'into',
  'is',
  'it',
  'its',
  'of',
  'on',
  'or',
  'that',
  'the',
  'their',
  'this',
  'to',
  'unto',
  'with',
])

/** A significant token is at least this long and not a stopword. */
const MIN_TOKEN_LENGTH = 4

/** How many words may sit between two significant tokens of the same run. */
export const MAX_GAP = 3

/** Normalise Latin-script gloss text to space-separated lowercase tokens. */
export function glossTokens(text: string): string[] {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
}

/** The tokens that name something: long enough, not grammatical glue. */
export function significantTokens(text: string): string[] {
  return glossTokens(text).filter(
    (token) => token.length >= MIN_TOKEN_LENGTH && !STOPWORDS.has(token),
  )
}

/**
 * The head gloss a reader is shown, from a stored `definition`.
 *
 * Mirrors `fullGloss` (`lib/services/chapter-lexicon.ts`): the head is the
 * first non-bracketed line, the first `|` field, the first `;` field, with a
 * leading derivation clause dropped only when it reads like one. Kept here as
 * a copy because the audit must run without importing the service layer, and
 * pinned to the real function by `tests/scripts/gloss-contamination.test.ts`.
 */
export function readerHeadGloss(definition: string | null | undefined): string {
  if (typeof definition !== 'string') return ''
  const lines = definition
    .split('\n')
    .map((line) => line.replace(/\s+/g, ' ').trim())
    .filter(Boolean)
  const line = lines.find((candidate) => !/^\[[^\]]*\]$/.test(candidate)) ?? lines[0] ?? ''
  const segment = line.split('|')[0].trim()
  const etymology = segment.indexOf(');')
  const leading = etymology >= 0 ? segment.slice(0, etymology) : ''
  const after = etymology >= 0 ? segment.slice(etymology + 2) : ''
  const head = (
    etymology >= 0 && etymology < 160 && after.trim() !== '' && DERIVATION_CLAUSE.test(leading.trim())
      ? after
      : segment
  )
    .split(';')[0]
    .trim()
  return repairBrackets(head).replace(/[\s,;:]+$/, '').trim()
}

/** Kept identical to `lib/services/chapter-lexicon.ts`. */
const DERIVATION_CLAUSE =
  /^(?:from|of\b|akin|compare|perhaps|prob(?:ably)?|possibly|causative|caus\.|a\s+(?:prolonged|primary|derivative|diminutive|strengthened|compound|root|form)|apparently|probably|by\s+analogy|derivation)\b/i

/** Kept identical to `lib/services/chapter-lexicon.ts`. */
function repairBrackets(text: string): string {
  let repaired = ''
  const openers: number[] = []
  for (const character of text) {
    if (character === '(') {
      openers.push(repaired.length)
      repaired += character
    } else if (character === ')') {
      if (openers.length > 0) {
        openers.pop()
        repaired += character
      }
    } else {
      repaired += character
    }
  }
  if (openers.length === 0) return repaired
  return openers[0] === 0
    ? repairBrackets(repaired.slice(1))
    : repaired.slice(0, openers[0]).trim()
}

/** A regex asserting the tokens occur in order with at most MAX_GAP words between. */
export function runPattern(tokens: readonly string[]): RegExp {
  const gap = `(?:\\s+[a-z0-9]+){0,${MAX_GAP}}\\s+`
  return new RegExp(`\\b${tokens.map(escapeRegExp).join(gap)}\\b`)
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/**
 * A head that names a place rather than glossing a word.
 *
 * Kept to constructions a Hebrew place name is written with in English, so a
 * common noun gloss ("house; household") and a synonym list ("beard, chin,
 * old age") do not match. `House of Shepherds` does.
 */
const PLACE_HEAD =
  /^(?:house|city|town|village|place|mount|mountain|hill|valley|river|brook|well|spring|pool|tower|field|land|border|wilderness|camp|gate|stone|rock|sea|lake|island|region|district|country|plain)\s+(?:of|on|in|at)\b/i

/** True when the head gloss reads as a place name. */
export function placeNameHead(head: string): boolean {
  return PLACE_HEAD.test(head.trim())
}

/**
 * Does the word bend like a verb rather than sit still like a proper name?
 *
 * A place name in this corpus appears in one or two written forms
 * (H1044: 4 occurrences, 3 forms). A verb appears in dozens (H7462: 164
 * occurrences, 119 forms). The thresholds are deliberately conservative: a
 * legitimate name would have to be written five different ways in ten places
 * before it qualified.
 */
export function inflectedLikeAVerb(occurrences: number, distinctForms: number): boolean {
  return occurrences >= 10 && distinctForms >= 5
}

export interface ReferenceSource {
  /** `H7462`, `G2316`, … */
  strongsNumber: string
  /** Normalised gloss text: every reference-work row for one number. */
  text: string
  /** `bdb`, `strongs-h`, … for the citation in the report. */
  works: string[]
}

export interface GlossVerdict {
  verdict: 'supported' | 'borrowed' | 'unsupported' | 'ambiguous' | 'single-word' | 'no-reference-works'
  head: string
  significant: string[]
  /** Numbers whose reference works carry the head as a run (other than its own). */
  borrowedFrom: string[]
  /** Works cited for the winning foreign number. */
  borrowedFromWorks: string[]
}

/**
 * Judge one entry's head gloss against its own reference works and the other
 * numbers' works.
 *
 * `foreign` must not contain the entry's own number; the caller excludes it.
 * `own` is null when the number has no reference work at all.
 */
export function classifyGloss(
  strongsNumber: string,
  definition: string | null | undefined,
  own: ReferenceSource | null,
  foreign: ReadonlyArray<ReferenceSource>,
): GlossVerdict {
  const head = readerHeadGloss(definition)
  const significant = significantTokens(head)
  if (significant.length === 0) {
    return { verdict: 'single-word', head, significant, borrowedFrom: [], borrowedFromWorks: [] }
  }
  if (!own || !own.text.trim()) {
    return { verdict: 'no-reference-works', head, significant, borrowedFrom: [], borrowedFromWorks: [] }
  }
  const pattern = runPattern(significant)
  if (pattern.test(own.text)) {
    return { verdict: 'supported', head, significant, borrowedFrom: [], borrowedFromWorks: [] }
  }

  const borrowedFrom: string[] = []
  for (const source of foreign) {
    if (source.strongsNumber === strongsNumber) continue
    // Cheap rejection first: a body that never names the first word cannot
    // contain the run. Only survivors pay for the regex.
    if (!source.text.includes(significant[0])) continue
    if (pattern.test(source.text)) borrowedFrom.push(source.strongsNumber)
  }
  borrowedFrom.sort()

  if (borrowedFrom.length === 1) {
    const source = foreign.find((candidate) => candidate.strongsNumber === borrowedFrom[0])
    return {
      verdict: 'borrowed',
      head,
      significant,
      borrowedFrom,
      borrowedFromWorks: source ? [...source.works].sort() : [],
    }
  }
  if (borrowedFrom.length > 1) {
    return { verdict: 'ambiguous', head, significant, borrowedFrom, borrowedFromWorks: [] }
  }
  return { verdict: 'unsupported', head, significant, borrowedFrom: [], borrowedFromWorks: [] }
}

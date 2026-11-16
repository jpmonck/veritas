/**
 * Claim extraction for the AIV surface.
 *
 * Structured fields (`wordStudies`) are read mechanically. Prose (`insights`,
 * `contextualMeaning`, `significance`) contributes two things only: citations,
 * which are regex-safe because book names are finite, and original-language
 * quotation spans. Grammar terms are extracted only from a sentence that also
 * names the word being studied, because a note about "a perfect fit" is not a
 * claim that the verb is perfect. Everything else in prose is not a claim.
 *
 * The prompt's `wordStudies` contract has six fields. Nothing validates them
 * (`app/api/translation/ai/route.ts:673-740` is a prompt, not a schema), so the
 * extractor accepts the fields the prompt asks for and the common extras a
 * model volunteers (`strongs`, `lemma`); an absent field produces no claim.
 */
import type {
  CitationClaim,
  Claim,
  ClaimClass,
  DisplayClaim,
  Language,
  LexicalClaim,
  MorphologyClaim,
  NormalizedAivPayload,
  NormalizedCommentaryPayload,
  QuoteClaim,
  SenseClaim,
  Surface,
} from './types'
import { extractCitations } from './references'
import { morphTerms } from './morphology'
import { formsMatch, scriptSpans, tokensForScript, type Script } from './quote'

export interface ExtractionContext {
  reference: string
  language: Language
  /** Normalised forms and lemmas of the verse under study, for binding a word study. */
  verseForms: string[]
  /** How many lexical rows the AIV prompt shows the model (`:602-604`). */
  promptLexicalLimit: number
  /** Defaults to `aiv` so the phase-1 call sites are unchanged. */
  surface?: Surface
}

export interface ExtractionOutcome {
  claims: Claim[]
  warnings: string[]
}

const STRONG_PATTERN = /\b([GHA])\s?(\d{1,5})([A-Z]?)\b/
const PROSE_FIELDS = ['contextualMeaning', 'significance'] as const

/**
 * The verifier's own annotations.
 *
 * Before `aiv-6`, `policy.ts` appended `[verifier: ...]` to the prose it
 * decided on, and the stored payload is what a re-check re-extracts. Those
 * notes are still in stored rows, so they must stay masked: without masking,
 * the annotation becomes a model assertion — "διά is parsed PREP, not
 * genitive" reads as a claim that διά is genitive — and the verifier grades
 * its own note. `aiv-6` no longer writes them; masking is for history.
 * Masking preserves length, so a span still addresses the stored field.
 */
const VERIFIER_NOTE = /\[verifier:[^\]]*\]/g

function maskVerifierNotes(text: string): string {
  return text.replace(VERIFIER_NOTE, (match) => ' '.repeat(match.length))
}

/**
 * An explicit ellipsis inside a citation ("οὐ...ἀλλά", "ἐγένετο … ἐγένετο").
 *
 * `scriptSpans` admits `.` as inner punctuation, so a discontinuous citation is
 * ONE span. If it is then read as a single token it becomes a `lexical-form`
 * claim whose "form" is the whole phrase, and the quote path — where
 * `splitRuns` decides whether both runs occur in order — never sees it. An
 * ellipsis therefore routes to the quote path whatever the token count.
 */
const ELLIPSIS = /…|\.\.\./

/**
 * Frames that name a word in order to say it is NOT the word used: "γίνομαι
 * (came into being) rather than κτίζω", "not ἀγάπη but φιλία", "οὐ φιλέω ἀλλὰ
 * ἀγαπάω". Such a word is not asserted to occur, so there is no presence claim
 * to check; reading one produced the John 1:10 contradiction that said a
 * correct note was false.
 *
 * Conservative by construction: the marker must END the text immediately
 * before the span (only spaces or an opening bracket between), so "unlike the
 * Synoptics, John uses λόγος" keeps its claim — there the frame is not
 * adjacent to the word. The bare word "contrast" does not suppress anything
 * either: naming a contrast is not denying a presence.
 */
const CONTRAST_FRAME = new RegExp(
  String.raw`(?:^|[^\p{L}\p{N}])(?:rather\s+than|instead\s+of|in\s+contrast(?:\s+to)?|as\s+opposed\s+to|not(?:\s+only)?|οὐ[κχ]?)[\s(\[{"'“‘-]*$`,
  'iu',
)

/** How much text before a span may hold the frame's marker. */
const CONTRAST_WINDOW = 48

/**
 * Verbs that introduce a quotation. "Romans 3:24 says, …" and "John 1:2 reads
 * …" assert that the words are in that verse; "cf. Acts 1:19" and "echoes John
 * 1:1" only point at a parallel. The distinction decides whether a quotation
 * that occurs in the verse under study can be contradicted at the citation
 * (`aiv-5`).
 */
const QUOTE_VERB =
  /\b(?:reads?|says?|said|states?|writes?|wrote|records?|declares?|quotes?|opens?|begins?|continues?|contains?|asks?|cries?|exclaims?)\b/i

/** The longest gap between a citation and a quote that can still frame it. */
const FRAME_WINDOW = 48

/**
 * Does this citation introduce the quotation, or merely sit beside it?
 *
 * A citation with only punctuation between it and the quote frames the quote
 * ("… Ἐν ἀρχῇ ἦν ὁ λόγος" (John 1:1), "John 1:2: Ἐν ἀρχῇ …"), and so does a
 * reading verb in the first few words after it ("John 1:2 opens with …").
 * Anything else is a reference: "the phrase … (cf. Acts 1:19)" cites a parallel,
 * it does not claim the words are there.
 */
function quotationFrame(
  text: string,
  span: { start: number; end: number },
  citation: { start: number; end: number },
): boolean {
  if (citation.end <= span.start) {
    const gap = text.slice(citation.end, span.start)
    if (gap.length > FRAME_WINDOW) return false
    if (/^[\s,:;—–-]*$/.test(gap)) return true
    return QUOTE_VERB.test(gap)
  }
  if (citation.start < span.end) return false
  const gap = text.slice(span.end, citation.start)
  if (gap.length > FRAME_WINDOW) return false
  // A parenthetical citation is punctuation only; any prose means the citation
  // is a reference beside the quote, not an attribution of it.
  return !/[\p{L}\p{N}]/u.test(gap)
}

function namesContrastedWord(text: string, start: number): boolean {
  return CONTRAST_FRAME.test(text.slice(Math.max(0, start - CONTRAST_WINDOW), start))
}

function idFactory() {
  const counters = new Map<string, number>()
  return (field: string, cls: ClaimClass): string => {
    const key = `${field}#${cls}`
    const next = counters.get(key) ?? 0
    counters.set(key, next + 1)
    return `${key}:${next}`
  }
}

function scriptOfText(text: string): Script | null {
  const span = scriptSpans(text)[0]
  return span?.script ?? null
}

function nonEmptyString(value: unknown): string | null {
  return typeof value === 'string' && value.trim().length > 0 ? value.trim() : null
}

/**
 * Bind a quotation to a citation. A parenthetical citation that follows the
 * quote wins ("… Ἐν ἀρχῇ …" (John 1:1)); otherwise the nearest preceding
 * citation in the same field is used. Beyond 240 characters the association is
 * too weak to call the quote a claim about that verse.
 */
function bindCitation(
  span: { start: number; end: number },
  citations: ReturnType<typeof extractCitations>,
): ReturnType<typeof extractCitations>[number] | null {
  const following = citations
    .filter((citation) => citation.start >= span.end - 2)
    .sort((a, b) => a.start - b.start)[0]
  if (following && following.start - span.end <= 120) return following
  const preceding = citations
    .filter((citation) => citation.end <= span.start)
    .sort((a, b) => b.end - a.end)[0]
  if (preceding && span.start - preceding.end <= 240) return preceding
  return null
}

export function citationClaims(
  text: string,
  field: string,
  nextId: (field: string, cls: ClaimClass) => string,
  surface: Surface = 'aiv',
): { claims: CitationClaim[]; citations: ReturnType<typeof extractCitations> } {
  const citations = extractCitations(text)
  const claims = citations.map((citation) => ({
    id: nextId(field, 'citation-existence'),
    surface,
    kind: 'citation' as const,
    field,
    text: citation.raw,
    span: [citation.start, citation.end] as [number, number],
    book: citation.book,
    chapter: citation.chapter,
    verse: citation.verse,
    ...(citation.endVerse ? { endVerse: citation.endVerse } : {}),
    raw: citation.raw,
    ...(citation.assertedBook ? { assertedBook: citation.assertedBook } : {}),
    ...(citation.knownBook ? {} : { bookUnknown: true }),
  }))
  return { claims, citations }
}

export function quoteClaims(
  text: string,
  field: string,
  citations: ReturnType<typeof extractCitations>,
  defaultRef: string | null,
  nextId: (field: string, cls: ClaimClass) => string,
  options: {
    skipSingleToken: boolean
    singleTokenRef: string | null
    /** The verse's language, for a single-token identity claim. */
    singleTokenLanguage: Language
    /** Normalised forms of the verse under study ("ἦν" resolves to εἰμί). */
    studyForms: string[]
    surface?: Surface
  },
): Array<QuoteClaim | LexicalClaim> {
  const surface = options.surface ?? 'aiv'
  const claims: Array<QuoteClaim | LexicalClaim> = []
  for (const span of scriptSpans(text)) {
    const tokens = tokensForScript(span.script, span.text)
    if (!tokens.length) continue
    const citation = bindCitation(span, citations)
    const ref = citation ? `${citation.book} ${citation.chapter}:${citation.verse}` : defaultRef
    const framed = citation ? quotationFrame(text, span, citation) : false
    // A discontinuous citation is decided by `splitRuns` on the quote path, not
    // by the single-token identity check, however few whitespace-separated
    // tokens it has.
    if (tokens.length === 1 && !ELLIPSIS.test(span.text)) {
      if (options.skipSingleToken) continue
      // "παρακαλ-" and "ἀ-" write a stem or a prefix, not a form the verse is
      // being claimed to contain; the hyphen is the model's own notation, so
      // there is no presence claim to check.
      if (text[span.end] === '-') continue
      // A word named inside a contrast frame is named in order to deny it is
      // the word used. No presence claim was made, so none is extracted.
      if (namesContrastedWord(text, span.start)) continue
      // A single word that occurs in the verse under study is about that verse,
      // even when a citation later in the sentence names another one. The July
      // capture "The threefold repetition of ἦν … contrasting with the aorist
      // ἐγένετο used later in John 1:3" otherwise checked ἦν against 1:3.
      const inStudyVerse =
        options.singleTokenRef !== null &&
        options.studyForms.some((form) => formsMatch(span.script, form, span.text))
      claims.push({
        id: nextId(field, 'lexical-form'),
        surface,
        kind: 'lexical',
        field,
        text: span.text,
        span: [span.start, span.end],
        asserted: 'form',
        verse: inStudyVerse ? options.singleTokenRef! : (ref ?? options.singleTokenRef ?? ''),
        language: options.singleTokenLanguage,
        form: span.text,
      })
      continue
    }
    claims.push({
      id: nextId(field, 'quote-occurrence'),
      surface,
      kind: 'quote',
      field,
      text: span.text,
      span: [span.start, span.end],
      quote: span.text,
      ref,
      bound: ref !== null,
      script: span.script,
      ...(framed ? { framed: true } : {}),
    })
  }
  return claims
}

/** Sentences of a prose field, with their offsets, split on terminal punctuation. */
function sentences(text: string): Array<{ text: string; start: number }> {
  const out: Array<{ text: string; start: number }> = []
  let start = 0
  for (let index = 0; index < text.length; index += 1) {
    const char = text[index]
    if (char !== '.' && char !== '!' && char !== '?' && char !== ';' && char !== '\n') continue
    // Do not split on a full stop inside an abbreviation or a number.
    const next = text[index + 1]
    if (next && /[A-Za-z0-9]/.test(next)) continue
    out.push({ text: text.slice(start, index + 1), start })
    start = index + 1
  }
  if (start < text.length) out.push({ text: text.slice(start), start })
  return out.filter((sentence) => sentence.text.trim().length > 0)
}

function grammarClaims(
  text: string,
  field: string,
  form: string,
  ctx: ExtractionContext,
  nextId: (field: string, cls: ClaimClass) => string,
  study: Record<string, unknown>,
): MorphologyClaim[] {
  if (!text) return []
  const transliteration = nonEmptyString(study.transliteration)
  const strongs = nonEmptyString(study.strongs) ?? nonEmptyString(study.strongsNumber)
  const script = scriptOfText(form)
  if (!script) return []
  const claims: MorphologyClaim[] = []
  const seen = new Set<string>()
  for (const sentence of sentences(text)) {
    // Only a sentence that names the studied word can attribute a construction
    // to it. Without this guard "a perfect example" becomes a grammar claim.
    const namesWord =
      (script && tokensForScript(script, sentence.text).some((token) => formsMatch(script, token, form))) ||
      (transliteration ? sentence.text.toLowerCase().includes(transliteration.toLowerCase()) : false) ||
      (strongs ? sentence.text.includes(strongs) : false)
    if (!namesWord) continue
    for (const term of morphTerms(ctx.language)) {
      if (seen.has(term.id)) continue
      if (!term.pattern.test(sentence.text)) continue
      seen.add(term.id)
      claims.push({
        id: nextId(field, 'morphology'),
        surface: 'aiv',
        kind: 'morphology',
        field,
        text: sentence.text.trim(),
        span: [sentence.start, sentence.start + sentence.text.length],
        verse: ctx.reference,
        language: ctx.language,
        form,
        ...(strongs ? { strongs } : {}),
        construction: term.id,
        assertedLabel: term.label,
      })
    }
  }
  return claims
}

function wordStudyClaims(
  raw: unknown,
  index: number,
  ctx: ExtractionContext,
  nextId: (field: string, cls: ClaimClass) => string,
  warnings: string[],
): Claim[] {
  if (!raw || typeof raw !== 'object') {
    warnings.push(`wordStudies[${index}] is not an object; no identity claim was extracted`)
    return []
  }
  const study = raw as Record<string, unknown>
  const field = `wordStudies[${index}]`
  const claims: Claim[] = []

  const rawWord = nonEmptyString(study.word) ?? nonEmptyString(study.form) ?? nonEmptyString(study.term)
  let form: string | null = null
  let inlineStrongs: string | null = null
  if (rawWord) {
    const strong = rawWord.match(STRONG_PATTERN)
    if (strong) inlineStrongs = `${strong[1]}${strong[2]}${strong[3] ?? ''}`
    const stripped = rawWord.replace(/\([^)]*\)/g, ' ').replace(/\s+/g, ' ').trim()
    form = nonEmptyString(stripped)
    if (!form) form = null
  }

  if (form) {
    const script = scriptOfText(form)
    if (!script) {
      warnings.push(`${field}.word is not in Greek/Hebrew/Aramaic script (${form}); identity not checked`)
    } else if (tokensForScript(script, form).length > 1) {
      // A multi-word "word" is a quotation, not a lexical identity.
      claims.push({
        id: nextId(field, 'quote-occurrence'),
        surface: 'aiv',
        kind: 'quote',
        field: `${field}.word`,
        text: form,
        // The policy removes a contradicted quotation from the field it names,
        // and it can only do that when the claim carries a span. A span-less
        // claim was counted as contradicted while the policy silently did
        // nothing: John 1:39's "ὥρα δεκάτη" stayed in the payload that way.
        // `form` is `study.word` de-parenthesised, so its length always clamps
        // inside the stored value.
        span: [0, form.length],
        quote: form,
        ref: ctx.reference,
        bound: true,
        script,
      })
    } else {
      claims.push({
        id: nextId(field, 'lexical-form'),
        surface: 'aiv',
        kind: 'lexical',
        field: `${field}.word`,
        text: form,
        asserted: 'form',
        verse: ctx.reference,
        language: ctx.language,
        form,
      })
    }
  } else if (rawWord) {
    warnings.push(`${field}.word has no original-language form (${rawWord}); identity not checked`)
  }

  const declaredStrongs =
    inlineStrongs ??
    nonEmptyString(study.strongs) ??
    nonEmptyString(study.strongsNumber) ??
    nonEmptyString(study.strongs_number)
  if (declaredStrongs) {
    claims.push({
      id: nextId(field, 'lexical-strongs'),
      surface: 'aiv',
      kind: 'lexical',
      field: `${field}.strongs`,
      text: declaredStrongs,
      asserted: 'strongs',
      verse: ctx.reference,
      language: ctx.language,
      ...(form ? { form } : {}),
      strongs: declaredStrongs,
    })
  }

  const lemma = nonEmptyString(study.lemma)
  if (lemma) {
    claims.push({
      id: nextId(field, 'lexical-lemma'),
      surface: 'aiv',
      kind: 'lexical',
      field: `${field}.lemma`,
      text: lemma,
      asserted: 'lemma',
      verse: ctx.reference,
      language: ctx.language,
      ...(form ? { form } : {}),
      lemma,
    })
  }

  const transliteration = nonEmptyString(study.transliteration)
  if (transliteration && !scriptOfText(transliteration)) {
    claims.push({
      id: nextId(field, 'lexical-transliteration'),
      surface: 'aiv',
      kind: 'lexical',
      field: `${field}.transliteration`,
      text: transliteration,
      asserted: 'transliteration',
      verse: ctx.reference,
      language: ctx.language,
      ...(form ? { form } : {}),
      transliteration,
    })
  }

  const definition = nonEmptyString(study.definition)
  const domains = Array.isArray(study.semanticDomains)
    ? study.semanticDomains.filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
    : []
  if (definition || domains.length) {
    claims.push({
      id: nextId(field, 'sense'),
      surface: 'aiv',
      kind: 'sense',
      field: `${field}.definition`,
      text: definition ?? domains.join(', '),
      verse: ctx.reference,
      ...(form ? { form } : {}),
      ...(definition ? { definition } : {}),
      ...(domains.length ? { domains } : {}),
    })
  }

  // Prose fields: citations and quotes, then grammar terms.
  for (const proseField of PROSE_FIELDS) {
    const raw = nonEmptyString(study[proseField])
    if (!raw) continue
    const text = maskVerifierNotes(raw)
    const path = `${field}.${proseField}`
    const { claims: cites, citations } = citationClaims(text, path, nextId)
    claims.push(...cites)
    // A word study is about this verse, so an unbound quote in it is checked
    // against the verse under study (and against a citation when one is given).
    claims.push(...quoteClaims(text, path, citations, ctx.reference, nextId, {
      skipSingleToken: true,
      singleTokenRef: ctx.reference,
      singleTokenLanguage: ctx.language,
      studyForms: ctx.verseForms,
    }))
    if (form) {
      claims.push(...grammarClaims(text, path, form, ctx, nextId, study))
    }
  }

  return claims
}

function displayClaim(
  translation: string,
  nextId: (field: string, cls: ClaimClass) => string,
): DisplayClaim | null {
  const text = translation.trim()
  if (!text) return null
  let defect: DisplayClaim['defect'] | null = null
  if (text.startsWith('{') || /"(wordStudies|contextualMeaning|semanticDomains)"\s*:/.test(text)) {
    defect = 'json-echo'
  } else if (/You are an expert biblical translator|Output Format \(JSON\)|Translation Instructions:/i.test(text)) {
    defect = 'prompt-echo'
  } else {
    const spans = scriptSpans(text)
    const scriptLetters = spans.reduce(
      (total, span) => total + (span.text.match(/\p{L}/gu)?.length ?? 0),
      0,
    )
    const latinLetters = text.match(/[A-Za-z]/g)?.length ?? 0
    if (scriptLetters > 0 && scriptLetters > latinLetters) defect = 'script-echo'
  }
  if (!defect) {
    return {
      id: nextId('translation', 'display'),
      surface: 'aiv',
      kind: 'display',
      field: 'translation',
      text: text.slice(0, 240),
    }
  }
  return {
    id: nextId('translation', 'display'),
    surface: 'aiv',
    kind: 'display',
    field: 'translation',
    text: text.slice(0, 240),
    defect,
  }
}

export function extractAivClaims(payload: NormalizedAivPayload, ctx: ExtractionContext): ExtractionOutcome {
  const nextId = idFactory()
  const warnings: string[] = []
  const claims: Claim[] = []

  const display = displayClaim(payload.translation, nextId)
  if (display) claims.push(display)

  const insights = Array.isArray(payload.insights)
    ? payload.insights.filter((item): item is string => typeof item === 'string')
    : []
  insights.forEach((text, index) => {
    const field = `insights[${index}]`
    const masked = maskVerifierNotes(text)
    const { claims: cites, citations } = citationClaims(masked, field, nextId)
    claims.push(...cites)
    // An insight may discuss another verse, but a quotation that occurs in the
    // verse under study is about it. Binding to the study verse is safe in both
    // directions: a phrase that occurs is supported, and one that does not is
    // unresolved (never stripped) because it may belong to an uncited passage.
    claims.push(...quoteClaims(masked, field, citations, ctx.reference, nextId, {
      skipSingleToken: false,
      singleTokenRef: ctx.reference,
      singleTokenLanguage: ctx.language,
      studyForms: ctx.verseForms,
    }))
  })

  const studies = Array.isArray(payload.wordStudies) ? payload.wordStudies : []
  studies.forEach((study, index) => {
    claims.push(...wordStudyClaims(study, index, ctx, nextId, warnings))
  })

  return { claims, warnings }
}

/* -------------------------------------------------------------------------- */
/* Commentary surface (phase 2)                                               */
/* -------------------------------------------------------------------------- */

/**
 * The commentary draft has exactly one structured claim-bearing field —
 * `citations[].reference` (`lib/services/commentary-pipeline-service.ts:48-55`)
 * — and no word-study array. So the sound slice is narrower than AIV's:
 *
 *  - every citation, structured or inline in prose, is checked for existence;
 *  - every original-language run of two or more tokens is checked as a quote,
 *    bound to a nearby citation or to the verse under study;
 *  - in `scholarlyNotes.lexical` only, a single token is a lexical identity and
 *    a token immediately followed by a Strong's number is a `lexical-strongs`
 *    claim. Other prose fields skip single tokens: "the λόγος" in a pastoral
 *    sentence is not reliably a claim that λόγος occurs in the study verse.
 *
 * Grammar terms are NOT extracted. Attribution needs a structured word field
 * ("this note is about form X"), which the commentary contract lacks; regexing
 * "the aorist" out of a sentence and assuming it names the verse's verb is the
 * heuristic design §3.3 forbids. Sense and theological judgement are likewise
 * not claims — they stay in the report as prose the verifier cannot see.
 */
export interface CommentaryExtractionContext {
  reference: string
  language: Language
  /** Written forms and lemmas of the verse under study. */
  verseForms: string[]
}

const COMMENTARY_STRONGS = /\b([GHA])\s?(\d{1,5})([A-Z]?)\b/g
/** How far before a Strong's number a form may sit and still be bound to it. */
const STRONGS_LOOKBEHIND = 48

/**
 * `λόγος (G3056)` and `λόγος, G3056` are identity claims; `from G756` after a
 * definition, or a number whose nearest preceding original-language run is a
 * phrase, are not. Conservative on purpose: a missed claim is cheaper than a
 * wrong one, and the Strong's class blocks.
 */
function commentaryStrongsClaims(
  text: string,
  field: string,
  ctx: CommentaryExtractionContext,
  nextId: (field: string, cls: ClaimClass) => string,
): LexicalClaim[] {
  const claims: LexicalClaim[] = []
  for (const match of text.matchAll(COMMENTARY_STRONGS)) {
    const start = match.index ?? 0
    const prefix = text.slice(Math.max(0, start - STRONGS_LOOKBEHIND), start)
    const span = scriptSpans(prefix).at(-1)
    if (!span) continue
    // No sentence boundary may separate the form from the number; a
    // transliteration or an English gloss in between is normal
    // ("λόγος (logos) is G3056"), but a new sentence means a new referent.
    if (/[.;:!?]/.test(prefix.slice(span.end))) continue
    if (tokensForScript(span.script, span.text).length !== 1) continue
    claims.push({
      id: nextId(field, 'lexical-strongs'),
      surface: 'commentary',
      kind: 'lexical',
      field,
      text: match[0],
      span: [start, start + match[0].length],
      asserted: 'strongs',
      verse: ctx.reference,
      language: ctx.language,
      form: span.text,
      strongs: `${match[1]}${match[2]}${match[3] ?? ''}`,
    })
  }
  return claims
}

function commentaryProseClaims(
  text: string,
  field: string,
  ctx: CommentaryExtractionContext,
  nextId: (field: string, cls: ClaimClass) => string,
  options: { lexical: boolean },
): Claim[] {
  const { claims: cites, citations } = citationClaims(text, field, nextId, 'commentary')
  const claims: Claim[] = [...cites]
  claims.push(
    ...quoteClaims(text, field, citations, ctx.reference, nextId, {
      skipSingleToken: !options.lexical,
      singleTokenRef: ctx.reference,
      singleTokenLanguage: ctx.language,
      studyForms: ctx.verseForms,
      surface: 'commentary',
    }),
  )
  if (options.lexical) claims.push(...commentaryStrongsClaims(text, field, ctx, nextId))
  return claims
}

export function extractCommentaryClaims(
  payload: NormalizedCommentaryPayload,
  ctx: CommentaryExtractionContext,
): ExtractionOutcome {
  const nextId = idFactory()
  const warnings: string[] = []
  const claims: Claim[] = []

  const citations = Array.isArray(payload.citations) ? payload.citations : []
  citations.forEach((entry, index) => {
    if (!entry || typeof entry !== 'object') {
      warnings.push(`citations[${index}] is not an object; no claim was extracted`)
      return
    }
    const reference = nonEmptyString(entry.reference)
    const field = `citations[${index}].reference`
    if (!reference) {
      warnings.push(`${field} is empty; no claim was extracted`)
    } else {
      const extracted = citationClaims(reference, field, nextId, 'commentary')
      if (extracted.claims.length === 0) {
        warnings.push(`${field} ("${reference}") is not a parseable verse reference`)
      }
      claims.push(...extracted.claims)
    }
    const note = nonEmptyString(entry.note)
    if (note) {
      claims.push(
        ...commentaryProseClaims(note, `citations[${index}].note`, ctx, nextId, { lexical: false }),
      )
    }
  })

  const pastoral = nonEmptyString(payload.pastoralCommentary)
  if (pastoral) {
    claims.push(...commentaryProseClaims(pastoral, 'pastoralCommentary', ctx, nextId, { lexical: false }))
  }

  const notes = payload.scholarlyNotes
  if (notes && typeof notes === 'object') {
    for (const section of ['lexical', 'discourse', 'theological', 'historical'] as const) {
      const items = Array.isArray(notes[section]) ? notes[section] : []
      items.forEach((item, index) => {
        const text = nonEmptyString(item)
        if (!text) return
        claims.push(
          ...commentaryProseClaims(text, `scholarlyNotes.${section}[${index}]`, ctx, nextId, {
            lexical: section === 'lexical',
          }),
        )
      })
    }
  }

  const applications = Array.isArray(payload.applications) ? payload.applications : []
  applications.forEach((application, index) => {
    if (!application || typeof application !== 'object') return
    for (const property of ['focus', 'guidance'] as const) {
      const text = nonEmptyString(application[property])
      if (!text) continue
      claims.push(
        ...commentaryProseClaims(
          text,
          `applications[${index}].${property}`,
          ctx,
          nextId,
          { lexical: false },
        ),
      )
    }
  })

  const risks = Array.isArray(payload.risks) ? payload.risks : []
  risks.forEach((risk, index) => {
    const text = nonEmptyString(risk)
    if (!text) return
    claims.push(...commentaryProseClaims(text, `risks[${index}]`, ctx, nextId, { lexical: false }))
  })

  return { claims, warnings }
}

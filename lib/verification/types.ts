/**
 * Claim model for runtime AI output verification.
 *
 * The design is in `docs/runtime-ai-verification.md` §3.2. This file implements
 * phase 1 for one surface only: the AIV translation route
 * (`app/api/translation/ai/route.ts`).
 *
 * A claim is a *discrete, named fact* the model asserted. Prose judgements
 * ("this word is theologically central") are deliberately not claims. The
 * design's inventory found 82 response field types across the runtime layer, of
 * which 10 are soundly checkable; this model encodes only those, and marks the
 * rest `unverifiable` rather than inventing a score.
 *
 * The verifier is intentionally narrow. A noisy blocker is worse than no
 * blocker: the repo already measured 0.97% precision on "is this gloss the
 * right sense?" (`scripts/check-glosses.ts:37-43`) and that class must never
 * block. `SENSE` below is therefore always `unverifiable`.
 */

export type Language = 'greek' | 'hebrew' | 'aramaic'

/**
 * Phase 1 covered `aiv`; phase 2 adds `commentary`. Both routes return a
 * `CommentaryDraft`-shaped payload, and the same claim model and oracles apply;
 * only the field paths differ.
 */
export type Surface = 'aiv' | 'commentary'

/**
 * The checkable classes on the AIV surface. `lexical` is split by what was
 * asserted because the oracles differ: a form is settled by the occurrence
 * rows, a Strong's number by the lexicon join, a transliteration only weakly
 * (schemes vary), and a gloss not at all.
 */
export type ClaimClass =
  | 'citation-existence'
  | 'quote-occurrence'
  | 'lexical-form'
  | 'lexical-strongs'
  | 'lexical-lemma'
  | 'lexical-transliteration'
  | 'morphology'
  | 'sense'
  | 'display'

export type Verdict = 'supported' | 'contradicted' | 'unresolved' | 'unverifiable'

/**
 * `sound`  — an existing oracle settles the verdict; a contradiction may block.
 * `weak`   — the check is real but the extraction or the oracle is ambiguous;
 *            a contradiction is annotated, never stripped.
 * `none`   — no oracle exists; the claim is recorded as unverifiable.
 */
export type CheckStrength = 'sound' | 'weak' | 'none'

export type Action = 'keep' | 'annotate' | 'strip' | 'replace' | 'block'

export interface ClaimBase {
  /** Deterministic within a payload: `<field>#<class>:<n>`. */
  id: string
  surface: Surface
  /** JSON path in the AIV payload, e.g. `wordStudies[2].significance`. */
  field: string
  /** The asserted text, kept for the log so a removal can be debugged. */
  text: string
  /** Character span in the field when the claim is rendered prose. */
  span?: [number, number]
}

export interface CitationClaim extends ClaimBase {
  kind: 'citation'
  book: string
  chapter: number
  verse: number
  endVerse?: number
  /** True when the book name is a near miss of a canonical one. */
  bookUnknown?: boolean
  /** The book as written, before near-miss resolution. */
  assertedBook?: string
  /** The canonical book a near miss most likely meant. */
  nearBook?: string
  raw: string
}

export interface QuoteClaim extends ClaimBase {
  kind: 'quote'
  /** The original-language quotation. */
  quote: string
  /** The verse the quote is claimed to come from, or null when unbound. */
  ref: string | null
  /**
   * True when `ref` is known: a citation, the verse under study (the default
   * for an insight or a word-study field), or null when neither is available.
   * An unbound quote is never contradicted; see `QuoteClaim.ref`.
   */
  bound: boolean
  script: 'greek' | 'hebrew'
  /**
   * `aiv-15`. The last verse of a cited range. When the binder settles on
   * "Romans 3:21–26", the quotation may be drawn from any verse of the range,
   * so `aiv-15` searches every verse between `ref` and `endVerse` for the
   * quoted span before deciding anything (see `citationRangeEvidence`).
   */
  endVerse?: number
  /**
   * `aiv-15`. The other citations printed beside the same field, as fallback
   * evidence. The A4 frame rule (`aiv-13`) is about *binding* — which verse a
   * quotation belongs to — and it is right that "… (Matthew 23:4)" inside a
   * sentence about Matthew 11:30 does not move the study-verse quotation. But
   * when the bound verse does not contain the words, a nearby cited verse that
   * does contain them is evidence, and `aiv-15` asks for it rather than
   * reporting the quotation as belonging to an uncited passage.
   */
  candidateRefs?: Array<{ ref: string; endVerse?: number }>
  /**
   * True when the binding is not merely proximity: the citation introduces this
   * very text with a quotation frame ("Romans 3:24 says, …", "John 1:2 reads …")
   * or with no words at all between them ("… Ἐν ἀρχῇ …" (John 1:1)). A framed
   * citation asserts where the words are, so a quotation from another verse can
   * be contradicted; an unframed one — "cf. Luke 14:11" beside a quotation of
   * the study verse — is a cross-reference and cannot (`aiv-5`).
   */
  framed?: boolean
  /**
   * `aiv-12`. How the span is offered. `verbatim` (the default) is a quotation
   * of the verse's own words in order; `paraphrase` is a re-presentation —
   * reordered, compressed, or with a particle dropped — which the prose frames
   * as such ("in effect", "paraphrasing", "words to the effect"). A paraphrase
   * is checked by multiset containment: every word the model printed must occur
   * in the verse, and one absent word still contradicts.
   */
  mode?: 'verbatim' | 'paraphrase'
}

export interface LexicalClaim extends ClaimBase {
  kind: 'lexical'
  /**
   * What the claim asserts about the word. `form` is presence of the written
   * form; `lexeme` (`aiv-12`) is presence of a form of the named *lexeme* — the
   * dictionary form a lexicon files the word under — and is settled by the
   * corpus's own form→entry index, never by a stem comparison. `lemma` is a
   * study's declared lemma field, which is a different statement again.
   */
  asserted: 'form' | 'strongs' | 'lemma' | 'lexeme' | 'transliteration'
  verse: string
  language: Language
  /** The form/lemma the identity is asserted for, when one is named. */
  form?: string
  strongs?: string
  lemma?: string
  transliteration?: string
}

export interface MorphologyClaim extends ClaimBase {
  kind: 'morphology'
  verse: string
  language: Language
  form: string
  strongs?: string
  /**
   * The phrase the note attributes the construction to, when the sentence says
   * "the phrase τὰ κατώτερα μέρη τῆς γῆς is a genitive …" (`aiv-11`). The case
   * belongs to a word inside the phrase, not necessarily to the headword, so
   * the check reads every token of the run. Absent means the note is about
   * `form` alone.
   */
  phrase?: string
  /** A construction id from the shared catalogue, e.g. `greek.tense.aorist`. */
  construction: string
  /** How the note phrased it, e.g. "aorist". */
  assertedLabel: string
}

export interface SenseClaim extends ClaimBase {
  kind: 'sense'
  verse: string
  form?: string
  definition?: string
  domains?: string[]
}

export interface DisplayClaim extends ClaimBase {
  kind: 'display'
  /** Present only when the displayed translation is not a translation. */
  defect?: 'json-echo' | 'prompt-echo' | 'script-echo'
}

export type Claim =
  | CitationClaim
  | QuoteClaim
  | LexicalClaim
  | MorphologyClaim
  | SenseClaim
  | DisplayClaim

export function claimClass(claim: Claim): ClaimClass {
  switch (claim.kind) {
    case 'lexical':
      // `aiv-12`: a lexeme assertion is a statement about which lemma the verse
      // carries, so it is filed under the lemma class the ledger already has —
      // the reader's category is `lemma` either way, and no new class name is
      // invented for the same evidence.
      return (claim.asserted === 'lexeme' ? 'lexical-lemma' : `lexical-${claim.asserted}`) as ClaimClass
    default:
      return claim.kind === 'citation'
        ? 'citation-existence'
        : claim.kind === 'quote'
          ? 'quote-occurrence'
          : claim.kind
  }
}

/**
 * The oracle that produced the verdict. `supplied` is the echo label from §3.2:
 * the evidence was already in the generation prompt, so a correct answer only
 * proves the model repeated its input. Headline precision excludes it.
 */
export type OracleKind = 'verse-counts' | 'occurrences' | 'lexicon' | 'supplied' | 'none'

export interface ClaimResult {
  claim: Claim
  verdict: Verdict
  check: CheckStrength
  oracle: OracleKind
  action: Action
  /** One-line, human-readable reason. Stored in the report, never guessed. */
  evidence: string
  /**
   * For a contradicted lexical claim: the oracle value that should replace the
   * asserted one, when it is unambiguous.
   */
  replacement?: string
}

export interface ClassCounts {
  checked: number
  supported: number
  contradicted: number
  unresolved: number
  unverifiable: number
  /** Claims judged against evidence not present in the generation prompt. */
  independent: number
  /** Claims whose evidence was echoed from the prompt (`oracle: 'supplied'`). */
  echo: number
}

/**
 * A removal that was applied to this row's stored prose by an *earlier*
 * verifier. Since `aiv-6` the verifier never edits prose, so a record here is
 * provenance — the text it names is still missing — and never a removal this
 * pass made. `report.strippedBy` names the version that made them.
 */
export interface StrippedRecord {
  claimId: string
  field: string
  class: ClaimClass
  reason: string
  evidence: string
  /** What was removed, so "the model did not say it" is distinguishable later. */
  removed: string
  /**
   * The verse a removed quotation was checked against, when it was not the verse
   * under study. A re-check must ask the same question the first pass asked.
   */
  ref?: string
  /**
   * Whether a named citation *introduced* the removed quotation (see
   * `QuoteClaim.framed`). Absent means the first pass could not establish it —
   * a record written before `aiv-5` — and a re-check then treats the binding as
   * unresolved rather than re-asserting a contradiction it cannot prove.
   */
  framed?: boolean
}

export interface AnnotationRecord {
  claimId: string
  field: string
  class: ClaimClass
  note: string
  /**
   * How strong the check was. A `sound` contradiction is a settled fact about
   * the source; a `weak` one is an annotation whose oracle is ambiguous
   * (transliteration schemes, morphology attribution) or a historical removal
   * the current rules no longer call a contradiction. The strength is the same
   * `CheckStrength` the verifier already assigns, not a second judgement.
   */
  check?: CheckStrength
  /**
   * True when this record reports a removal an *earlier* verifier made to the
   * stored prose. The text is still missing; the annotation is the reader's
   * only account of it.
   */
  historical?: true
}

/**
 * One assertion the oracle could not settle.
 *
 * `aiv-10`. This is deliberately NOT an `AnnotationRecord`: an annotation is a
 * contradiction, and an unresolved claim is the opposite kind of statement —
 * the verifier has no evidence either way. It is recorded separately so the
 * reader can be told *what* made the payload `partially_verified` without any
 * of it counting as a contradiction or holding a badge. Without it, 303
 * `aiv-9` rows said "partially verified" with nothing named, which is the
 * badge problem this verifier exists to remove.
 *
 * `note` is the verifier's own evidence sentence, stored as data (like an
 * annotation's note) rather than rewritten into UI copy.
 */
export interface UnresolvedRecord {
  claimId: string
  field: string
  class: ClaimClass
  note: string
  check?: CheckStrength
}

/**
 * Whether anything was actually settled. A commentary is mostly persuasive
 * prose; one with no citations and no original-language text must be reported
 * `unverifiable`, never `verified` (design §4.1, §7). `verified` means at least
 * one source-scope claim was settled (supported or contradicted) against an
 * oracle AND the ledger grades the payload `verified` — it does not mean the
 * prose is true.
 *
 * `partial` and `contradicted` exist so the report cannot collapse a ledger
 * distinction the reader can see: `partially_verified` and `contradicted` are
 * never spelled `verified` (multilingual design §5.1).
 */
export type VerificationStatus = 'verified' | 'partial' | 'contradicted' | 'unverifiable' | 'blocked'

export interface VerificationReport {
  verifierVersion: string
  surface: Surface
  origin: 'generated' | 'cache' | 'cache-recheck'
  reference: string
  language: Language
  status: VerificationStatus
  claimsEvaluated: number
  /**
   * How many of `claimsEvaluated` were source-scope claims (a fact about the
   * Hebrew/Greek) rather than `display` or `sense`. The old count said "9
   * claims" for a payload whose only claim was `display`; logs read this one
   * when they mean evidence (multilingual design §5.1).
   */
  sourceClaimsEvaluated?: number
  independent: number
  echo: number
  byClass: Partial<Record<ClaimClass, ClassCounts>>
  /**
   * Removals that were applied to this row's prose by an earlier verifier.
   * From `aiv-6` on the verifier never edits prose, so this list is history,
   * not an action this pass took. It is never emptied on a re-check: the text
   * it names is still missing, and erasing the record would hide that.
   */
  stripped: StrippedRecord[]
  /**
   * The verifier version that made the removals in `stripped`. Present only
   * when that list is non-empty; `aiv-6` never adds to it.
   */
  strippedBy?: string
  annotations: AnnotationRecord[]
  /**
   * Assertions the oracle could not settle (`aiv-10`). They are not
   * contradictions and never hold a badge; they are recorded so a
   * `partially_verified` row can name what is unresolved instead of showing a
   * vague badge. Absent when there are none.
   */
  unresolvedClaims?: UnresolvedRecord[]
  /**
   * Set when a claim class was contradicted with `action: 'block'`. The route
   * turns this into a controlled failure response; it never displays the
   * payload.
   */
  blocked?: { claimId: string; reason: string; evidence: string }
  /** Infrastructure problems (oracle unavailable), never claim verdicts. */
  warnings: string[]
  /**
   * The reader-facing decomposition of what the verifier actually settled.
   * Optional because reports written before this ledger existed are still in
   * `cached_translations.metadata.verification`; `ledgerFromReport` derives a
   * grade from the fields such a report does contain rather than inventing
   * counts.
   */
  ledger?: VerificationLedger
}

/**
 * The honest replacement for a "confidence percentage".
 *
 * `verified` means every assertion the oracle could settle matched, and there
 * were enough of them to be meaningful. It does NOT mean the English rendering
 * or the theological notes are correct; those remain `unverifiable`.
 * `unverified` means nothing was checked, which is a different (and weaker)
 * claim than `partially_verified`; never merge the two.
 */
export type VerificationGrade = 'verified' | 'partially_verified' | 'unverified' | 'contradicted'

/**
 * The ledger's categories are coarser than `ClaimClass` on purpose: a reader
 * needs to know what kind of fact was checked, not the verifier's field paths.
 * Original text and quotations share one category because both assert that a
 * written form is present in the source.
 */
export type LedgerCategory = 'originalText' | 'strongs' | 'lemma' | 'morphology' | 'transliteration'

/**
 * One contradicted claim, in the reader's hands.
 *
 * `note` is the verifier's own evidence sentence. It is data, not UI copy: it
 * names the text and the oracle reading, and is deliberately not rewritten for
 * display. `strength` distinguishes a settled contradiction from a weak
 * (annotate-only) check; `historical` marks a removal an earlier verifier made,
 * whose text is still missing from the stored prose.
 */
export interface LedgerAnnotation {
  field: string
  class: ClaimClass
  note: string
  strength: 'sound' | 'weak'
  historical?: true
}

/**
 * One assertion the oracle could not settle, in the reader's hands (`aiv-10`).
 *
 * The sibling of `LedgerAnnotation`: an annotation says "this contradicts the
 * source", this says "the source could not settle this". Keeping them apart is
 * the point — a payload with unresolved claims is `partially_verified`, not
 * `contradicted`, and the reader must be able to see which is which.
 */
export interface LedgerUnresolved {
  field: string
  class: ClaimClass
  note: string
  strength: 'sound' | 'weak'
}

export interface LedgerCount {
  /**
   * Assertions the oracle actually settled (supported or contradicted). An
   * `unresolved` claim is counted separately: the oracle had no evidence, so
   * calling it "checked" would overstate the denominator.
   */
  checked: number
  /** Assertions the oracle confirmed. `checked - matched` failed or was weak. */
  matched: number
  /**
   * Assertions in this category the oracle could not settle (`aiv-10`). Held
   * per category so a stored report without per-claim detail can still say
   * *which kind* of claim kept the payload `partially_verified`. Optional
   * because a ledger written before `aiv-10` carries only the total.
   */
  unresolved?: number
  /**
   * `weak` checks (transliteration, morphology attribution) annotate but never
   * strip; they cannot carry a `verified` grade on their own.
   */
  strength: 'sound' | 'weak'
}

export interface VerificationLedger {
  version: 1
  grade: VerificationGrade
  categories: Record<LedgerCategory, LedgerCount>
  checked: number
  matched: number
  /** Claims the oracle could not settle; never counted as matched. */
  unresolved: number
  /**
   * Claims the rules contradicted and the payload still contains, one per
   * annotation. From `aiv-6` the verifier annotates instead of editing prose,
   * so this list is the reader's account of *which* prose is contradicted and
   * why. Absent (or empty) when nothing was annotated.
   */
  annotations?: LedgerAnnotation[]
  /**
   * Assertions the oracle could not settle (`aiv-10`), one per claim, with the
   * verifier's own evidence. They explain a `partially_verified` grade without
   * asserting anything is wrong: the reader sees *which* claim could not be
   * checked and why. Never counted as contradictions and never part of
   * `unresolved` arithmetic twice. Absent when nothing was left unsettled.
   */
  unresolvedClaims?: LedgerUnresolved[]
  /**
   * Assertions with no oracle at all. `rendering` is the English translation
   * (0 or 1); `insights` counts insight prose items; `senses` counts word-study
   * glosses and semantic domains. These are human judgement, not machine fact.
   */
  unverifiable: {
    rendering: number
    insights: number
    senses: number
    total: number
  }
  /** Token rows the oracle returned for the verse under study. */
  oracleRows: number
  /** The denominator below which a payload cannot grade `verified`. */
  minimumChecked: number
  /**
   * Removals an earlier verifier made that the current rules no longer call a
   * contradiction. The text is not restored; the count keeps the grade at
   * `partially_verified` so a payload that lost content is never spelled
   * `verified`. Absent when zero.
   */
  retired?: number
}

export interface VerseToken {
  /** 1-based order in the verse, when the source provides one. */
  position?: number
  form: string
  lemma?: string | null
  strongs?: string | null
  transliteration?: string | null
  /** Source morphology string: TAGNT `V-IAI-3S`, morphhb `HVqp3ms`. */
  morph?: string | null
  definition?: string | null
  domains?: string[]
}

export interface VerseEvidence {
  reference: string
  book: string
  chapter: number
  verse: number
  language: Language
  /**
   * The evidence is not exactly the cited English verse. `partial` means a
   * verse boundary falls inside the stored verse (2 Corinthians 13:13 is the
   * tail of stored 13:12); `combined` means the English verse prints more than
   * one stored verse (3 John 1:14 is stored 1:14 + 1:15). Verification must not
   * treat either as a complete one-to-one coordinate, or a quote from the
   * neighbour would be confirmed against text the citation does not name.
   */
  combined?: true
  partial?: true
  tokens: VerseToken[]
}

/** The narrow read-only view the verifier needs. Implemented over Supabase at
 *  runtime and over a recorded snapshot in tests. */
export interface Oracle {
  verse(book: string, chapter: number, verse: number, language: Language): Promise<VerseEvidence | null>
  chapterLastVerse(book: string, chapter: number, language: Language): Promise<number | null>
  /**
   * `aiv-12`. Which entry the corpus's occurrence index files a written form
   * under.
   *
   * This is the evidence a lexeme claim needs: a verse prints `ἁγίους` and the
   * model names the lexicon's citation form `ἅγιοι`; the corpus files both
   * under G40, so the assertion is about the word the verse carries. It is
   * deliberately a lookup and not a comparison — a form the corpus files under
   * nothing (a misspelling such as `τίθειται` for `τέθειται`) cannot be
   * resolved, and a form filed under more than one entry is ambiguous.
   *
   * Optional: an oracle without it leaves a lexeme claim settled only by the
   * tokens already in hand, which is the `aiv-11` reading of the same claim.
   */
  lemmatise?(forms: string[], language: Language): Promise<LemmaLookup[]>
}

/** One row of the corpus's form→entry index (`aiv-12`). */
export interface LemmaLookup {
  /** The form as asserted, before normalisation. */
  form: string
  strongs?: string | null
  lemma?: string | null
  /** Occurrence rows the corpus has for this written form; 0 when absent. */
  occurrences?: number
}

export interface NormalizedAivPayload {
  translation: string
  insights?: unknown
  wordStudies?: unknown
  /**
   * v2 structured claims (`aiv-claim-v2`, multilingual design §3.2). The key's
   * presence is part of the contract: a payload that declares v2 but omits it
   * is a contract failure, while `claims: []` is a model that declined to make
   * a checkable assertion and grades `unverifiable`, not `verified`.
   */
  claims?: unknown
  /** Declared payload schema. `aiv-claim-v2` requires `claims`. */
  schema?: string
  /** Full BCP-47 output language the payload declares, when it declares one. */
  outputLanguage?: string
}

/** What `verifyAivTranslation` hands back to the route. */
export interface AivVerificationOutcome {
  report: VerificationReport
  payload: NormalizedAivPayload
  /** Per-claim verdicts. The route logs contradictions; the harness scores them. */
  results: ClaimResult[]
}

/**
 * The narrow view of `CommentaryDraft` (`lib/types/commentary.ts:49-56`) the
 * verifier needs. It is structural, so both commentary routes can pass their
 * draft without a cast, and the verifier does not import the service layer.
 */
export interface NormalizedCommentaryPayload {
  pastoralCommentary: string
  scholarlyNotes?: {
    lexical?: string[]
    discourse?: string[]
    theological?: string[]
    historical?: string[]
  }
  applications?: Array<{ audience?: string; focus?: string; guidance?: string }>
  citations?: Array<{ reference?: string; category?: string; note?: string }>
  risks?: string[]
}

export interface CommentaryVerificationOutcome {
  report: VerificationReport
  payload: NormalizedCommentaryPayload
  results: ClaimResult[]
}

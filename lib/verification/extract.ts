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
import { formsMatch, scriptSpans, tokensForScript, type Script, type ScriptSpan } from './quote'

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
  String.raw`(?:^|[^\p{L}\p{N}])(?:rather\s+than|instead\s+of|in\s+contrast(?:\s+to)?|as\s+opposed\s+to|chosen\s+over|preferred\s+over|distinct\s+from|not(?!\s+only\b)|οὐ[κχ]?)[\s(\[{"'“‘-]*$`,
  'iu',
)

/**
 * `aiv-13`. "contrast X" names X as the word the verse does NOT use: Ephesians
 * 4:24 writes "freshness rather than mere recency (contrast νέος, neos)". The
 * marker must end immediately before the span (only a bracket or space
 * between), which is what "contrast" does when it introduces the denied word;
 * "the contrast between X and Y" is a different sentence shape and keeps its
 * claims.
 */
const CONTRAST_LABEL = /(?:^|[^\p{L}\p{N}])(?:by\s+)?contrast\s+(?:with\s+)?[([]?\s*$/iu

/**
 * `aiv-11`: the strict frame only matched when the marker ended immediately
 * before the word. Real prose puts the English gloss of the denied word
 * between them — "not merely the sanctuary (ναός)", "distinct from Hellenistic
 * ἔρως" — so the word was extracted as a presence claim and contradicted.
 *
 * Two shapes are admitted, both deliberately narrow. A parenthetical gloss may
 * hold up to four English words ("not merely the inner sanctuary"); a bare
 * gloss may hold up to two. Neither may cross a comma or hold a second
 * original-language word: a list member is handled by `namesContrastedWord`'s
 * continuation rule, not by this frame. The caps matter in the other
 * direction — "it is not immediately clear that the sanctuary (ναός) is meant"
 * is a five-word gap and keeps its claim, so the frame cannot silently swallow
 * an assertion.
 *
 * `aiv-13` admits two more shapes, both of which the audit of the 2026-11-17
 * warm found grading correct prose as false:
 *
 *  - "rather than the more common 'anger' (ὀργή)", "rather than the more common
 *    ברית" — the comparison marker itself carries the denial, so "the more
 *    common" is part of the marker rather than part of the gap;
 *  - a quoted English gloss in the gap ("not merely 'clock time' (χρόνος)").
 *    The quote characters belong to the gloss, not to the word, so they cannot
 *    widen the window: the word count is unchanged.
 *
 * "not only" is excluded from both frames: it affirms the word that follows,
 * so suppressing it would hide a real presence claim. "not … but" likewise
 * leaves the word after "but" checked.
 */
const ENGLISH_GAP = String.raw`(?:\s+['"“‘]?[A-Za-z][A-Za-z'’-]*){0,4}`
const CONTRAST_MARKER = String.raw`(?:^|[^\p{L}\p{N}])(?:rather\s+than|instead\s+of|in\s+contrast(?:\s+to)?|as\s+opposed\s+to|opposed\s+to|chosen\s+over|preferred\s+over|distinct\s+from|distinguish(?:ed|es|ing)?\b[^.;,]{0,40}?\bfrom|(?:(?:the|a)\s+)?more\s+common|not(?!\s+only\b))`
const CONTRAST_GLOSS_FRAME = new RegExp(
  CONTRAST_MARKER + String.raw`(?:\s+[A-Za-z][A-Za-z'’-]*){0,2}\s*$`,
  'iu',
)
const CONTRAST_PAREN_FRAME = new RegExp(
  CONTRAST_MARKER + ENGLISH_GAP + String.raw`\s*[([]\s*$`,
  'iu',
)

/** A list continued after a denied word: "… υἱοί (sons) or παῖδες". */
const DENIED_LIST_CONNECTOR = /^[\s,]*(?:\([^)]{0,40}\)[\s,]*)?(?:or|nor)\b[\s,]*$/i
const DENIED_COMMA_CONNECTOR = /^[\s,]*,[\s,]*$/

/**
 * `aiv-11`: frames that name a word in order to say the verse does NOT use it,
 * or that it is not the text being quoted. Each is narrow enough to read as a
 * denial on its own:
 *
 *  - "some manuscripts read Ἰησοῦς" (a textual variant is not the edition);
 *  - "without an explicit δέ", "here only μέν" (the model says it is absent);
 *  - "implied in ἀνέβη", "γέγραπται language implied by ἔγραψεν";
 *  - "in the preceding verse", "in v.8", "vv.17-19", "the earlier command",
 *    "following in v. 23", "in verse 8", "in verses 8-9" (the word is scoped to
 *    another verse, not this one).
 *
 * Suppressing the claim is the only safe outcome: the model did not assert
 * presence here, and a wrong verse binding must not become a contradiction.
 */
const VARIANT_BEFORE =
  /(?:(?:some|other|several|a\s+few)\s+(?:ancient\s+)?(?:versions?|witnesses|manuscripts?)\s+(?:read|reads|have|omit|add)|textual\s+variant|the\s+variant)\b[^.;,]{0,40}$|textual\s+variant\b[^.;]{0,80}$/iu
const ABSENCE_BEFORE =
  /(?:without\s+(?:an?\s+)?explicit|no\s+explicit|there\s+is\s+no|not\s+(?:directly\s+)?in\s+this\s+verse|absent\s+from\s+this\s+verse|omits?|does\s+not\s+use|never\s+uses|not\s+explicit\s+in\s+the\s+(?:greek|hebrew|aramaic|source|original)\s+text)\b[^.;,]{0,40}$/iu
const ABSENCE_AFTER =
  /^[^.;]{0,80}\b(?:is\s+absent|does\s+not\s+(?:occur|appear)|is\s+not\s+(?:present|in\s+this\s+verse)|not\s+in\s+this\s+verse|not\s+here)\b/iu
const IMPLIED_BEFORE =
  /(?:implied\s+(?:in|by|from)|implicit\s+in|language\s+implied\s+by)\b[^.;,]{0,40}$/iu
const IMPLIED_AFTER = /^[^.;]{0,40}\b(?:implied\s+(?:in|by)|is\s+implied|language\s+implied\s+by|implied)\b/iu
const OTHER_VERSE_BEFORE =
  /(?:^|[^\p{L}\p{N}])(?:(?:(?:in|with|to|from|of)\s+)?the\s+(?:preceding|previous|following|next|surrounding)\s+verses?(?:['’]s)?|(?:in\s+)?v{1,2}\.?\s*\d+|the\s+earlier\s+[A-Za-z][A-Za-z'’-]*|following\s+in\s+v(?:erse)?\.?\s*\d+)\b[^.;]{0,60}$/iu
/**
 * `aiv-20`. The scope phrase the settled verifier accepted only in its
 * abbreviated form. "the vine (גֶּפֶן) in verse 8" was graded against the study
 * verse because `OTHER_VERSE_AFTER` knew `in v.8`, `v.8`, `vv.8-9` and
 * `following in verse 8` but not the spelled-out `in verse 8` after the span.
 * The spelled-out form is added next to the abbreviated ones, in the same
 * after-span position and with the same digit grammar; a bare `verse 8`, a
 * bare number, or the word "verse" elsewhere in the sentence is still not a
 * marker. Like every other frame here it can only withhold a claim.
 */
const OTHER_VERSE_AFTER =
  /^[^.;]{0,60}\b(?:(?:in|of|from)\s+the\s+(?:preceding|previous|following|next|surrounding)\s+verses?|in\s+the\s+(?:preceding|previous|following|next)\s*(?=[),;.]|$)|in\s+the\s+parallel\s+(?:accounts?|passages?|gospels?)|in\s+(?:the\s+)?(?:later|former|earlier|other)\s+(?:prophets|books|passages|letters|gospels|writings)|in\s+v{1,2}\.?\s*\d+|in\s+verses?\s*\d+(?:\s*[-–]\s*\d+)?|v{1,2}\.\s*\d+|following\s+in\s+v(?:erse)?\.?\s*\d+)\b/iu

/**
 * `aiv-13`. Frames that name a span as a *repetition* — the construction itself,
 * not a quotation: "the repetition of 'gift' (נָשֹׂא נִשָּׂא)", "The doubled
 * 'heavens of heavens' (שְׁמֵי שְׁמֵי)", "two parallel expressions: … and 'bound
 * a binding obligation' (אָסַר אִסָּר)". A Hebrew infinitive absolute or cognate
 * accusative prints the root twice where the verse writes one inflected form,
 * so the label describes the form rather than claiming the verse's spelling.
 * Demanding a contiguous match would contradict prose that is correct.
 */
const REPETITION_BEFORE =
  /(?:repetition\s+of|repetiti(?:on|ve)\b|repeated\s+(?:use\s+of|form\s+of|word)|repeats?\b|doubl(?:ed|ing)\b|parallel\s+expressions?|cognate\s+accusative)\b[^.;]{0,70}$/iu

function namesRepetition(text: string, start: number): boolean {
  return REPETITION_BEFORE.test(text.slice(Math.max(0, start - 140), start))
}

/** How much text before a span may hold a denial or scope marker. */
const DENIAL_WINDOW = 120

/** How much text before a span may hold the frame's marker. */
const CONTRAST_WINDOW = 48

/**
 * Frames that name a word as a *part of* another word rather than as a word the
 * verse contains: "συνωμοσία (from σύν + ὀμνύω)", "καταβραβεύω … is a compound
 * of κατά and βραβεύω", "the Septuagint employs the cognate ἱλάσκεσθαι",
 * "Tryphaena … derived from τρυφή". The compound's components are not asserted
 * to occur, and neither is a cognate named to explain one. `aiv-6` read each as
 * a presence claim, so 14 correct notes in the 309 rows regenerated by the
 * default-policy repair were graded `lexical-form` contradictions although the
 * prose was explaining a word the verse *does* have.
 *
 * Conservative by construction, like the contrast frame: the marker must sit in
 * the same sentence and immediately before the span (only a gloss, a conjunction
 * or an opening bracket between), and only word-formation markers count. "The
 * passage combines δικαιοσύνη and εἰρήνη" is deliberately NOT a marker — that
 * sentence can name two words the verse is claimed to contain, so its spans are
 * still checked. `aiv-18` adds a *narrower* etymology frame
 * (`namesEtymologyComponent`) that requires the same sentence to name a
 * compound or hapax headword; it is not this marker widened.
 */
const DERIVATION_FRAME = new RegExp(
  String.raw`(?:^|[^\p{L}\p{N}])(?:derived?\s+from|derives?\s+from|compound(?:ed|ing)?(?:\s+intensive)?\s+(?:of|from|with)|cognate(?:\s+(?:noun|verb|adjective))?|(?:from\s+)?the\s+(?:same\s+)?root|carries?\s+the\s+root|same\s+root\s+as|root\s+of|rooted\s+in|built\s+on|diminutive\s+of|feminine\s+of)\b[\s\S]{0,60}$`,
  'iu',
)

/**
 * `aiv-13`. "from X" is a derivation when it is written as an aside: "(from
 * θύω, 'to breathe hard')", "(χαρίζομαι, from χάρις 'grace')", "(פָרִים from
 * פְּרִי)". The word named is the ancestor, not a word of the verse. The
 * bracket, comma or preceding original-language word is what makes it an
 * aside: "translated from Hebrew (רוּחַ קָדִים)" names the verse's own text and
 * keeps its claim, and so does any "from" with no aside punctuation before it.
 * An English word before "from" is deliberately not enough — "comes from",
 * "differs from" and "apart from" are ordinary prose, not derivation.
 */
const DERIVATION_ASIDE =
  /(?:[([]|,|[\p{Script=Hebrew}\p{Script=Greek}])\s*from\s*$/iu

/** How much text before a span may hold the derivation marker. */
const DERIVATION_WINDOW = 90

/**
 * `aiv-13`. Frames that name a word as a lexical *concept*, or as the reading
 * of another tradition, rather than as a word of this verse:
 *
 *  - "the Masoretic pointing … with the vowels of אֱלֹהִים" (a qere/vowel note);
 *  - "echoes the Septuagint's … 'good' (καλός)" (the LXX's wording);
 *  - "the repeated use of μαρτυρέω/μαρτυρία (testify/testimony)" (a lexical
 *    field named for its meaning);
 *  - "ὅσιος denotes devoted piety" (a cognate being glossed, not quoted).
 *
 * Each is narrow: the qere frame needs the vowel/pointing phrase, the LXX frame
 * needs the model's own bracket, the field frame needs "use of", and the gloss
 * frame needs `denotes|means|signifies` immediately after the word.
 */
const CONCEPT_BEFORE =
  /(?:vowels?\s+of|pointed\s+(?:as|with\s+the\s+vowels?\s+of)|qere|ketiv|read\s+as|(?:repeated|repetition\s+of\s+the)\s+(?:use|usage)\s+of|(?:concept|idea|notion|ideal|virtue)\s+of\s+(?:the\s+)?|(?:wordplay|pun)\s+on\b[^.;]{0,40}|prefixed\s+|negating\s+|which\s+would\s+be\s*)['"“‘(]?\s*$/iu
const SEPTUAGINT_BEFORE = /(?:Septuagint|LXX)(?:['’]s)?\b[^.;]{0,70}$/iu
const GLOSS_AFTER = /^\s*(?:denotes|means|signifies|is\s+the\s+(?:adjective|noun|verb|cognate)\s+of)\b/iu

/**
 * `aiv-18`. A citation marker in front of the word scopes it to the verse it
 * names: "(cf. 11:28, δοκιμαζέτω)", "(cf. 11:32, παιδευόμεθα)". The model is
 * not saying the study verse writes the form; it is pointing at another verse.
 * The marker is explicit (`cf.` / `compare`), carries a chapter:verse, and sits
 * in the same clause immediately before the span. It only withholds a claim:
 * nothing here can make a word `supported`, and a `cf.` in a different clause
 * leaves the word checked.
 *
 * The raw window, not `clauseBefore`, is used because `clauseBefore` cuts at
 * the full stop inside "cf.".
 */
const CF_REFERENCE_BEFORE =
  /(?:\bcf\.|\bcompare)\s+(?:(?:[1-3]\s*)?[A-Z][A-Za-z]+\.?\s+)?\d+:\d+(?:\s*[-–]\s*\d+)?\s*[,:]?\s*$/iu

/**
 * `aiv-18`. A concept or theme label names the idea a word carries, not the
 * word the verse prints: "the civic ideal of concord (συμφωνία)", "the theme
 * of testimony (μαρτυρία)". The older `CONCEPT_BEFORE` required the label to
 * touch the span; these models put an English gloss between the marker and the
 * bracket, so the marker is allowed to cross at most three gloss words. The
 * label remains explicit — a bare apposition ("the household (οἶκος)") is not
 * a concept frame and keeps its claim.
 */
const CONCEPT_GLOSS_BEFORE =
  /(?:concept|idea|notion|ideal|virtue|theme|category)\s+of\s+(?:the\s+)?(?:[A-Za-z][A-Za-z'’-]*\s+){0,3}[([]\s*$|status\s+as\s+(?:a|an)\s+(?:[A-Za-z][A-Za-z'’-]*\s+){0,3}[([]\s*$/iu

/**
 * `aiv-18`. The same label written after the word: "κοινός ('common') was a
 * technical term for..." An explicit "is/was a technical term|concept|label"
 * predicate marks the word as the name of an idea, not a token of this verse.
 * The predicate itself is required, so a bare parenthetical gloss is not a
 * frame.
 */
const CONCEPT_LABEL_AFTER =
  /^\s*\([^)]{0,40}\)\s*(?:is|was)\s+(?:a|an)\s+(?:technical\s+term|concept|idea|label)\b/iu

/**
 * `aiv-18`. The standard-formula label: "the Greek epistolary salutation
 * (χαίρειν)", "the conventional χαίρειν ('greetings')". The word is named as
 * the convention a writer transformed, not as the verse's own word. Both the
 * label and the bracket/quote are required, so "the greeting" on its own is
 * not a frame.
 */
const GREETING_LABEL_BEFORE = /(?:greeting|salutation|conventional)\s*['"“”‘’(\[]?\s*$/iu

/**
 * `aiv-18`. A grammatical label names the verse's own word by its parse or
 * function: "the comparative use of מִן", "the infinitive construct of נָשָׂא",
 * "וַיַּנַּח (Hiphil of נוּחַ)". The label is a statement about the word's
 * morphology, not a claim that the citation form is written in the verse.
 * Hebrew binyanim and the infinitive-construct formula are a closed set; the
 * comparative-use formula is the model's own words.
 */
const GRAMMATICAL_LABEL_BEFORE =
  /(?:comparative\s+use\s+of|infinitive\s+construct\s+of|(?:qal|niphal|niph\W?al|piel|pual|hiphil|hophal|hithpael|hitpael|hithpolel|polel|polal|poel|pilpel)\s+of)\s*['"“”‘’(\[]?\s*$/iu

/**
 * `aiv-18`. Etymology components, read only when the same sentence explicitly
 * frames the headword as a compound or hapax. The `aiv-6` decision stands for
 * the bare shapes ("The passage combines δικαιοσύνη and εἰρήνη", "intensifying
 * πλεονάζω with ὑπέρ") — they may name two words the verse claims. This frame
 * is narrower: the sentence must name a Greek/Hebrew headword in a lexical
 * category ("the verb πειθαρχεῖν (peitharchein)") or call it a compound/hapax,
 * and the span must follow an explicit component marker ("combines",
 * "combining", "intensifying", "intensive prefix", "strengthens", or a
 * with/and continuation of that list). It only withholds.
 */
const ETYMOLOGY_SUBJECT =
  /\bcompound\s+(?:verb|noun|adjective|word)\b|\b(?:verb|noun|adjective|word)\s+[\p{Script=Greek}\p{Script=Hebrew}]+\s*\([^)]{0,80}\)|\bha?pax\s+legomenon\b|\bintensive\s+prefix\b/iu
const ETYMOLOGY_COMPONENT =
  /(?:combines?|combining|intensifying|intensive\s+prefix|strengthens)\b[^.;]{0,55}$/iu
const ETYMOLOGY_LIST_CONTINUATION = /(?:\bwith|\band)\b[^.;]{0,55}$/iu

function namesEtymologyComponent(text: string, span: { start: number }): boolean {
  // 240 characters reaches the headword in the longest live sentence ("The
  // compound verb κατεκληρονόμησεν … combines 'down' (κατά) with 'lot'
  // (κλῆρος) and 'give' (δίδωμι)") without crossing a sentence boundary.
  const before = clauseBefore(text, span.start, 240)
  if (!ETYMOLOGY_SUBJECT.test(before)) return false
  if (ETYMOLOGY_COMPONENT.test(before)) return true
  // A with/and continuation is only a component when the sentence already
  // uses a combining/intensifying marker; "the verb X is used with δικαιοσύνη"
  // therefore keeps its claim.
  return /\b(?:combines?|combining|intensifying)\b/iu.test(before) && ETYMOLOGY_LIST_CONTINUATION.test(before)
}

/**
 * `aiv-12`. Frames that cite a word as a *lexeme* — the dictionary form a
 * lexicon files it under — rather than as a written form of this verse.
 *
 * "the verb ἀγαπάω", "the adjective λογικός (logikos)", "the 'word' (λόγος)"
 * name the entry the writer is talking about. The verse may print an inflected
 * form of it (ἀγαπήσει, λογικόν, λόγου), and the assertion is still true —
 * settling it needs the corpus's own filing, which is what the lexeme check
 * reads. The frame is the model's own wording: a lexical category immediately
 * before the word, optionally with a quoted label or an opening bracket between
 * ("the 'word' (").
 *
 * Deliberately not a marker: a bare word, a citation in brackets, or any word at
 * all in a sentence that happens to contain "verb" further away. Those stay
 * form claims, and a form claim is still settled by the written form.
 */
const LEXEME_FRAME =
  /(?:^|[^\p{L}\p{N}])(?:the\s+)?(?:verb|noun|adjective|adverb|participle|preposition|conjunction|particle|pronoun|article|numeral|term|lexeme|word)\s*['"“”‘’(\[]?\s*$/iu

/** How much text before a span may hold the lexical-category marker. */
const LEXEME_WINDOW = 40

/**
 * `aiv-12`. Frames that offer a quotation as a re-presentation rather than as
 * the verse's own words: "in effect, …", "paraphrasing the verse, …", "words to
 * the effect of …", "condensed: …". The claim is then about which words were
 * used, not about their order or about the particles between them.
 *
 * This is a classification, not a relaxation: the paraphrase check still
 * requires every printed word to occur in the verse.
 */
const PARAPHRASE_FRAME =
  /\b(?:paraphras\w*|re-?phras\w*|in\s+effect|essentially|roughly|approximately|words\s+to\s+the\s+effect|condens\w*|compress\w*|abbreviat\w*|reorder\w*)\b[^.!?]{0,40}$/iu

/** How much text before a span may hold the paraphrase marker. */
const PARAPHRASE_WINDOW = 90

/** Does the prose introduce this span as a lexeme citation? */
function namesLexeme(text: string, span: { start: number }): boolean {
  return LEXEME_FRAME.test(text.slice(Math.max(0, span.start - LEXEME_WINDOW), span.start))
}

/** Does the prose offer this span as a paraphrase rather than a quotation? */
function isParaphrase(text: string, span: { start: number }): boolean {
  return PARAPHRASE_FRAME.test(text.slice(Math.max(0, span.start - PARAPHRASE_WINDOW), span.start))
}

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

/** The text since the last sentence boundary, bounded by `limit`. */
function clauseBefore(text: string, start: number, limit: number): string {
  const before = text.slice(Math.max(0, start - limit), start)
  const boundary = Math.max(
    before.lastIndexOf('. '),
    before.lastIndexOf(';'),
    before.lastIndexOf('! '),
    before.lastIndexOf('? '),
    before.lastIndexOf('\n'),
  )
  return before.slice(boundary + 1)
}

function namesContrastedWord(text: string, start: number, depth = 0): boolean {
  if (depth > 8) return false
  const before = clauseBefore(text, start, DENIAL_WINDOW)
  if (CONTRAST_FRAME.test(before.slice(-CONTRAST_WINDOW))) return true
  if (CONTRAST_LABEL.test(before.slice(-CONTRAST_WINDOW))) return true
  if (CONTRAST_GLOSS_FRAME.test(before) || CONTRAST_PAREN_FRAME.test(before)) return true
  // A list continuation after a denied word: "rather than υἱοί (sons) or
  // παῖδες". The comma form is included because a model may write
  // "not ἔρως, φιλία"; "and"/"but" deliberately are not, because "not only A
  // but also B" and "not A and B" affirm something about B.
  const previous = scriptSpans(text.slice(0, start)).at(-1)
  if (!previous) return false
  const connector = text.slice(previous.end, start)
  if (!DENIED_LIST_CONNECTOR.test(connector) && !DENIED_COMMA_CONNECTOR.test(connector)) return false
  return namesContrastedWord(text, previous.start, depth + 1)
}

/**
 * True when the span is named as a component, cognate or derivative of another
 * word. A "+" join between two Greek spans is the model's own composition
 * notation ("σύν + ὀμνύω"), so both sides are constituents by definition.
 *
 * `aiv-11` adds the following forms: "the διά prefix", "the noun ἀποστασία
 * (apostasy) derives", "the repetition of 'with' (σύν) in both verbs". The
 * marker follows the word, so a before-only check missed the component.
 */
function namesDerivationComponent(text: string, span: { start: number; end: number }): boolean {
  const near = text.slice(Math.max(0, span.start - 3), Math.min(text.length, span.end + 3))
  if (near.includes('+')) return true
  const before = text.slice(Math.max(0, span.start - DERIVATION_WINDOW), span.start)
  // Never cross a sentence boundary: "… is a compound. The verb λόγος …" must
  // keep its claim.
  const boundary = Math.max(
    before.lastIndexOf('. '),
    before.lastIndexOf(';'),
    before.lastIndexOf('! '),
    before.lastIndexOf('? '),
  )
  const clause = before.slice(boundary + 1)
  if (DERIVATION_FRAME.test(clause)) return true
  if (DERIVATION_ASIDE.test(clause.slice(-24))) return true
  const after = text.slice(span.end, Math.min(text.length, span.end + 64))
  return (
    /^[^.;]{0,40}\b(?:is\s+a\s+prefix|prefix|in\s+both\s+verbs|derives?|is\s+the\s+same\s+root)\b/iu.test(after)
  )
}

/**
 * `aiv-13`. Hebrew morphemes that are not words: a bare clitic, a pronominal
 * suffix, or a letter named as a letter.
 *
 * The prose of the 2026-11-17 warm writes "the preposition בְּ", "the suffix
 * 'his' (‑ו)", "the infinitive construct with ל", "this line begins with ב
 * (beth)", and the model's own morpheme notation `וְ/שַׁלּוּם`. `scriptSpans`
 * returns the morpheme as a one-token span, and the single-token branch read
 * it as a presence claim about a word. It is not one: a one-consonant Hebrew
 * span cannot be a word (every such token is a prefix), and a closed set of
 * two-consonant bound forms covers the pronominal suffixes.
 *
 * Greek is untouched: Greek prepositions and particles are written as separate
 * words, and "the preposition ἐν" is a real presence claim.
 */
const HEBREW_BOUND_FORMS = new Set(['ני', 'נו', 'כם', 'כנה', 'מו'])
const MORPHEME_CATEGORY =
  /(?:preposition|prefix|suffix|particle|letter|consonant|comparative|mater|matres|infinit(?:ive)?\s+construct\s+with|definite\s+article|direct[- ]object\s+marker)\s*['"“”‘’(\-–—]?\s*$/iu

/** Is this one written item a bound morpheme rather than a word? */
function isMorphemeToken(script: Script | null, text: string): boolean {
  if (script !== 'hebrew') return false
  const tokens = tokensForScript('hebrew', text)
  if (tokens.length !== 1) return false
  return tokens[0].length <= 1 || HEBREW_BOUND_FORMS.has(tokens[0])
}

function isBoundMorpheme(text: string, span: ScriptSpan): boolean {
  if (span.script !== 'hebrew') return false
  if (isMorphemeToken(span.script, span.text)) return true
  const before = text[span.start - 1] ?? ''
  const after = text[span.end] ?? ''
  if (before === '/' || before === '-' || before === '‑' || after === '/' || after === '-') return true
  return MORPHEME_CATEGORY.test(text.slice(Math.max(0, span.start - 48), span.start))
}

/**
 * `aiv-11`: the word is named to deny it, to report another verse, to record a
 * textual variant, or to say its meaning is implied rather than written. No
 * presence claim was made, so none is extracted.
 */
function namesDeniedOrElsewhere(text: string, span: { start: number; end: number }): boolean {
  if (namesRepetition(text, span.start)) return true
  if (namesContrastedWord(text, span.start)) return true
  if (namesDerivationComponent(text, span)) return true
  if (namesEtymologyComponent(text, span)) return true
  const before = clauseBefore(text, span.start, DENIAL_WINDOW)
  const rawBefore = text.slice(Math.max(0, span.start - DENIAL_WINDOW), span.start)
  if (
    VARIANT_BEFORE.test(before) ||
    ABSENCE_BEFORE.test(before) ||
    IMPLIED_BEFORE.test(before) ||
    CONCEPT_BEFORE.test(before) ||
    CONCEPT_GLOSS_BEFORE.test(before) ||
    GREETING_LABEL_BEFORE.test(before) ||
    GRAMMATICAL_LABEL_BEFORE.test(before) ||
    CF_REFERENCE_BEFORE.test(rawBefore) ||
    OTHER_VERSE_BEFORE.test(rawBefore)
  ) {
    return true
  }
  // The Septuagint frame needs the model's own bracket (or "reads/renders"
  // after the tradition's name), so a bare "like the Septuagint, λόγος" keeps
  // its claim.
  const inBracket = '(['.includes(text[span.start - 1] ?? '')
  if (inBracket && SEPTUAGINT_BEFORE.test(before)) return true
  const after = text.slice(span.end, Math.min(text.length, span.end + 80))
  if (ABSENCE_AFTER.test(after) || IMPLIED_AFTER.test(after) || OTHER_VERSE_AFTER.test(after)) {
    return true
  }
  // A word being glossed ("ὅσιος denotes devoted piety") is not asserted to be
  // written here; only the narrow gloss verbs count.
  return GLOSS_AFTER.test(after) || CONCEPT_LABEL_AFTER.test(after)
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
 *
 * `aiv-13` adds two limits, both because the binder was attaching quotations to
 * the verse the prose *compares* with:
 *
 *  - a following citation must actually frame the quotation (`quotationFrame`);
 *    "(cf. Exodus 14:21)" and "echoes the language of Joshua 3:15" cite a
 *    parallel, they do not claim the words are there;
 *  - a preceding citation must be in the same sentence. A citation in the
 *    previous sentence belongs to that sentence's point, and binding across the
 *    boundary is what sent Luke 7:49's ἀφίησιν ἁμαρτίας to Luke 8:25.
 */
function bindCitation(
  text: string,
  span: { start: number; end: number },
  citations: ReturnType<typeof extractCitations>,
  requireFrame = true,
): ReturnType<typeof extractCitations>[number] | null {
  const following = citations
    .filter((citation) => citation.start >= span.end - 2)
    .sort((a, b) => a.start - b.start)[0]
  if (
    following &&
    following.start - span.end <= 120 &&
    (!requireFrame || quotationFrame(text, span, following))
  ) {
    return following
  }
  // A citation the prose names first and then quotes ("John 1:2 repeats the
  // same opening: Ἐν ἀρχῇ ἦν ὁ λόγος") is the attribution even when prose sits
  // between it and the span: the sentence names its source before quoting it.
  // The frame requirement is for the citation *after* the span, where a nearby
  // reference is as likely to be a parallel as the source.
  const preceding = citations
    .filter((citation) => citation.end <= span.start)
    .sort((a, b) => b.end - a.end)[0]
  if (preceding && span.start - preceding.end <= 240) {
    const between = text.slice(preceding.end, span.start)
    const boundary = Math.max(
      between.lastIndexOf('. '),
      between.lastIndexOf('! '),
      between.lastIndexOf('? '),
      between.lastIndexOf(';'),
      between.lastIndexOf('\n'),
    )
    if (boundary === -1) return preceding
  }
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

/**
 * `aiv-11`: a comma-separated enumeration of short original-language items.
 *
 * "The aorist verbs (λαβών, εὐλογήσας, ἔκλασεν, ἔδωκεν, εἶπεν) present the main
 * actions as a sequence" lists five words; it does not quote the words between
 * them ("ὁ Ἰησοῦς ἄρτον …"). Reading the list as one contiguous quotation
 * contradicted a true statement for text the model never claimed to quote.
 * Splitting is conservative: the list must sit in the model's own brackets —
 * "(λαβών, εὐλογήσας, …)" — and every item must be 1–3 tokens. So an ordinary
 * quoted sentence with a comma (whose clauses are longer) stays one quote, and
 * a bare "λόγος, σάρξ" is still read as a two-word quotation, not two claims.
 */
function listSegments(text: string, span: ScriptSpan): string[] | null {
  const open = span.start > 0 ? text[span.start - 1] : ''
  const close = text[span.end] ?? ''
  if (!'([{'.includes(open) || !')]}'.includes(close)) return null
  const parts = span.text
    .split(/\s*,\s*/)
    .map((part) => part.trim())
    .filter((part) => part.length > 0)
  if (parts.length < 2) return null
  const counts = parts.map((part) => tokensForScript(span.script, part).length)
  if (!counts.every((count) => count >= 1 && count <= 3)) return null
  return parts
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
    // `aiv-11`: a mixed-script transliteration such as "klaiouσιν" leaves its
    // Greek tail as a span of its own. A fragment that begins inside a Latin
    // word is not a Greek word the model asserted; reading it produced the
    // Mark 16:10 claim that "σιν" is absent from the verse.
    if (span.start > 0 && /[A-Za-z]/.test(text[span.start - 1])) continue
    // A single word followed by a citation asserts that the *word* is in that
    // verse ("ἐγένετο ('came to be') used for created things (John 1:3)"), and
    // the prose between them is the gloss, so the lexical branch keeps the
    // loose binding. A quotation has to be framed by the citation; see
    // `bindCitation`.
    const citation = bindCitation(text, span, citations, tokens.length > 1)
    const ref = citation ? `${citation.book} ${citation.chapter}:${citation.verse}` : defaultRef
    const framed = citation ? quotationFrame(text, span, citation) : false
    // `aiv-15`. The binder answers "which verse does this quotation belong to",
    // and the A4 frame rule keeps that answer honest. It does not answer "does
    // the quotation occur where the prose says it does", and those are
    // different questions: Matthew 11:30's word study quotes φορτία βαρέα from
    // Matthew 23:4 with prose between the words and the citation, so the binder
    // correctly refuses to move the *claim*, and the verifier then had nothing
    // to check it against. Carrying the field's other citations (and the last
    // verse of a cited range) lets the quotation path ask the evidence question
    // without touching the binding rule.
    const nearby = citations.filter((other) => other !== citation)
    const citationBinding = {
      ...(citation?.endVerse ? { endVerse: citation.endVerse } : {}),
      ...(nearby.length > 0
        ? {
            candidateRefs: nearby
              .map((other) => ({
                ref: `${other.book} ${other.chapter}:${other.verse}`,
                ...(other.endVerse ? { endVerse: other.endVerse } : {}),
              }))
              .filter(
                (candidate, index, all) =>
                  all.findIndex((other) => other.ref === candidate.ref && other.endVerse === candidate.endVerse) ===
                  index,
              )
              .slice(0, 8),
          }
        : {}),
    }
    // `aiv-11`: a comma-separated list of short original-language items is the
    // model's own enumeration ("λαβών, εὐλογήσας, ἔκλασεν, ἔδωκεν, εἶπεν"),
    // not one verbatim quotation. Each item is checked on its own, so a false
    // item still contradicts; the enumeration no longer fails for the words
    // between the items, which the model never claimed to quote.
    const segments = listSegments(text, span)
    if (segments) {
      let cursor = span.start
      for (const segment of segments) {
        const at = text.indexOf(segment, cursor)
        const segmentStart = at >= 0 ? at : cursor
        cursor = segmentStart + segment.length
        claims.push({
          id: nextId(field, 'quote-occurrence'),
          surface,
          kind: 'quote',
          field,
          text: segment,
          span: [segmentStart, cursor],
          quote: segment,
          ref,
          bound: ref !== null,
          script: span.script,
          ...citationBinding,
          ...(framed ? { framed: true } : {}),
        })
      }
      continue
    }
    // A discontinuous citation is decided by `splitRuns` on the quote path, not
    // by the single-token identity check, however few whitespace-separated
    // tokens it has.
    if (tokens.length === 1 && !ELLIPSIS.test(span.text)) {
      if (options.skipSingleToken) continue
      // "παρακαλ-" and "ἀ-" write a stem or a prefix, not a form the verse is
      // being claimed to contain; the hyphen is the model's own notation, so
      // there is no presence claim to check.
      if (text[span.end] === '-') continue
      // `aiv-13`: a Hebrew clitic, suffix or letter is a morpheme, not a word
      // ("the preposition בְּ", "the suffix 'his' (‑ו)", `וְ/שַׁלּוּם`).
      if (isBoundMorpheme(text, span)) continue
      // A word named inside a contrast frame is named in order to deny it is
      // the word used. No presence claim was made, so none is extracted. The
      // same rule covers a component, a textual variant, an explicitly absent
      // word, a form "implied" by another, and a word scoped to another verse.
      if (namesDeniedOrElsewhere(text, span)) continue
      // A single word that occurs in the verse under study is about that verse,
      // even when a citation later in the sentence names another one. The July
      // capture "The threefold repetition of ἦν … contrasting with the aorist
      // ἐγένετο used later in John 1:3" otherwise checked ἦν against 1:3.
      const inStudyVerse =
        options.singleTokenRef !== null &&
        options.studyForms.some((form) => formsMatch(span.script, form, span.text))
      // `aiv-12`: "the verb ἀγαπάω", "the 'word' (λόγος)" cite a lexeme; a bare
      // word in prose is still a presence claim about the written form.
      const lexemeFrame = namesLexeme(text, span)
      claims.push({
        id: nextId(field, lexemeFrame ? 'lexical-lemma' : 'lexical-form'),
        surface,
        kind: 'lexical',
        field,
        text: span.text,
        span: [span.start, span.end],
        asserted: lexemeFrame ? 'lexeme' : 'form',
        verse: inStudyVerse ? options.singleTokenRef! : (ref ?? options.singleTokenRef ?? ''),
        language: options.singleTokenLanguage,
        form: span.text,
      })
      continue
    }
    // `aiv-13`: the denial/absence frames were consulted only for a single
    // token, so a denied *quotation* ("rather than the more common ὁ θεὸς εἷς
    // ἐστιν", Mark 12:32) was checked as an assertion. The frames are about the
    // sentence, not the token count. A span the model wrote with its own
    // ellipsis is exempt: `οὐ...ἀλλά` is the construction being named, and the
    // contrast marker in front of it ("uses stark contrast (οὐ...ἀλλά)")
    // introduces it rather than denying it. A span the sentence has already
    // attributed to a citation is also exempt: "John 1:2 repeats the same
    // opening: Ἐν ἀρχῇ ἦν ὁ λόγος" claims the words occur in John 1:2, and the
    // frame word ("repeats") is what the claim is about, not a denial of it.
    if (!citation && !ELLIPSIS.test(span.text) && namesDeniedOrElsewhere(text, span)) continue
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
      ...citationBinding,
      ...(framed ? { framed: true } : {}),
      ...(isParaphrase(text, span) ? { mode: 'paraphrase' as const } : {}),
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

/**
 * `aiv-11`: the phrase a grammar note attributes a construction to.
 *
 * "the phrase τὰ κατώτερα μέρη τῆς γῆς is a genitive of apposition" names the
 * phrase, and the genitive belongs to τῆς γῆς, not to the first adjective the
 * word study happens to be about. Storing the phrase lets the check read every
 * token of the run instead of only the headword, which is what the sentence
 * actually asserts. Absent when the sentence does not say "the phrase …".
 */
function phraseFor(text: string, form: string): string | undefined {
  const script = scriptOfText(form)
  if (!script) return undefined
  for (const span of scriptSpans(text)) {
    if (!tokensForScript(script, span.text).some((token) => formsMatch(script, token, form))) continue
    const before = text.slice(Math.max(0, span.start - 24), span.start)
    if (/(?:^|[^\p{L}\p{N}])(?:the\s+)?phrase\s*$/iu.test(before)) return span.text
  }
  return undefined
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
      const phrase = phraseFor(sentence.text, form)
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
        ...(phrase ? { phrase } : {}),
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

  // `aiv-11`: a word study may say in its own prose that the word is not in the
  // verse — Luke 3:1's εὐαγγέλιον entry reads "While not in this verse, the
  // historical setting prepares for the proclamation of the gospel." The model
  // did not assert presence, so the header's identity claims are not extracted
  // and cannot contradict. The admission is explicit and local to this entry;
  // an ordinary study keeps every claim.
  const declaresAbsence = [study.definition, study.significance, study.contextualMeaning]
    .some(
      (value) =>
        typeof value === 'string' &&
        (/\bnot\s+(?:directly\s+)?in\s+this\s+verse\b/i.test(value) ||
          /\bnot\s+explicit\s+in\s+the\s+(?:greek|hebrew|aramaic|source|original)\s+text\b/i.test(value)),
    )
  if (declaresAbsence) {
    warnings.push(
      `${field} says the word is not in this verse; its identity claims were not treated as presence claims`,
    )
  }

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

  if (form && !declaresAbsence) {
    // `aiv-9`: a headword field may list alternatives — "δεδόξασται /
    // δεδοξασμένον" pairs the two forms of 2 Corinthians 3:10's verb. That is
    // not one quotation with a word missing; the slash is the model's own
    // delimiter, so each alternative is checked as its own claim. Reading the
    // pair as a single span contradicted a true statement for the word between
    // them.
    // `aiv-13`: a slash is also how a bound form is written — `סְבָבוּ/נִי`
    // (suffix), `כַ/כָּחֶלֶב` (prefix). Splitting there invented a one-letter
    // "word" and a bare suffix both asserted against the verse. A side that is
    // a bound morpheme is notation, not an alternative, so it is dropped; the
    // remaining sides are still checked as separate claims.
    const rawAlternatives = form
      .split(/\s*\/\s*/)
      .map((alternative) => alternative.trim())
      .filter((alternative) => alternative.length > 0)
    const splitScript = scriptOfText(form)
    const wholeAlternatives =
      rawAlternatives.length > 1
        ? rawAlternatives.filter((alternative) => !isMorphemeToken(splitScript, alternative))
        : rawAlternatives
    const alternatives = wholeAlternatives.length > 0 ? wholeAlternatives : [form]
    // `aiv-22`: an ellipsis in a headword is the model's range/merism
    // delimiter, not a letter of one word — `מִן...עַד` ("from … to"),
    // `יָצָא...בּוֹא` ("go out … come in"), `אִם...אִם` ("whether … or"). Read
    // as one surface, the dots made a pseudo-token no corpus can file, so a
    // true range was graded contradicted in sixteen rows. Split it on the same
    // principle as the slash delimiter the comment above describes: each named
    // word is checked on its own, and a side that is a bound morpheme is
    // dropped. An absent side still contradicts, so a wrong member cannot hide
    // behind the notation.
    const ELLIPSIS_DELIMITER = /\s*(?:\.\.\.|…)\s*/
    const namedAlternatives = alternatives
      .flatMap((alternative) =>
        ELLIPSIS_DELIMITER.test(alternative)
          ? alternative.split(ELLIPSIS_DELIMITER).filter((part) => part.length > 0)
          : [alternative],
      )
      .filter((alternative) => !isMorphemeToken(splitScript, alternative))
    for (const alternative of namedAlternatives) {
      const script = scriptOfText(alternative)
      const start = rawWord ? Math.max(0, rawWord.indexOf(alternative)) : 0
      if (!script) {
        warnings.push(
          `${field}.word is not in Greek/Hebrew/Aramaic script (${alternative}); identity not checked`,
        )
      } else if (tokensForScript(script, alternative).length > 1) {
        // A multi-word "word" is a quotation, not a lexical identity.
        claims.push({
          id: nextId(field, 'quote-occurrence'),
          surface: 'aiv',
          kind: 'quote',
          field: `${field}.word`,
          text: alternative,
          // The policy removes a contradicted quotation from the field it names,
          // and it can only do that when the claim carries a span. A span-less
          // claim was counted as contradicted while the policy silently did
          // nothing: John 1:39's "ὥρα δεκάτη" stayed in the payload that way.
          span: [start, start + alternative.length],
          quote: alternative,
          ref: ctx.reference,
          bound: true,
          script,
        })
      } else {
        // `aiv-12`. A word study's header names the entry the study is about,
        // so it is a lexeme claim: Jude 1:21's study on ἀγάπη may print the
        // verse's ἀγάπῃ, and Ephesians 1:15's header `ἅγιοι` is the lexicon's
        // citation form of the verse's ἁγίους. Settling either needs the
        // corpus's filing, not a comparison of the two spellings.
        claims.push({
          id: nextId(field, 'lexical-lemma'),
          surface: 'aiv',
          kind: 'lexical',
          field: `${field}.word`,
          text: alternative,
          asserted: 'lexeme',
          verse: ctx.reference,
          language: ctx.language,
          form: alternative,
        })
      }
    }
  } else if (rawWord && !declaresAbsence) {
    warnings.push(`${field}.word has no original-language form (${rawWord}); identity not checked`)
  }

  const declaredStrongs =
    inlineStrongs ??
    nonEmptyString(study.strongs) ??
    nonEmptyString(study.strongsNumber) ??
    nonEmptyString(study.strongs_number)
  if (!declaresAbsence && declaredStrongs) {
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
  if (!declaresAbsence && lemma) {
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
  if (!declaresAbsence && transliteration && !scriptOfText(transliteration)) {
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
    if (form && !declaresAbsence) {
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

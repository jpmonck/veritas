/**
 * The AIV prompt: one renderer, one version.
 *
 * Why this module exists
 * ----------------------
 * The prompt used to be assembled in three places at once. `lexicalContext`
 * (route), `**Temporal Word Meanings:**` (enhanced-aiv-service) and
 * `**Key Words:**` (context-aware-aiv) each looped over the same verse words
 * and re-printed the same lexicon `definition` — the first twelve, the first
 * ten and the first ten again. Measured on live rows (2026-11-15), those three
 * blocks were 94% of the Hebrew prompt: Isaiah 53:5 was 44,199 characters, of
 * which 13,603 + 14,626 + 13,650 were three copies of the same definitions.
 *
 * Rendering now happens once, here, and takes *structured* context instead of
 * pre-formatted strings, so no block can quietly reintroduce a duplicate.
 * Deduplication follows one rule:
 *
 *  - A word's lexicon row is printed once (first occurrence wins the entry
 *    slot, later occurrences of the same lemma/Strong's add nothing).
 *  - A field is printed only where it is the *unique* holder of that
 *    information. `semantic_evolution` / `political_semantics` meanings that
 *    are merely the base definition are not printed as "temporal meanings";
 *    a stored word-sense is printed only when it is not already the definition
 *    or one of the listed domains; the standalone `semantic_evolution`
 *    section keeps the diachronic data and a per-word line is added only for
 *    what that section does not already show.
 *  - Nothing is dropped for the sake of size alone: a field that the model
 *    used to receive, and that no other section already carries, still has a
 *    home below.
 *
 * The output language is deliberately English. Multilingual AIV output is a
 * separate job; this module is cost and provenance only.
 */

/**
 * The prompt's identity, for `cached_translations.metadata.promptVersion`.
 *
 * BUMP THIS whenever the rendered prompt changes in any way a model could
 * notice — wording, section order, which words or fields are included, or the
 * deduplication rule above. The value is stamped on every row written from
 * here on; rows without it are `legacy` (see `aivPromptProvenance`). Do not
 * stamp a legacy row retroactively: its bytes were produced by an unnamed
 * prompt, and rewriting the stamp would make that unnameable history look
 * attributable.
 *
 * The value is a string prefixed with the surface, because the column is
 * shared: the translate box already stamps its own `promptVersion: 'box-v1'`
 * on `translate-box-v1` rows. One column, self-describing values — a box row
 * and an AIV row are then distinguishable by the value itself, not only by
 * which style column the row happens to carry.
 *
 * History:
 *  aiv-1 — implicit, unversioned: three overlapping lexicon blocks
 *          (`Lexical Highlights`, `Temporal Word Meanings`, `Key Words`).
 *  aiv-2 — one `Lexicon` section; each field stated once.
 *  aiv-3 — no constant placeholders: a historical/political/passage line is
 *          printed only when it has a value ("Unknown" and "N/A" are gone),
 *          the `[object Object]` import artefact is stripped from every
 *          definition, and a Hebrew word's frequency is labelled OT rather
 *          than NT. Same information, less noise; see the claim-set diff in
 *          `docs/audits/2026-11-15-aiv-dedup-claim-diff.json`.
 */
export const AIV_PROMPT_VERSION = 'aiv-3'

/** `aiv-<n>` in a shared column; anything else is not this surface's stamp. */
const AIV_PROMPT_VERSION_PATTERN = /^aiv-(\d+)$/

/** How many distinct words the lexicon section carries (was 12 + 10 + 10). */
const LEXICON_WORD_LIMIT = 12

/** How many BHSA-highlighted occurrences the discourse section carries. */
const BHSA_HIGHLIGHT_LIMIT = 12

/** The limit the standalone semantic-evolution section uses, unchanged. */
const SEMANTIC_EVOLUTION_LIMIT = 5

export type AivPromptyLanguage = 'greek' | 'hebrew' | 'aramaic'

/** One verse word as the route read it from the occurrence tables. */
export interface AivPromptWord {
  lemma: string
  strongsNumber: string
  definition: string
  semanticDomains?: string[]
  frequency?: number
  /** Per-occurrence discourse data; empty in the current corpus. */
  bhsaClauseDomains?: string[]
  bhsaClauseRelations?: string[]
  bhsaPhraseFunctions?: string[]
  contextWindow?: string
}

/** A stored word sense, when `word_sense_disambiguation` supplied one. */
export interface AivTemporalMeaning {
  /** The meaning a stored diachronic or political row supplied. */
  value: string
  source: 'evolution' | 'political'
  period?: string
  note?: string
}

export interface AivPromptWordIntelligence {
  /** `word_sense_disambiguation.sense`, or null when none was stored. */
  sense: string | null
  /** Only when a stored `semantic_evolution`/`political_semantics` row matched. */
  temporal: AivTemporalMeaning | null
}

export interface AivSemanticEvolutionEntry {
  lemma: string
  strongsNumber: string
  periods: Array<{ period: string; meaning: string }>
}

export interface AivPromptContext {
  historical?: {
    historical_period?: string
    writing_date?: string
    cultural_moment?: string
  }
  authorial?: {
    author?: string
    education?: string
    rhetorical_style?: string
    theological_concerns?: string[]
  }
  political?: {
    ruling_power?: string
    religious_tensions?: unknown
  }
  culturalConcepts?: Array<{
    concept: string
    ancient_definition?: string
    modern_bridge?: string
    translation_note?: string
  }>
  passage?: {
    book?: string
    author?: string
    date?: string
    genre?: string
    audience?: string
  }
  /** The union of every word's domains, including words past the word limit. */
  semanticDomainsPresent?: string[]
  semanticEvolution?: AivSemanticEvolutionEntry[]
  grammaticalFeatures?: Array<{ lemma: string; features: string }>
  /**
   * Lexicon rows read directly when the verse has no occurrence words. A
   * different source from the verse's own tokens, so it has its own section;
   * it also carries part of speech, which the occurrence path does not print.
   */
  fallbackLexical?: AivFallbackLexicalEntry[]
}

/** A `greek_words` row used when no occurrence words were available. */
export interface AivFallbackLexicalEntry {
  lemma: string
  strongsNumber: string
  definition: string
  partOfSpeech?: string | null
  semanticDomains?: string[] | null
  frequency?: number | null
}

export interface AivPromptInput {
  sourceLanguage: AivPromptyLanguage
  style: 'literal' | 'dynamic' | 'theological'
  passage: string
  originalText: string
  transliteration: string
  words: AivPromptWord[]
  /** Parallel to `words`; shorter or absent means "no extra intelligence". */
  wordIntelligence?: AivPromptWordIntelligence[]
  context?: AivPromptContext
}

export interface AivPromptResult {
  prompt: string
  version: string
  fingerprint: string
  chars: number
}

/**
 * FNV-1a, 32-bit, hex. Short, stable, and dependency-free: the stamp only has
 * to tell two prompt shapes apart, not resist attack.
 */
export function promptFingerprint(text: string): string {
  let hash = 0x811c9dc5
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index)
    hash = Math.imul(hash, 0x01000193) >>> 0
  }
  return hash.toString(16).padStart(8, '0')
}

/**
 * The stored provenance of a cache row's prompt.
 *
 * `legacy` is a first-class state, not an error: 29,372 English rows were
 * generated before the stamp existed and must keep reading normally. They are
 * simply not attributable to a named prompt, which is the honest description.
 *
 * A stamp written by another surface (`box-v1`) reads as `legacy` here too: it
 * names a prompt, just not this one, and guessing that it did would be worse
 * than saying so.
 */
export type AivPromptProvenance =
  | { status: 'current'; version: string; fingerprint: string }
  | { status: 'superseded'; version: string; fingerprint: string }
  | { status: 'legacy'; version: null; fingerprint: null }

export function aivPromptProvenance(metadata: unknown): AivPromptProvenance {
  const record =
    metadata && typeof metadata === 'object' && !Array.isArray(metadata)
      ? (metadata as Record<string, unknown>)
      : null
  const version = record?.promptVersion
  const fingerprint = record?.promptFingerprint
  if (typeof version !== 'string' || !AIV_PROMPT_VERSION_PATTERN.test(version)) {
    return { status: 'legacy', version: null, fingerprint: null }
  }
  if (typeof fingerprint !== 'string' || fingerprint.length === 0) {
    return { status: 'legacy', version: null, fingerprint: null }
  }
  return version === AIV_PROMPT_VERSION
    ? { status: 'current', version, fingerprint }
    : { status: 'superseded', version, fingerprint }
}

/** The stamp written into `metadata` on every fresh generation. */
export function aivPromptStamp(prompt: Pick<AivPromptResult, 'version' | 'fingerprint'>): {
  promptVersion: string
  promptFingerprint: string
} {
  return { promptVersion: prompt.version, promptFingerprint: prompt.fingerprint }
}

function trimmed(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

function list(values: unknown[] | undefined): string[] {
  if (!Array.isArray(values)) return []
  return values.map((value) => trimmed(value)).filter((value) => value.length > 0)
}

/**
 * Remove the import artefact `[object Object]` from a stored definition.
 *
 * The Hebrew lexicon was imported with `Source: ${entry.source}` on a value
 * that is an object in the source XML, so 6,947 `hebrew_words` rows (and 611
 * `aramaic_words` rows) carry the literal string `Source: [object Object]`,
 * and 44 more carry `Usage: [object Object],[object Object]`. The real source
 * string was lost at import, so it is omitted rather than invented. The
 * migration `20261115210000_lexicon_object_object_artefact` fixes the stored
 * rows; this function is the render-side guard that keeps a future bad import
 * out of a paid prompt.
 *
 * Provably non-lossy: only the artefact token and the separator that joined it
 * to its neighbours are removed. Every other character of the definition —
 * BDB apparatus, numbered senses, `Usage:` lists — is returned untouched, and a
 * definition with no artefact is returned unchanged (same identity, so the
 * common path allocates nothing).
 */
export function stripLexiconArtefacts(text: string): string {
  if (!text.includes('[object Object]')) return text
  return text
    .replace(/\s*Source:\s*\[object Object\]/g, '')
    .replace(/(?:\[object Object\]\s*,?\s*)+/g, '')
}

/**
 * The words the lexicon section carries, first occurrence first.
 *
 * A repeated lemma with the same Strong's number is the same lexicon row: the
 * definition, the domains, the frequency and the stored sense are identical
 * every time it recurs, so only the first occurrence opens an entry. Order is
 * preserved because the reader (and the model) reads the verse front to back.
 */
export function dedupeLexiconWords(
  words: AivPromptWord[],
): Array<{ word: AivPromptWord; index: number }> {
  const seen = new Set<string>()
  const entries: Array<{ word: AivPromptWord; index: number }> = []
  for (let index = 0; index < words.length; index += 1) {
    const word = words[index]
    const key = `${trimmed(word.strongsNumber)}|${trimmed(word.lemma)}`
    if (seen.has(key)) continue
    seen.add(key)
    entries.push({ word, index })
    if (entries.length >= LEXICON_WORD_LIMIT) break
  }
  return entries
}

/**
 * The historical section, line by line.
 *
 * `Cultural Moment` is the one line that can carry prose, and it is populated
 * from `historical_contexts.description` — a column that exists but that the
 * `get_historical_context` RPC never returned, which is why the field read
 * `Unknown` on every verse for its whole life. A line with no value is now
 * omitted: a constant placeholder teaches the model that context is
 * unavailable, which is the opposite of what this section is for.
 */
function renderHistorical(context: AivPromptContext['historical']): string {
  if (!context) return ''
  const lines = [
    ['Period', context.historical_period],
    ['Writing Date', context.writing_date],
    ['Cultural Moment', context.cultural_moment],
  ]
    .map(([label, value]) => [label, trimmed(value)] as const)
    .filter(([, value]) => value.length > 0)
    .map(([label, value]) => `- ${label}: ${value}\n`)
  if (lines.length === 0) return ''
  return `**Historical Context:**\n${lines.join('')}\n`
}

function renderAuthorial(context: AivPromptContext['authorial']): string {
  if (!context) return ''
  let text = '**Authorial Context:**\n'
  text += `- Author: ${trimmed(context.author)}\n`
  const education = trimmed(context.education)
  if (education) text += `- Education: ${education}\n`
  const style = trimmed(context.rhetorical_style)
  if (style) text += `- Rhetorical Style: ${style}\n`
  const concerns = list(context.theological_concerns)
  if (concerns.length > 0) text += `- Theological Concerns: ${concerns.join(', ')}\n`
  return `${text}\n`
}

function renderPolitical(context: AivPromptContext['political']): string {
  if (!context) return ''
  let text = ''
  const rulingPower = trimmed(context.ruling_power)
  if (rulingPower) text += `- Ruling Power: ${rulingPower}\n`
  if (context.religious_tensions) text += '- Religious Tensions: Present\n'
  if (text.length === 0) return ''
  return `**Political Context:**\n${text}\n`
}

/**
 * Cultural concepts, each line printed only when the mapping supplied it.
 *
 * `cultural_concept_mappings` is currently empty, so this section does not
 * render at all; the placeholder rule still applies, because a future import
 * that supplies a concept name but no bridge would otherwise print `N/A` three
 * times per concept.
 */
function renderCulturalConcepts(concepts: AivPromptContext['culturalConcepts']): string {
  if (!concepts || concepts.length === 0) return ''
  let text = ''
  for (const concept of concepts) {
    const name = trimmed(concept.concept)
    const ancient = trimmed(concept.ancient_definition)
    if (!name && !ancient) continue
    text += `- ${name}${ancient ? `: ${ancient}` : ''}\n`
    const bridge = trimmed(concept.modern_bridge)
    if (bridge) text += `  Modern Bridge: ${bridge}\n`
    const note = trimmed(concept.translation_note)
    if (note) text += `  Translation Note: ${note}\n`
  }
  if (text.length === 0) return ''
  return `**Cultural Concepts Detected:**\n${text}\n`
}

function renderPassage(context: AivPromptContext['passage']): string {
  if (!context) return ''
  let text = ''
  const book = trimmed(context.book)
  if (book) text += `- Book: ${book}\n`
  const author = trimmed(context.author)
  if (author) text += `- Author: ${author}\n`
  const date = trimmed(context.date)
  if (date) text += `- Date: ${date}\n`
  const genre = trimmed(context.genre)
  if (genre) text += `- Genre: ${genre}\n`
  const audience = trimmed(context.audience)
  if (audience) text += `- Audience: ${audience}\n`
  if (text.length === 0) return ''
  return `**Passage Context:**\n${text}\n`
}

/**
 * The corpus a word's `frequency` is counted in.
 *
 * `hebrew_words.frequency` and `aramaic_words.frequency` are Old Testament
 * counts (H7225 = 51) and `greek_words.frequency` is a New Testament count
 * (G3056 = 330). The old block said "occurrences in NT" for all three, which is
 * false for every Hebrew word the prompt ever printed.
 */
function frequencyCorpus(language: AivPromptyLanguage): string {
  return language === 'greek' ? 'NT' : 'OT'
}

/**
 * The one place a lexicon definition is rendered.
 *
 * Each field is optional and printed only when it adds something the entry does
 * not already say: the stored sense only when it is neither the definition nor
 * one of the domains; a temporal meaning only when a stored row supplied one
 * and the semantic-evolution section does not already list it.
 */
function renderLexicon(
  words: AivPromptWord[],
  intelligence: AivPromptWordIntelligence[] | undefined,
  evolution: AivSemanticEvolutionEntry[],
  language: AivPromptyLanguage,
): string {
  const entries = dedupeLexiconWords(words)
  if (entries.length === 0) return ''

  const alreadyListed = new Set<string>()
  for (const entry of evolution) {
    for (const period of entry.periods) {
      alreadyListed.add(
        `${trimmed(entry.strongsNumber)}|${trimmed(period.period)}|${trimmed(period.meaning)}`,
      )
    }
  }

  let text = '**Lexicon (one entry per word; every field is stated once):**\n'
  for (const { word, index } of entries) {
    const extra = intelligence?.[index]
    const strongs = trimmed(word.strongsNumber) || 'N/A'
    const lemma = trimmed(word.lemma) || trimmed(word.definition)
    let frequency = ''
    if (typeof word.frequency === 'number' && word.frequency > 0) {
      frequency = ` · ${word.frequency} occurrences in ${frequencyCorpus(language)}`
    }
    text += `- ${lemma} (${strongs})${frequency}\n`

    const definition = stripLexiconArtefacts(trimmed(word.definition))
    if (definition) text += `  Definition: ${definition}\n`

    const domains = list(word.semanticDomains)
    const sense = trimmed(extra?.sense)
    if (sense && sense !== definition && !domains.includes(sense)) {
      text += `  Stored word sense: ${sense}\n`
    }

    const temporal = extra?.temporal
    if (temporal) {
      const value = trimmed(temporal.value)
      const period = trimmed(temporal.period)
      const key = `${trimmed(word.strongsNumber)}|${period}|${value}`
      if (value && value !== definition && !alreadyListed.has(key)) {
        text += `  ${temporal.source === 'political' ? 'Political meaning' : 'Temporal meaning'}: ${value}\n`
        const note = trimmed(temporal.note)
        if (note) text += `  Note: ${note}\n`
      }
    }

    if (domains.length > 0) text += `  Semantic domains: ${domains.join(', ')}\n`
    text += '\n'
  }
  return text
}

function renderBhsaHighlights(words: AivPromptWord[]): string {
  const bhsaWords = words.filter(
    (word) =>
      list(word.bhsaClauseDomains).length > 0 ||
      list(word.bhsaClauseRelations).length > 0 ||
      list(word.bhsaPhraseFunctions).length > 0,
  )
  if (bhsaWords.length === 0) return ''
  let text = '**BHSA Discourse Highlights:**\n'
  for (const word of bhsaWords.slice(0, BHSA_HIGHLIGHT_LIMIT)) {
    text += `- ${word.lemma} (${word.strongsNumber}):\n`
    const domains = list(word.bhsaClauseDomains)
    if (domains.length > 0) text += `  Clause Domains: ${domains.join(', ')}\n`
    const relations = list(word.bhsaClauseRelations)
    if (relations.length > 0) text += `  Clause Relations: ${relations.join(', ')}\n`
    const functions = list(word.bhsaPhraseFunctions)
    if (functions.length > 0) text += `  Phrase Functions: ${functions.join(', ')}\n`
    const window = trimmed(word.contextWindow)
    if (window) text += `  Context Window: ${window}\n`
  }
  return `${text}\n`
}

function renderFallbackLexical(
  entries: AivPromptContext['fallbackLexical'],
): string {
  if (!entries || entries.length === 0) return ''
  let text = '**Lexical Data from Greek Lexicon:**\n'
  for (const entry of entries) {
    const definition = stripLexiconArtefacts(trimmed(entry.definition))
    text += `- ${entry.lemma} (${entry.strongsNumber})${definition ? `: ${definition}` : ''}\n`
    if (entry.partOfSpeech) text += `  Part of Speech: ${entry.partOfSpeech}\n`
    const domains = list(entry.semanticDomains ?? undefined)
    if (domains.length > 0) text += `  Semantic Domains: ${domains.join(', ')}\n`
    if (typeof entry.frequency === 'number' && entry.frequency > 0) {
      text += `  Frequency in NT: ${entry.frequency} occurrences\n`
    }
    text += '\n'
  }
  return text
}

function renderSemanticEvolution(entries: AivSemanticEvolutionEntry[]): string {
  if (entries.length === 0) return ''
  let text = ''
  for (const entry of entries.slice(0, SEMANTIC_EVOLUTION_LIMIT)) {
    if (entry.periods.length === 0) continue
    text += `**Semantic Evolution: ${entry.lemma} (${entry.strongsNumber})**\n`
    for (const period of entry.periods) {
      text += `- ${period.period}: ${period.meaning}\n`
    }
    text += '\n'
  }
  return text
}

function renderGrammaticalFeatures(
  features: AivPromptContext['grammaticalFeatures'],
): string {
  if (!features || features.length === 0) return ''
  let text = '**Notable Grammatical Features:**\n'
  for (const entry of features) text += `- ${entry.lemma}: ${entry.features}\n`
  return `${text}\n`
}

const TRANSLATION_INSTRUCTIONS = `**Translation Instructions:**

1. **Contextual Awareness**: Use the contextual intelligence provided to understand:
   - Historical and cultural context
   - Authorial style and intent
   - Semantic domains that shape meaning
   - How word meanings evolved over time

2. **Semantic Domain Priority**: Consider which semantic domains are primary in this passage and let them guide translation choices.

3. **Dynamic Word Sense**: Use the disambiguation data to select the correct sense of polysemous words (words with multiple meanings).

4. **Temporal Fidelity**: Consider how a 1st century reader would understand these terms, not just modern definitions.

5. **Theological Precision**: Maintain theological accuracy while ensuring natural English expression.

6. **Multi-dimensional Translation**: Balance:
   - Theological accuracy (doctrinal faithfulness)
   - Historical fidelity (contextual appropriateness)
   - Literary quality (readability and flow)
   - Emotional impact (preserving the affective dimension)

**Output Format (JSON):**
{
  "translation": "Your contextually-aware English translation",
  "insights": [
    "Theological insight based on semantic domains",
    "Historical/cultural insight",
    "Literary or stylistic insight"
  ],
  "wordStudies": [
    {
      "word": "original_greek_word",
      "transliteration": "transliteration",
      "definition": "Definition from lexicon",
      "contextualMeaning": "How this word functions in THIS specific context",
      "semanticDomains": ["domain1", "domain2"],
      "significance": "Why this word matters theologically/historically"
    }
  ]
}`

/** Render the whole prompt. Pure: no I/O, no clock, no randomness. */
export function renderAivPrompt(input: AivPromptInput): string {
  const context = input.context ?? {}
  const evolution = context.semanticEvolution ?? []

  const prelude =
    `You are an expert biblical translator specializing in ${input.sourceLanguage} texts. ` +
    `Translate the following ${input.sourceLanguage} passage into English with ${input.style} equivalence.\n\n` +
    `Passage: ${input.passage}\n` +
    `Original ${input.sourceLanguage.toUpperCase()} Text: ${input.originalText}\n` +
    `Transliteration: ${input.transliteration}`

  const contextSections = [
    renderHistorical(context.historical),
    renderAuthorial(context.authorial),
    renderPolitical(context.political),
    renderCulturalConcepts(context.culturalConcepts),
    renderPassage(context.passage),
    (() => {
      const domains = list(context.semanticDomainsPresent)
      if (domains.length === 0) return ''
      return `**Semantic Domains Present:**\n${domains.map((domain) => `- ${domain}`).join('\n')}\n\n`
    })(),
    renderLexicon(input.words, input.wordIntelligence, evolution, input.sourceLanguage),
    renderFallbackLexical(context.fallbackLexical),
    renderBhsaHighlights(input.words),
    renderSemanticEvolution(evolution),
    renderGrammaticalFeatures(context.grammaticalFeatures),
  ]
    .filter((section) => section.length > 0)
    .join('')

  const intelligence =
    contextSections.length > 0
      ? `\n\n=== CONTEXTUAL INTELLIGENCE ===\n\n${contextSections}`
      : ''

  return `${prelude}${intelligence}\n${TRANSLATION_INSTRUCTIONS}`
}

export function buildAivPrompt(input: AivPromptInput): AivPromptResult {
  const prompt = renderAivPrompt(input)
  return {
    prompt,
    version: AIV_PROMPT_VERSION,
    fingerprint: promptFingerprint(prompt),
    chars: prompt.length,
  }
}

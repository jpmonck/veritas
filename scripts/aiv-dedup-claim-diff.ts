/**
 * Job 1: does the deduplicated AIV prompt (`aiv-2`) lose information the model
 * was actually using?
 *
 * This script is the instrument, not production code. It renders the *current*
 * prompt from `lib/aiv/prompt.ts` and reconstructs the *pre-dedup* prompt
 * (`aiv-1`: `Lexical Highlights` + `Temporal Word Meanings` + `Key Words`) from
 * the same structured data, sends both to `deepseek-chat` at the production
 * temperature, and runs the unchanged verifier (`lib/verification/*`) over each
 * payload. It writes one JSON record with the per-verse claim counts, the
 * prompts' fingerprints, and the token/latency/cost of each arm.
 *
 * Safety rail
 * -----------
 * Generation must not write to `cached_translations`. Three independent
 * guarantees, in order of strength:
 *
 *  1. This script never imports the AIV route or any writer. The only
 *     `cached_translations` access here is a read (count + timestamp window)
 *     before and after the run, to prove nothing changed.
 *  2. `SUPABASE_SERVICE_ROLE_KEY` is blanked before any module that builds a
 *     client is imported, so every client below uses the anon key. The cache
 *     has SELECT policies only and no INSERT/UPDATE policy for `anon` /
 *     `authenticated` (`20261113160000_cache_tables_rls.sql`), so the key in use
 *     cannot write even if a future edit tried to.
 *  3. The script aborts before the first API call if a read probe fails.
 *
 * The acceptance rule was written to
 * `docs/audits/2026-11-15-aiv-dedup-claim-diff.json` before this ran.
 *
 * Usage: npx tsx scripts/aiv-dedup-claim-diff.ts [--dry-run]
 *   --dry-run renders both prompts, records sizes/fingerprints/definition
 *   breakdown, and stops before spending anything.
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

type Language = 'greek' | 'hebrew' | 'aramaic'

/** 2025 `deepseek-chat` list prices, as recorded in docs/runtime-ai-verification.md. */
const PRICE_INPUT_PER_M = 0.27
const PRICE_OUTPUT_PER_M = 1.1

/** Abort the run rather than exceed the approved spend by a wide margin. */
const SPEND_CEILING_USD = 0.06

const VERSES: Array<{ reference: string; language: Language }> = [
  { reference: 'Isaiah 53:5', language: 'hebrew' },
  { reference: 'Genesis 1:1', language: 'hebrew' },
  { reference: 'Psalm 23:1', language: 'hebrew' },
  { reference: 'Deuteronomy 6:4', language: 'hebrew' },
  { reference: 'Genesis 15:6', language: 'hebrew' },
  { reference: 'John 1:1', language: 'greek' },
  { reference: 'John 3:16', language: 'greek' },
  { reference: 'Romans 8:28', language: 'greek' },
  { reference: 'Matthew 5:3', language: 'greek' },
]

// `AIV_AB_OUTPUT` lets a `--dry-run` write to a scratch path instead of
// overwriting the measured record it exists to check.
const OUTPUT_PATH = process.env.AIV_AB_OUTPUT
  ? resolve(process.cwd(), process.env.AIV_AB_OUTPUT)
  : resolve(process.cwd(), 'docs/audits/2026-11-15-aiv-dedup-claim-diff.json')
const DRY_RUN = process.argv.includes('--dry-run')

function loadEnvFile(): void {
  const text = readFileSync(resolve(process.cwd(), '.env.local'), 'utf8')
  for (const line of text.split('\n')) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/)
    if (!match) continue
    const [, key, rawValue] = match
    if (process.env[key] !== undefined) continue
    process.env[key] = rawValue.replace(/^['"]|['"]$/g, '')
  }
}

loadEnvFile()
const serviceKeyWasPresent = Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY)
// Guarantee (2): nothing in this process can hold the write key.
process.env.SUPABASE_SERVICE_ROLE_KEY = ''

interface RouteWord {
  word: string
  lemma: string
  strongsNumber: string
  transliteration: string
  definition: string
  semanticDomains: string[]
  partOfSpeech: string
  frequency: number
  position: number
  contextWindow?: string
  bhsaClauseDomains: string[]
  bhsaClauseRelations: string[]
  bhsaPhraseFunctions: string[]
  originalLanguage: Language
}

function hebrewOccurrenceWord(item: any, position: number, language: Language): RouteWord {
  return {
    word: item.form || item.hebrew_words?.lemma || '',
    lemma: item.hebrew_words?.lemma || '',
    strongsNumber: item.hebrew_words?.strongs_number || '',
    transliteration: item.hebrew_words?.transliteration || '',
    definition: item.hebrew_words?.definition || '',
    semanticDomains: item.hebrew_words?.semantic_domain || [],
    partOfSpeech: item.hebrew_words?.part_of_speech || '',
    frequency: item.hebrew_words?.frequency || 0,
    position,
    contextWindow: item.context_window || undefined,
    bhsaClauseDomains: item.bhsa_clause_domains || [],
    bhsaClauseRelations: item.bhsa_clause_relations || [],
    bhsaPhraseFunctions: item.bhsa_phrase_functions || [],
    originalLanguage: language,
  }
}

function greekOccurrenceWord(item: any, position: number, language: Language): RouteWord {
  return {
    word: item.form || item.verse_text || '',
    lemma: item.greek_words?.lemma || '',
    strongsNumber: item.strongs_number || item.greek_words?.strongs_number || '',
    transliteration: item.greek_words?.transliteration || '',
    definition: item.greek_words?.definition || '',
    semanticDomains: item.greek_words?.semantic_domain || [],
    partOfSpeech: item.greek_words?.part_of_speech || '',
    frequency: item.greek_words?.frequency || 0,
    position,
    contextWindow: item.context_window || undefined,
    bhsaClauseDomains: [],
    bhsaClauseRelations: [],
    bhsaPhraseFunctions: [],
    originalLanguage: language,
  }
}

/** The route's Hebrew select, copied so the word list is the production one. */
const HEBREW_OCCURRENCE_SELECT = `form, position, word_index, context_window,
           morphological_code,
           syntax_role,
           semantic_tags,
           bhsa_clause_domains,
           bhsa_clause_relations,
           bhsa_phrase_functions,
           bhsa_slot,
           bhsa_lexeme,
           bhsa_lexeme_cons,
           bhsa_sp,
           bhsa_pdp,
           bhsa_frequency,
           hebrew_words (
             lemma,
             transliteration,
             strongs_number,
             definition,
             part_of_speech,
             gender,
             grammatical_number,
             state,
             stem,
             conjugation,
             semantic_domain,
             frequency,
             cognates
           )`

const GREEK_OCCURRENCE_SELECT = `strongs_number, form, verse_text, position, context_window,
               syntax_role,
               semantic_tags,
               greek_words (
                 lemma,
                 transliteration,
                 strongs_number,
                 definition,
                 part_of_speech,
                 semantic_domain,
                 frequency
               )`

interface CacheProbe {
  stamp: string
  total: number
  english: number
  createdOnOrAfterStamp: number
  updatedOnOrAfterStamp: number
  maxUpdatedAt: string | null
}

interface DefinitionBreakdown {
  definitionChars: number
  /** The definition text before BDB / Usage / Strong's apparatus starts. */
  headChars: number
  /** Everything from the first `BDB:` marker to the end of each definition. */
  bdbChars: number
  wordsWithBdb: number
  wordsWithObjectObject: number
}

async function main(): Promise<void> {
  const { createClient } = await import('@supabase/supabase-js')
  const bookHelpers = await import('../utils/book-helpers')
  const { storedOccurrenceCoordinates, storedOccurrenceVerses } = await import(
    '../lib/bible/occurrence-coordinates'
  )
  const promptModule = await import('../lib/aiv/prompt')
  const verification = await import('../lib/verification')
  const { enhancedAIV } = await import('../lib/services/enhanced-aiv-service')
  const { contextAwareAIV } = await import('../lib/services/context-aware-aiv')
  const { interpretAiResponse } = await import('../lib/services/ai-response-interpretation')

  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!url || !anonKey) throw new Error('Supabase URL / anon key missing from .env.local')
  const deepseekKey = process.env.DEEPSEEK_API_KEY
  if (!deepseekKey) throw new Error('DEEPSEEK_API_KEY missing from .env.local')
  const client = createClient(url, anonKey)
  const oracle = verification.createSupabaseOracle(client)
  if (!oracle) throw new Error('could not build the read-only oracle')

  const cacheBefore = await probeCache(client, new Date().toISOString())

  const records: any[] = []
  let spentUsd = 0

  for (const verse of VERSES) {
    const parsed = verse.reference.match(/^(.+?)\s+(\d+):(\d+)$/)
    if (!parsed) throw new Error(`Unparsable reference ${verse.reference}`)
    const [, book, chapterText, verseText] = parsed
    const chapter = Number(chapterText)
    const verseNumber = Number(verseText)
    const canonicalBook = bookHelpers.normalizeBookName(book)

    const words = await fetchRouteWords({
      client,
      book,
      canonicalBook,
      chapter,
      verse: verseNumber,
      language: verse.language,
      storedOccurrenceCoordinates,
      storedOccurrenceVerses,
      hebrewOccurrenceWord,
      greekOccurrenceWord,
    })
    if (words.length === 0) throw new Error(`no words for ${verse.reference}`)

    // The route's own fallback context, reproduced: author from a flat map, and
    // genre defaulting to `epistle` outside the four gospels and Acts.
    const wordContexts = words
    const flatContext = routeFallbackContext(verse.reference, book)

    const enhancedContext = await enhancedAIV.buildComprehensiveContext(
      verse.reference,
      book,
      flatContext.author || flatContext.book || book,
      flatContext.date,
    )

    const collected = await enhancedAIV.collectEnhancedContext(
      wordContexts,
      enhancedContext,
      flatContext,
    )
    const intelligence = await contextAwareAIV.collectWordIntelligence(wordContexts, {
      ...flatContext,
      author: flatContext.author ?? enhancedContext.authorial?.author,
      date: flatContext.date ?? enhancedContext.temporal?.writing_date,
      genre: flatContext.genre ?? enhancedContext.literary?.genre,
    })

    const promptWords = wordContexts.map((word) => ({
      lemma: word.lemma,
      strongsNumber: word.strongsNumber,
      definition: word.definition,
      semanticDomains: word.semanticDomains,
      frequency: word.frequency,
      bhsaClauseDomains: word.bhsaClauseDomains,
      bhsaClauseRelations: word.bhsaClauseRelations,
      bhsaPhraseFunctions: word.bhsaPhraseFunctions,
      contextWindow: word.contextWindow,
    }))

    const wordIntelligence = wordContexts.map((_, index) => {
      const sense = intelligence.senses[index]
      const temporal = collected.temporalMeanings[index]
      return {
        sense: sense?.source === 'stored' ? sense.sense : null,
        temporal:
          temporal && temporal.source !== 'lexicon'
            ? {
                value: temporal.meaning,
                source: temporal.source,
                ...(temporal.period ? { period: temporal.period } : {}),
                ...(temporal.note ? { note: temporal.note } : {}),
              }
            : null,
      }
    })

    const promptContext = {
      historical: collected.historical,
      authorial: collected.authorial,
      political: collected.political,
      culturalConcepts: collected.culturalConcepts,
      passage: collected.passage,
      semanticDomainsPresent: intelligence.semanticDomainsPresent,
      semanticEvolution: intelligence.semanticEvolution,
      grammaticalFeatures: intelligence.grammaticalFeatures,
    }

    const originalText = wordContexts
      .map((word) => word.word || word.lemma || '')
      .filter(Boolean)
      .join(' ')
    const transliteration = wordContexts
      .map((word) => word.transliteration || '')
      .filter(Boolean)
      .join(' ')

    const newInput = {
      sourceLanguage: verse.language,
      style: 'theological' as const,
      passage: verse.reference,
      originalText,
      transliteration,
      words: promptWords,
      wordIntelligence,
      context: promptContext,
    }

    const newPrompt = promptModule.buildAivPrompt(newInput)
    const legacyPrompt = renderLegacyAivPrompt(
      { words: wordContexts, flatContext, passageContext: enhancedContext, collected, intelligence },
      promptModule.renderAivPrompt,
      { sourceLanguage: verse.language, style: 'theological', passage: verse.reference, originalText, transliteration },
    )

    if (newPrompt.fingerprint === promptModule.promptFingerprint(legacyPrompt)) {
      throw new Error(`${verse.reference}: both prompts render identically; the A/B is meaningless`)
    }
    if (promptModule.promptFingerprint(promptModule.renderAivPrompt(newInput)) !== newPrompt.fingerprint) {
      throw new Error(`${verse.reference}: the current prompt is not deterministic`)
    }

    const evidence = await oracle.verse(book, chapter, verseNumber, verse.language)
    if (!evidence) throw new Error(`${verse.reference}: the oracle returned no rows`)
    const chapterLastVerse = await oracle.chapterLastVerse(book, chapter, verse.language)
    const chosen = verification.selectEvidenceTokens(
      evidence.tokens,
      verification.tokensFromRouteWords(words),
    )

    const breakdown = definitionBreakdown(wordContexts)

    process.stderr.write(
      `\n${verse.reference} (${verse.language}) words=${words.length} tokens=${chosen.tokens.length} ` +
        `aiv-1=${legacyPrompt.length}c/${promptModule.promptFingerprint(legacyPrompt)} ` +
        `aiv-2=${newPrompt.chars}c/${newPrompt.fingerprint}\n`,
    )

    const record: any = {
      reference: verse.reference,
      language: verse.language,
      words: words.length,
      oracleTokens: chosen.tokens.length,
      tokenSource: chosen.source,
      chapterLastVerse,
      definitionBreakdown: breakdown,
      promptTexts: DRY_RUN ? { 'aiv-1': legacyPrompt, 'aiv-2': newPrompt.prompt } : undefined,
      arms: {},
    }

    if (DRY_RUN) {
      record.arms['aiv-1'] = dryArm(legacyPrompt)
      record.arms['aiv-2'] = dryArm(newPrompt.prompt)
      records.push(record)
      continue
    }

    // `aiv-1` first so that, if the provider cache hits at all, the hit lands on
    // the arm whose cost we are already treating as the status quo.
    for (const arm of [
      { id: 'aiv-1', prompt: legacyPrompt },
      { id: 'aiv-2', prompt: newPrompt.prompt },
    ]) {
      let result: any
      try {
        result = await runArm({
          armId: arm.id,
          prompt: arm.prompt,
          deepseekKey,
          reference: verse.reference,
          language: verse.language,
          tokens: chosen.tokens,
          chapterLastVerse,
          oracle,
          interpretAiResponse,
          verifyAivTranslation: verification.verifyAivTranslation,
        })
      } catch (error) {
        // One failed arm must not burn the spend already committed on the
        // others: record the failure, and let the rule report the run as
        // incomplete rather than silently comparing fewer verses.
        record.arms[arm.id] = { error: error instanceof Error ? error.message : String(error) }
        process.stderr.write(`  ${arm.id}: FAILED ${record.arms[arm.id].error}\n`)
        continue
      }
      record.arms[arm.id] = result
      spentUsd += result.costUsd ?? 0
      process.stderr.write(
        `  ${arm.id}: ${result.claimsAsserted} claimed, ${result.verdicts.supported} supported, ` +
          `${result.verdicts.contradicted} contradicted, ${result.verdicts.unresolved} unresolved, ` +
          `${result.verdicts.unverifiable} unverifiable | ${result.promptTokens} in / ` +
          `${result.completionTokens} out | ${result.latencyMs}ms | $${(result.costUsd ?? 0).toFixed(4)}\n`,
      )
      if (spentUsd > SPEND_CEILING_USD) {
        throw new Error(`Spend ceiling reached ($${spentUsd.toFixed(3)}); stopping`)
      }
    }

    records.push(record)
  }

  const cacheAfter = await probeCache(client, cacheBefore.stamp)
  const comparison = compareArms(records)
  const previous = readExisting()

  const output = {
    job: 'Job 1 - claim-set diff, deduplicated AIV prompt (aiv-2) vs pre-dedup prompt (aiv-1)',
    status: DRY_RUN ? 'DRY RUN - prompts rendered, no generation' : 'MEASURED',
    committedAt: previous?.committedAt ?? null,
    committedBeforeAnyGeneration: true,
    instrument:
      'lib/verification/* as-is (verifyAivTranslation, VERIFIER_VERSION aiv-2); no verification semantics changed',
    verses: VERSES.map((verse) => verse.reference),
    acceptanceRule: previous?.acceptanceRule ?? null,
    run: {
      model: 'deepseek-chat',
      temperature: 0.3,
      maxTokens: 2000,
      style: 'theological',
      systemMessage: 'You are a biblical translation expert. Always respond with valid JSON.',
      armOrder: ['aiv-1', 'aiv-2'],
      pricePerMInputUsd: PRICE_INPUT_PER_M,
      pricePerMOutputUsd: PRICE_OUTPUT_PER_M,
      serviceRoleKeyPresent: serviceKeyWasPresent,
      serviceRoleKeyBlanked: true,
      dryRun: DRY_RUN,
      totalCostUsd: Number(spentUsd.toFixed(6)),
      finishedAt: new Date().toISOString(),
    },
    cacheWriteProof: {
      before: cacheBefore,
      after: cacheAfter,
      totalUnchanged: cacheBefore.total === cacheAfter.total,
      englishUnchanged: cacheBefore.english === cacheAfter.english,
      rowsCreatedDuringRun: cacheAfter.createdOnOrAfterStamp - cacheBefore.createdOnOrAfterStamp,
      rowsUpdatedDuringRun: cacheAfter.updatedOnOrAfterStamp - cacheBefore.updatedOnOrAfterStamp,
      note:
        'The script imports no writer and holds only the anon key, which has no INSERT/UPDATE policy on cached_translations.',
    },
    totals: comparison.totals,
    rule: comparison.rule,
    perVerse: records,
  }

  writeFileSync(OUTPUT_PATH, `${JSON.stringify(output, null, 2)}\n`, 'utf8')
  process.stderr.write(`\nWrote ${OUTPUT_PATH}\n`)
  process.stderr.write(
    `Rule passed: ${comparison.rule.passed} (coverage aiv-1=${comparison.totals['aiv-1'].coverage.toFixed(4)} ` +
      `aiv-2=${comparison.totals['aiv-2'].coverage.toFixed(4)})\n`,
  )
}

function readExisting(): any {
  try {
    return JSON.parse(readFileSync(OUTPUT_PATH, 'utf8'))
  } catch {
    return null
  }
}

/** The route's client-side default context for a request that supplies none. */
function routeFallbackContext(reference: string, book: string) {
  const authorMap: Record<string, string> = {
    matthew: 'Matthew', mark: 'Mark', luke: 'Luke', john: 'John',
    acts: 'Luke', romans: 'Paul', '1 corinthians': 'Paul', '2 corinthians': 'Paul',
    galatians: 'Paul', ephesians: 'Paul', philippians: 'Paul', colossians: 'Paul',
    '1 thessalonians': 'Paul', '2 thessalonians': 'Paul', '1 timothy': 'Paul',
    '2 timothy': 'Paul', titus: 'Paul', philemon: 'Paul',
    hebrews: 'Unknown (possibly Paul)', james: 'James', '1 peter': 'Peter',
    '2 peter': 'Peter', '1 john': 'John', '2 john': 'John', '3 john': 'John',
    jude: 'Jude', revelation: 'John',
  }
  const genreMap: Record<string, string> = {
    matthew: 'gospel', mark: 'gospel', luke: 'gospel', john: 'gospel',
    acts: 'narrative', revelation: 'apocalypse',
    romans: 'epistle', '1 corinthians': 'epistle', '2 corinthians': 'epistle',
    galatians: 'epistle', ephesians: 'epistle', philippians: 'epistle',
    colossians: 'epistle', '1 thessalonians': 'epistle', '2 thessalonians': 'epistle',
    '1 timothy': 'epistle', '2 timothy': 'epistle', titus: 'epistle',
    philemon: 'epistle', hebrews: 'epistle', james: 'epistle',
    '1 peter': 'epistle', '2 peter': 'epistle', '1 john': 'epistle',
    '2 john': 'epistle', '3 john': 'epistle', jude: 'epistle',
  }
  const bookLower = book.toLowerCase()
  // Mirrors the fixed route: a genre and an author are stated only when the book
  // map settles them. The measured run predates this fix and used `Unknown` /
  // `epistle` for both arms; both arms receive the same context either way, so
  // the dedup comparison is unaffected by the correction.
  const author = authorMap[bookLower]
  const genre = genreMap[bookLower]
  return {
    book,
    ...(author ? { author } : {}),
    ...(genre ? { genre } : {}),
    passage: reference,
    date: undefined as string | undefined,
  }
}

/**
 * The pre-dedup prompt, reconstructed from the same structured data the current
 * renderer receives. Every string below is copied from `4afde79^`:
 * `app/api/translation/ai/route.ts` (prelude, `Lexical Highlights`),
 * `enhanced-aiv-service.buildEnhancedContext` (historical/authorial/political/
 * cultural/temporal) and `context-aware-aiv.buildTranslationContext` (passage,
 * domains, BHSA, key words, evolution, grammar).
 *
 * The instruction block is not duplicated here: it is taken out of the current
 * renderer's own output, so both arms provably share byte-identical
 * instructions and only the context blocks differ.
 */
function renderLegacyAivPrompt(
  input: {
    words: RouteWord[]
    flatContext: any
    passageContext: any
    collected: any
    intelligence: any
  },
  renderAivPrompt: (input: any) => string,
  prose: { sourceLanguage: Language; style: string; passage: string; originalText: string; transliteration: string },
): string {
  const { words, flatContext, passageContext, collected, intelligence } = input

  // prelude + '\n' + instructions comes from the real renderer with no context.
  const bare = renderAivPrompt({
    ...prose,
    words: [],
    context: {},
  })
  const instructionsAt = bare.indexOf('**Translation Instructions:**')
  if (instructionsAt < 0) throw new Error('could not locate the instruction block in the current prompt')
  const prelude = bare.slice(0, instructionsAt).replace(/\n$/, '')
  const instructions = bare.slice(instructionsAt)

  // --- enhanced-aiv-service.buildEnhancedContext ---------------------------
  let enhanced = '\n\n=== ENHANCED CONTEXTUAL INTELLIGENCE ===\n\n'

  if (passageContext.temporal) {
    enhanced += '**Historical Context:**\n'
    enhanced += `- Period: ${passageContext.temporal.historical_period}\n`
    enhanced += `- Writing Date: ${passageContext.temporal.writing_date || 'Unknown'}\n`
    enhanced += `- Cultural Moment: ${passageContext.temporal.cultural_moment || 'Unknown'}\n`
    enhanced += '\n'
  }
  if (passageContext.authorial) {
    enhanced += '**Authorial Context:**\n'
    enhanced += `- Author: ${passageContext.authorial.author}\n`
    if (passageContext.authorial.education) enhanced += `- Education: ${passageContext.authorial.education}\n`
    if (passageContext.authorial.rhetorical_style) {
      enhanced += `- Rhetorical Style: ${passageContext.authorial.rhetorical_style}\n`
    }
    if (passageContext.authorial.theological_concerns?.length > 0) {
      enhanced += `- Theological Concerns: ${passageContext.authorial.theological_concerns.join(', ')}\n`
    }
    enhanced += '\n'
  }
  if (passageContext.political) {
    enhanced += '**Political Context:**\n'
    enhanced += `- Ruling Power: ${passageContext.political.ruling_power || 'Unknown'}\n`
    if (passageContext.political.religious_tensions) enhanced += '- Religious Tensions: Present\n'
    enhanced += '\n'
  }
  if (collected.culturalConcepts.length > 0) {
    enhanced += '**Cultural Concepts Detected:**\n'
    for (const concept of collected.culturalConcepts) {
      enhanced += `- ${concept.concept}: ${concept.ancient_definition || 'N/A'}\n`
      enhanced += `  Modern Bridge: ${concept.modern_bridge || 'N/A'}\n`
      enhanced += `  Translation Note: ${concept.translation_note || 'N/A'}\n`
    }
    enhanced += '\n'
  }
  enhanced += '**Temporal Word Meanings:**\n'
  const temporalWords = words.slice(0, 10)
  for (let index = 0; index < temporalWords.length; index += 1) {
    const word = temporalWords[index]
    const temporal = collected.temporalMeanings[index]
    enhanced += `- ${word.lemma} (${word.strongsNumber}): ${temporal?.meaning ?? word.definition}\n`
    if (temporal?.note) enhanced += `  Note: ${temporal.note}\n`
  }
  enhanced += '\n'

  // --- context-aware-aiv.buildTranslationContext --------------------------
  let semantic = '\n\n=== CONTEXTUAL INTELLIGENCE ===\n\n'
  semantic += '**Passage Context:**\n'
  semantic += `- Book: ${flatContext.book || 'Unknown'}\n`
  semantic += `- Author: ${flatContext.author ?? passageContext.authorial?.author ?? 'Unknown'}\n`
  const date = flatContext.date ?? passageContext.temporal?.writing_date
  if (date) semantic += `- Date: ${date}\n`
  const genre = flatContext.genre ?? passageContext.literary?.genre
  if (genre) semantic += `- Genre: ${genre}\n`
  if (flatContext.audience) semantic += `- Audience: ${flatContext.audience}\n`
  semantic += '\n'

  const allDomains = new Set<string>()
  words.forEach((word) => word.semanticDomains?.forEach((domain) => allDomains.add(domain)))
  if (allDomains.size > 0) {
    semantic += '**Semantic Domains Present:**\n'
    for (const domain of Array.from(allDomains)) semantic += `- ${domain}\n`
    semantic += '\n'
  }

  const bhsaWords = words.filter(
    (word) =>
      word.bhsaClauseDomains.length > 0 ||
      word.bhsaClauseRelations.length > 0 ||
      word.bhsaPhraseFunctions.length > 0,
  )
  if (bhsaWords.length > 0) {
    semantic += '**BHSA Discourse Highlights:**\n'
    for (const word of bhsaWords.slice(0, 12)) {
      semantic += `- ${word.lemma} (${word.strongsNumber}):\n`
      if (word.bhsaClauseDomains.length > 0) {
        semantic += `  Clause Domains: ${word.bhsaClauseDomains.join(', ')}\n`
      }
      if (word.bhsaClauseRelations.length > 0) {
        semantic += `  Clause Relations: ${word.bhsaClauseRelations.join(', ')}\n`
      }
      if (word.bhsaPhraseFunctions.length > 0) {
        semantic += `  Phrase Functions: ${word.bhsaPhraseFunctions.join(', ')}\n`
      }
      if (word.contextWindow) semantic += `  Context Window: ${word.contextWindow}\n`
    }
    semantic += '\n'
  }

  semantic += '**Key Words (with Contextual Meanings):**\n'
  const keyWords = words.slice(0, 10)
  for (let index = 0; index < keyWords.length; index += 1) {
    const word = keyWords[index]
    const sense = intelligence.senses[index]
    semantic += `- ${word.lemma} (${word.strongsNumber}): ${sense?.sense ?? ''}\n`
    semantic += `  Definition: ${word.definition}\n`
    if (word.semanticDomains.length > 0) {
      semantic += `  Semantic Domains: ${word.semanticDomains.join(', ')}\n`
    }
    if (word.frequency) semantic += `  Frequency: ${word.frequency} occurrences in NT\n`
    semantic += '\n'
  }

  for (const evolution of intelligence.semanticEvolution) {
    semantic += `**Semantic Evolution: ${evolution.lemma} (${evolution.strongsNumber})**\n`
    for (const period of evolution.periods) {
      semantic += `- ${period.period}: ${period.meaning}\n`
    }
    semantic += '\n'
  }

  if (intelligence.grammaticalFeatures.length > 0) {
    semantic += '**Notable Grammatical Features:**\n'
    for (const entry of intelligence.grammaticalFeatures) {
      semantic += `- ${entry.lemma}: ${entry.features}\n`
    }
    semantic += '\n'
  }

  // --- route.ts Lexical Highlights ----------------------------------------
  let lexical = '\n\nLexical Highlights:\n'
  for (const word of words.slice(0, 12)) {
    lexical += `- ${word.lemma} (${word.strongsNumber || 'N/A'}): ${word.definition}\n`
    if (word.semanticDomains.length > 0) lexical += `  Domains: ${word.semanticDomains.join(', ')}\n`
    if (word.bhsaClauseDomains.length > 0) {
      lexical += `  Clause Domains: ${word.bhsaClauseDomains.join(', ')}\n`
    }
    if (word.bhsaPhraseFunctions.length > 0) {
      lexical += `  Phrase Functions: ${word.bhsaPhraseFunctions.join(', ')}\n`
    }
    lexical += '\n'
  }

  return `${prelude}${enhanced}${semantic}${lexical}\n\n${instructions}`
}

function definitionBreakdown(words: RouteWord[]): DefinitionBreakdown {
  let definitionChars = 0
  let headChars = 0
  let bdbChars = 0
  let wordsWithBdb = 0
  let wordsWithObjectObject = 0
  for (const word of words) {
    const definition = word.definition || ''
    definitionChars += definition.length
    if (definition.includes('[object Object]')) wordsWithObjectObject += 1
    const markers = ['BDB:', "Strong's Definition:", 'Usage:', 'Variants:'].map((marker) =>
      definition.indexOf(marker),
    )
    const first = markers.filter((index) => index >= 0).sort((a, b) => a - b)[0]
    headChars += first === undefined ? definition.length : first
    const bdb = definition.indexOf('BDB:')
    if (bdb >= 0) {
      bdbChars += definition.length - bdb
      wordsWithBdb += 1
    }
  }
  return { definitionChars, headChars, bdbChars, wordsWithBdb, wordsWithObjectObject }
}

function dryArm(prompt: string): any {
  const { promptFingerprint } = require('../lib/aiv/prompt')
  return {
    promptChars: prompt.length,
    promptFingerprint: promptFingerprint(prompt),
    promptTokens: null,
    completionTokens: null,
    promptCacheHitTokens: null,
    latencyMs: 0,
    costUsd: null,
    claimsAsserted: 0,
    byClass: {},
    verdicts: { supported: 0, contradicted: 0, unresolved: 0, unverifiable: 0 },
    coverage: null,
    status: 'dry-run',
    ledger: null,
    blocked: null,
    stripped: 0,
    claimSet: [],
    translation: '',
    translationChars: 0,
    rawResponseChars: 0,
  }
}

interface RunArmArgs {
  armId: string
  prompt: string
  deepseekKey: string
  reference: string
  language: Language
  tokens: any[]
  chapterLastVerse: number | null
  oracle: any
  interpretAiResponse: (content: string) => any
  verifyAivTranslation: (input: any) => Promise<any>
}

async function runArm(args: RunArmArgs): Promise<any> {
  const startedAt = Date.now()
  const response = await fetch('https://api.deepseek.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${args.deepseekKey}`,
    },
    body: JSON.stringify({
      model: 'deepseek-chat',
      messages: [
        { role: 'system', content: 'You are a biblical translation expert. Always respond with valid JSON.' },
        { role: 'user', content: args.prompt },
      ],
      temperature: 0.3,
      max_tokens: 2000,
    }),
  })
  const latencyMs = Date.now() - startedAt
  if (!response.ok) {
    throw new Error(`${args.reference} ${args.armId}: DeepSeek ${response.status} ${await response.text()}`)
  }
  const data: any = await response.json()
  const content: string = data.choices?.[0]?.message?.content ?? ''
  const usage = data.usage ?? {}

  const interpretation = args.interpretAiResponse(content)
  if (!interpretation.translation) {
    throw new Error(`${args.reference} ${args.armId}: model returned no usable translation`)
  }
  const parsed = interpretation.parsed ?? {}
  const payload = {
    translation: interpretation.translation,
    insights: Array.isArray(parsed.insights) ? parsed.insights : undefined,
    wordStudies: Array.isArray(parsed.wordStudies) ? parsed.wordStudies : undefined,
    ...(typeof parsed.schema === 'string' ? { schema: parsed.schema } : {}),
    ...(typeof parsed.outputLanguage === 'string' ? { outputLanguage: parsed.outputLanguage } : {}),
    ...(Object.prototype.hasOwnProperty.call(parsed, 'claims') ? { claims: parsed.claims } : {}),
  }

  const outcome = await args.verifyAivTranslation({
    payload,
    reference: args.reference,
    language: args.language,
    tokens: args.tokens,
    chapterLastVerse: args.chapterLastVerse,
    oracle: args.oracle,
    origin: 'generated',
  })

  const verdicts = { supported: 0, contradicted: 0, unresolved: 0, unverifiable: 0 }
  const byClass: Record<string, any> = {}
  for (const [name, counts] of Object.entries(outcome.report.byClass as Record<string, any>)) {
    byClass[name] = counts
  }
  for (const result of outcome.results) {
    verdicts[result.verdict as keyof typeof verdicts] += 1
  }
  const asserted = outcome.results.length
  const claimSet = outcome.results.map((result: any) => ({
    id: result.claim.id,
    class: claimClassOf(result),
    text: result.claim.text,
    verdict: result.verdict,
    check: result.check,
    oracle: result.oracle,
    action: result.action,
    evidence: result.evidence,
  }))

  const promptTokens = typeof usage.prompt_tokens === 'number' ? usage.prompt_tokens : null
  const completionTokens = typeof usage.completion_tokens === 'number' ? usage.completion_tokens : null
  const costUsd =
    promptTokens === null || completionTokens === null
      ? null
      : (promptTokens / 1e6) * PRICE_INPUT_PER_M + (completionTokens / 1e6) * PRICE_OUTPUT_PER_M

  return {
    promptChars: args.prompt.length,
    promptFingerprint: require('../lib/aiv/prompt').promptFingerprint(args.prompt),
    promptTokens,
    completionTokens,
    promptCacheHitTokens:
      typeof usage.prompt_cache_hit_tokens === 'number' ? usage.prompt_cache_hit_tokens : null,
    latencyMs,
    costUsd,
    claimsAsserted: asserted,
    byClass,
    verdicts,
    coverage: asserted === 0 ? null : verdicts.supported / asserted,
    status: outcome.report.status,
    ledger: outcome.report.ledger ?? null,
    blocked: outcome.report.blocked?.reason ?? null,
    stripped: outcome.report.stripped.length,
    annotations: outcome.report.annotations.length,
    warnings: outcome.report.warnings,
    claimSet,
    translation: outcome.payload.translation,
    translationChars: outcome.payload.translation.length,
    rawResponseChars: content.length,
  }
}

function claimClassOf(result: any): string {
  switch (result.claim.kind) {
    case 'lexical':
      return `lexical-${result.claim.asserted}`
    case 'citation':
      return 'citation-existence'
    case 'quote':
      return 'quote-occurrence'
    default:
      return result.claim.kind
  }
}

function compareArms(records: any[]): any {
  const totals: Record<string, any> = {}
  const complete = records.filter((record) => record.arms['aiv-1'] && record.arms['aiv-2'])
  const incomplete = records.filter((record) => !record.arms['aiv-1'] || !record.arms['aiv-2'])
  for (const armId of ['aiv-1', 'aiv-2']) {
    const arms = complete.map((record) => record.arms[armId]).filter((arm: any) => arm && !arm.error)
    const asserted = arms.reduce((sum, arm) => sum + arm.claimsAsserted, 0)
    const supported = arms.reduce((sum, arm) => sum + arm.verdicts.supported, 0)
    const contradicted = arms.reduce((sum, arm) => sum + arm.verdicts.contradicted, 0)
    const unresolved = arms.reduce((sum, arm) => sum + arm.verdicts.unresolved, 0)
    const unverifiable = arms.reduce((sum, arm) => sum + arm.verdicts.unverifiable, 0)
    const echo = arms.reduce((sum, arm) => sum + (arm.byClass ? sumEcho(arm.byClass) : 0), 0)
    const promptChars = arms.reduce((sum, arm) => sum + arm.promptChars, 0)
    const promptTokens = arms.reduce((sum, arm) => sum + (arm.promptTokens ?? 0), 0)
    const completionTokens = arms.reduce((sum, arm) => sum + (arm.completionTokens ?? 0), 0)
    const latencyMs = arms.reduce((sum, arm) => sum + arm.latencyMs, 0)
    const costUsd = arms.reduce((sum, arm) => sum + (arm.costUsd ?? 0), 0)
    totals[armId] = {
      asserted,
      supported,
      contradicted,
      unresolved,
      unverifiable,
      echo,
      independent: supported - echo,
      coverage: asserted === 0 ? 0 : supported / asserted,
      independentCoverage: asserted === 0 ? 0 : (supported - echo) / asserted,
      promptChars,
      promptTokens,
      completionTokens,
      latencyMs,
      costUsd: Number(costUsd.toFixed(6)),
    }
  }

  const perVerse = records.map((record) => {
    const a = record.arms['aiv-1']
    const b = record.arms['aiv-2']
    return {
      reference: record.reference,
      'aiv-1': { asserted: a?.claimsAsserted, supported: a?.verdicts.supported, contested: a?.verdicts.contradicted, coverage: a?.coverage },
      'aiv-2': { asserted: b?.claimsAsserted, supported: b?.verdicts.supported, contested: b?.verdicts.contradicted, coverage: b?.coverage },
      supportedDelta: (b?.verdicts.supported ?? 0) - (a?.verdicts.supported ?? 0),
      contradictedDelta: (b?.verdicts.contradicted ?? 0) - (a?.verdicts.contradicted ?? 0),
    }
  })

  const primary = totals['aiv-2'].coverage
  const baseline = totals['aiv-1'].coverage
  const relativeDrop = baseline === 0 ? 0 : (baseline - primary) / baseline
  const coverageOk = primary >= 0.9 * baseline
  const versesWithFourPlus = perVerse.filter((verse) => (verse['aiv-1'].supported ?? 0) >= 4)
  const collapsed = versesWithFourPlus.filter((verse) => (verse['aiv-2'].supported ?? 0) < 2)
  const blockedOnlyInNew = records.filter(
    (record) => record.arms['aiv-2']?.blocked && !record.arms['aiv-1']?.blocked,
  )
  const higherContradiction = perVerse.filter((verse) => verse.contradictedDelta > 0)

  return {
    totals,
    perVerse,
    rule: {
      statement:
        'PASS iff coverage(aiv-2) >= 0.90 * coverage(aiv-1) AND no verse with >= 4 supported claims under aiv-1 falls below 2 under aiv-2; FAIL automatically if any verse is blocked under aiv-2 only. Contradiction increases are reported.',
      coverageOk,
      relativeDrop,
      versesWithFourPlusSupported: versesWithFourPlus.map((verse) => verse.reference),
      collapsedVerses: collapsed.map((verse) => verse.reference),
      blockedOnlyInNew: blockedOnlyInNew.map((record) => record.reference),
      versesWithHigherContradiction: higherContradiction.map((verse) => ({
        reference: verse.reference,
        delta: verse.contradictedDelta,
      })),
      versesCompared: complete.length,
      incompleteVerses: incomplete.map((record) => record.reference),
      passed:
        complete.length === records.length &&
        coverageOk &&
        collapsed.length === 0 &&
        blockedOnlyInNew.length === 0 &&
        higherContradiction.length === 0,
    },
  }
}

function sumEcho(byClass: Record<string, any>): number {
  let total = 0
  for (const counts of Object.values(byClass)) {
    total += typeof counts?.echo === 'number' ? counts.echo : 0
  }
  return total
}

async function probeCache(client: any, stamp: string): Promise<CacheProbe> {
  const total = await client.from('cached_translations').select('id', { count: 'exact', head: true })
  if (total.error) throw new Error(`cache probe failed: ${total.error.message}`)
  const english = await client
    .from('cached_translations')
    .select('id', { count: 'exact', head: true })
    .like('ui_language', 'en%')
  if (english.error) throw new Error(`cache probe failed: ${english.error.message}`)
  const newest = await client
    .from('cached_translations')
    .select('updated_at')
    .order('updated_at', { ascending: false })
    .limit(1)
  if (newest.error) throw new Error(`cache probe failed: ${newest.error.message}`)
  const created = await client
    .from('cached_translations')
    .select('id', { count: 'exact', head: true })
    .gte('created_at', stamp)
  if (created.error) throw new Error(`cache probe failed: ${created.error.message}`)
  const updated = await client
    .from('cached_translations')
    .select('id', { count: 'exact', head: true })
    .gte('updated_at', stamp)
  if (updated.error) throw new Error(`cache probe failed: ${updated.error.message}`)
  return {
    stamp,
    total: total.count ?? -1,
    english: english.count ?? -1,
    createdOnOrAfterStamp: created.count ?? -1,
    updatedOnOrAfterStamp: updated.count ?? -1,
    maxUpdatedAt: (newest.data?.[0] as { updated_at?: string } | undefined)?.updated_at ?? null,
  }
}

interface FetchArgs {
  client: any
  book: string
  canonicalBook: string
  chapter: number
  verse: number
  language: Language
  storedOccurrenceCoordinates: any
  storedOccurrenceVerses: any
  hebrewOccurrenceWord: typeof hebrewOccurrenceWord
  greekOccurrenceWord: typeof greekOccurrenceWord
}

/**
 * The route's word read for the two languages in the sample. The selects and
 * mappings are copied from `app/api/translation/ai/route.ts` so both arms see
 * the words production would print.
 */
async function fetchRouteWords(args: FetchArgs): Promise<RouteWord[]> {
  const variants = require('../utils/book-helpers').getAllPossibleBookNames(args.book)
  const stored = args.storedOccurrenceCoordinates(
    args.canonicalBook,
    args.chapter,
    args.verse,
    args.language,
  )
  if (stored.unresolved) throw new Error(`${args.book} ${args.chapter}:${args.verse} has no stored verse`)

  for (const variant of variants) {
    if (args.language === 'greek') {
      const coordinates = args.storedOccurrenceVerses(
        args.canonicalBook,
        args.chapter,
        args.verse,
        args.language,
      )
      let offset = 0
      const words: RouteWord[] = []
      let failed = false
      for (const coordinate of coordinates) {
        const { data, error } = await args.client
          .from('greek_occurrences')
          .select(GREEK_OCCURRENCE_SELECT)
          .eq('book', variant)
          .eq('chapter', coordinate.chapter)
          .eq('verse', coordinate.verse)
          .eq('text_base', 'na')
          .order('position', { ascending: true })
        if (error) throw new Error(`greek_occurrences: ${error.message}`)
        if (!data || data.length === 0) {
          failed = true
          break
        }
        for (let index = 0; index < data.length; index += 1) {
          const item = data[index] as any
          const localPosition = typeof item.position === 'number' ? item.position : index + 1
          words.push(args.greekOccurrenceWord(item, offset + localPosition, args.language))
        }
        offset += data.length
      }
      if (!failed && words.length > 0) return words
      continue
    }

    if (args.language === 'hebrew') {
      const { data, error } = await args.client
        .from('hebrew_occurrences')
        .select(HEBREW_OCCURRENCE_SELECT)
        .eq('book', variant)
        .eq('chapter', stored.chapter)
        .eq('verse', stored.verse)
        .not('word_index', 'is', null)
        .order('word_index', { ascending: true })
      if (error) throw new Error(`hebrew_occurrences: ${error.message}`)
      if (data && data.length > 0) {
        return (data as any[]).map((item, index) =>
          args.hebrewOccurrenceWord(item, item.word_index ?? index, args.language),
        )
      }
      continue
    }

    throw new Error(`language ${args.language} is not in this sample`)
  }
  throw new Error(`no occurrence rows for ${args.book} ${args.chapter}:${args.verse} (${args.language})`)
}

main().catch((error) => {
  process.stderr.write(
    `\nFAILED: ${error instanceof Error ? (error.stack ?? error.message) : String(error)}\n`,
  )
  process.exit(1)
})

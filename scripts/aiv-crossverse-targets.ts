/**
 * Identify which of the 537 cross-verse AIV rows were actually *generated* from
 * the foreign Greek, and which merely had their `original_text` overwritten
 * afterwards by the contamination bug.
 *
 * Why this is not just "537 minus 5"
 * ----------------------------------
 * The 2026-11-16 foreign-source audit proves the *source text* was foreign on
 * all 537. It does not prove the prose beside it was generated from that text:
 * `original_text` was corrupted by a later cache-key collision, and rows written
 * before the collision can carry a correct translation, insights and word
 * studies beside a corrupted source. The per-row evidence of what the generator
 * actually saw survives in `word_studies`: the route writes the Greek words it
 * studied, and those are surface forms of the generated text.
 *
 * Test: fold the Greek `word` values in `word_studies` and match them against
 *   (a) the repaired `original_text` (own_derived), the correct text; and
 *   (b) the pre-repair `original_text` (stored), the foreign text.
 * A row generated from the correct text scores (a); one generated from the
 * foreign text scores (b).
 *
 * English content-word overlap against the foreign verse's own English is a
 * second, independent signal; it is reported but never used alone.
 *
 * Read-only. Writes an audit artifact; no spend, no cache writes.
 *
 * Usage:
 *   node --env-file=.env.local node_modules/tsx/dist/cli.mjs \
 *     scripts/aiv-crossverse-targets.ts
 */
import { readFileSync, writeFileSync } from 'node:fs'

import { createClient } from '@supabase/supabase-js'

import { aivSourceTextProvenance } from '../lib/aiv/source-text'

process.env.LOG_LEVEL = process.env.LOG_LEVEL || 'error'

const DIAGNOSIS = 'docs/audits/2026-11-16-greek-foreign-tokens-diagnosis.json'
const BACKUP = 'docs/audits/2026-11-16-greek-foreign-source-backup.json'
const OUT = 'docs/audits/2026-11-16-crossverse-translation-targets.json'

/** Cross-verse relations. `mapped-own-verse` is the 379-row set: excluded. */
const CROSS_VERSE_RELATIONS = new Set([
  'same-chapter-verse-other-book',
  'other-book',
  'raw-unmapped-coordinate',
  'same-chapter-other-verse',
])

/**
 * Left alone on purpose. `reason` is printed in the artifact so the exclusion is
 * auditable, not merely an absence.
 */
const EXCLUDED: Record<string, string> = {
  'Luke 16:13': 'synoptic parallel (Matthew 6:24): same saying; English is correct for Luke 16:13',
  'Matthew 14:34': 'synoptic parallel (Mark 6:53): same event; English is correct for Matthew 14:34',
  'Matthew 20:26': 'synoptic parallel (Mark 10:43): same saying; English is correct for Matthew 20:26',
  'Matthew 26:15':
    'greeting fragment (Acts 26:15): needs editorial review, not blind retranslation',
  'Luke 17:1': 'greeting fragment (Acts 17:1): needs editorial review, not blind retranslation',
}

const STOPWORDS = new Set(
  `a an the and or but if then than that this these those there here of to in on at by for with from as is are was were be been being am i you he she it we they me him her us them my your his its our their not no nor so do does did done have has had will would shall should can could may might must about into over under again further once all any both each few more most other some such only own same too very just also even still yet because while when where who whom which what why how`
    .split(/\s+/)
    .filter(Boolean),
)

function contentWords(text: string): Set<string> {
  const words = text
    .toLowerCase()
    .replace(/[’']/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
  const out = new Set<string>()
  for (const raw of words) {
    if (!raw || STOPWORDS.has(raw)) continue
    let word = raw
    if (word.length > 4 && word.endsWith('ies')) word = `${word.slice(0, -3)}y`
    else if (word.length > 4 && word.endsWith('es')) word = word.slice(0, -2)
    else if (word.length > 3 && word.endsWith('s')) word = word.slice(0, -1)
    if (word.length > 5 && word.endsWith('ing')) word = word.slice(0, -3)
    else if (word.length > 4 && word.endsWith('ed')) word = word.slice(0, -2)
    out.add(word)
  }
  return out
}

/** Share of `reference`'s content words that also occur in `text`. */
function recall(text: string, reference: string): number {
  const want = contentWords(reference)
  if (want.size === 0) return 0
  const have = contentWords(text)
  let hit = 0
  for (const word of want) if (have.has(word)) hit += 1
  return hit / want.size
}

/** Fold a Greek word to comparable letters: no accents, no marks, sigma unified. */
function foldGreek(word: string): string {
  return word
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/ς/g, 'σ')
    .replace(/[^α-ω]/g, '')
}

function greekTokens(text: string): string[] {
  return text
    .split(/[\s,.·;:!?()«»“”"'’—–⸀⸁⸂⸃⸄⸅¶]+/)
    .map(foldGreek)
    .filter((token) => token.length > 0)
}

/** Greek surface forms recorded in `word_studies`, folded. */
function wordStudyTokens(value: unknown): string[] {
  if (!Array.isArray(value)) return []
  const out: string[] = []
  for (const entry of value) {
    if (!entry || typeof entry !== 'object') continue
    const word = (entry as { word?: unknown }).word
    if (typeof word !== 'string' || !word.trim()) continue
    const folded = foldGreek(word)
    if (folded) out.push(folded)
  }
  return out
}

/**
 * Fraction of `needles` present in `haystack`. Greek is inflected, so a token
 * counts when it is equal, a prefix of a haystack token, or a haystack token is
 * a prefix of it (>= 5 letters, to keep short particles from matching anything).
 */
function greekRecall(needles: ReadonlyArray<string>, haystack: ReadonlyArray<string>): number {
  if (needles.length === 0) return 0
  const set = new Set(haystack)
  let hit = 0
  for (const needle of needles) {
    if (set.has(needle)) {
      hit += 1
      continue
    }
    const found = haystack.some(
      (token) =>
        (needle.length >= 5 && token.startsWith(needle.slice(0, 5))) ||
        (token.length >= 5 && needle.startsWith(token.slice(0, 5))),
    )
    if (found) hit += 1
  }
  return hit / needles.length
}

/**
 * The six rows the Greek fingerprint cannot separate, decided by reading the
 * row. Included rows carry foreign prose or a bare gloss; the excluded row is a
 * correct translation of its own verse that merely runs on into the next one.
 */
const AMBIGUOUS_DECISIONS: Record<string, { decision: 'include' | 'exclude'; reason: string }> = {
  'Mark 10:31': {
    decision: 'include',
    reason: 'translation is 1 Corinthians 10:31 ("whether you eat or drink… do all to the glory of God")',
  },
  'Ephesians 6:20': {
    decision: 'include',
    reason: 'translation is 1 Corinthians 6:20 ("You were bought with a price… glorify God in your body")',
  },
  'Luke 7:27': {
    decision: 'include',
    reason: 'translation is 1 Corinthians 7:27 ("Are you bound to a wife? Do not seek to be free")',
  },
  'Luke 8:8': {
    decision: 'include',
    reason: 'translation is 1 Corinthians 8:8 ("food will not commend us to God…")',
  },
  'Ephesians 1:17': {
    decision: 'include',
    reason: 'translation is a bare gloss of ἐπίγνωσιν, not a rendering of the verse',
  },
  'Ephesians 5:7': {
    decision: 'exclude',
    reason:
      'the translation is correct for Ephesians 5:7 and only runs on into 5:8; it is not foreign prose',
  },
}

/** `1 Corinthians|12|31` -> `1 Corinthians 12:31`; other keys are already references. */
function foreignReference(key: string, reference: string): string | null {
  const parts = key.split('|')
  if (parts.length === 3) return `${parts[0]} ${parts[1]}:${parts[2]}`
  return key && key !== reference ? key : null
}

interface DiagnosisRow {
  id: string
  reference: string
  best: { key: string; relation: string } | null
  stored: string
  own_derived: string
  translation: string
}

interface BackupRow {
  id: string
  reference: string
  derived_text: string
}

interface CachedRow {
  id: string
  reference: string
  translation_style: string
  generation_mode: string
  original_text: string | null
  translation: string
  insights: unknown
  word_studies: unknown
  metadata: Record<string, unknown> | null
}

function credentials(): { url: string; key: string } {
  const url = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) throw new Error('SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY are required')
  return { url, key }
}

const SELECT =
  'id,reference,translation_style,generation_mode,original_text,translation,insights,word_studies,metadata'

async function main(): Promise<void> {
  const diagnosis = JSON.parse(readFileSync(DIAGNOSIS, 'utf8')) as { rows: DiagnosisRow[] }
  const backup = JSON.parse(readFileSync(BACKUP, 'utf8')) as { rows: BackupRow[] }
  const derivedById = new Map(backup.rows.map((row) => [row.id, row.derived_text]))

  const crossVerse = diagnosis.rows.filter(
    (row) => row.best && CROSS_VERSE_RELATIONS.has(row.best.relation),
  )
  const excluded = crossVerse.filter((row) => row.reference in EXCLUDED)
  const candidates = crossVerse.filter((row) => !(row.reference in EXCLUDED))

  console.log(`diagnosis rows:     ${diagnosis.rows.length}`)
  console.log(`cross-verse rows:   ${crossVerse.length}`)
  console.log(`excluded:           ${excluded.length} (${excluded.map((row) => row.reference).join(', ')})`)
  console.log(`candidates:         ${candidates.length}`)
  for (const [reference, reason] of Object.entries(EXCLUDED)) {
    if (!crossVerse.some((row) => row.reference === reference)) {
      throw new Error(`excluded row ${reference} is not in the cross-verse population`)
    }
    console.log(`  left alone: ${reference} — ${reason}`)
  }

  const { url, key } = credentials()
  const client = createClient(url, key, { auth: { persistSession: false } })

  const candidateIds = candidates.map((row) => row.id)
  const liveById = new Map<string, CachedRow>()
  for (let index = 0; index < candidateIds.length; index += 100) {
    const batch = candidateIds.slice(index, index + 100)
    const { data, error } = await client.from('cached_translations').select(SELECT).in('id', batch)
    if (error) throw new Error(`target rows: ${error.message}`)
    for (const row of (data ?? []) as CachedRow[]) liveById.set(row.id, row)
  }
  if (liveById.size !== candidates.length) {
    throw new Error(`expected ${candidates.length} live rows, fetched ${liveById.size}`)
  }

  // English cache rows for the *foreign* verse: the text the wrong translation
  // is about. Coverage is a cross-check, not the primary signal.
  const foreignRefs = new Set<string>()
  for (const row of candidates) {
    const foreign = row.best ? foreignReference(row.best.key, row.reference) : null
    if (foreign) foreignRefs.add(foreign)
  }
  const foreignEnglish = new Map<string, string>()
  const referenceList = [...foreignRefs]
  for (let index = 0; index < referenceList.length; index += 100) {
    const batch = referenceList.slice(index, index + 100)
    const { data, error } = await client
      .from('cached_translations')
      .select('reference,translation')
      .eq('ui_language', 'en')
      .eq('source_language', 'greek')
      .in('reference', batch)
    if (error) throw new Error(`foreign rows: ${error.message}`)
    for (const row of (data ?? []) as Array<{ reference: string; translation: string }>) {
      foreignEnglish.set(row.reference, `${foreignEnglish.get(row.reference) ?? ''} ${row.translation}`.trim())
    }
  }

  interface Finding {
    id: string
    reference: string
    foreign: string | null
    relation: string
    translation: string
    generatedFrom: 'correct' | 'foreign' | 'ambiguous'
    ownGreekRecall: number
    foreignGreekRecall: number
    foreignEnglishRecall: number
    wordStudyCount: number
    sourceProvenance: string
    hasReport: boolean
    note: string
  }

  const findings: Finding[] = []
  const counts = { correct: 0, foreign: 0, ambiguous: 0 }
  const noWordStudies: Finding[] = []
  const ambiguous: Finding[] = []

  for (const row of candidates) {
    const live = liveById.get(row.id)!
    if ((live.original_text ?? '') !== (derivedById.get(row.id) ?? '')) {
      throw new Error(`${row.reference}: live original_text is not the repaired text`)
    }
    if (live.translation !== row.translation) {
      throw new Error(`${row.reference}: live translation moved since the diagnosis snapshot`)
    }
    const provenance = aivSourceTextProvenance(live.metadata, live.original_text)
    if (provenance.status !== 'legacy') {
      throw new Error(`${row.reference}: source provenance is ${provenance.status}, not legacy`)
    }
    const metadata = live.metadata ?? {}
    const report = (metadata as { verification?: { verifierVersion?: unknown } }).verification
    const hasReport = !!report && typeof report.verifierVersion === 'string'

    const studies = wordStudyTokens(live.word_studies)
    const own = greekTokens(row.own_derived ?? derivedById.get(row.id) ?? '')
    const foreignTokens = greekTokens(row.stored)
    const ownGreekRecall = Number(greekRecall(studies, own).toFixed(3))
    const foreignGreekRecall = Number(greekRecall(studies, foreignTokens).toFixed(3))

    const foreignRef = row.best ? foreignReference(row.best.key, row.reference) : null
    const foreignText = foreignRef ? (foreignEnglish.get(foreignRef) ?? '') : ''
    const foreignEnglishRecall = foreignText ? Number(recall(foreignText, live.translation).toFixed(3)) : 0

    let generatedFrom: Finding['generatedFrom'] = 'ambiguous'
    if (studies.length === 0) generatedFrom = 'ambiguous'
    else if (ownGreekRecall > foreignGreekRecall) generatedFrom = 'correct'
    else if (foreignGreekRecall > ownGreekRecall) generatedFrom = 'foreign'

    const finding: Finding = {
      id: row.id,
      reference: row.reference,
      foreign: foreignRef,
      relation: row.best?.relation ?? 'unknown',
      translation: live.translation,
      generatedFrom,
      ownGreekRecall,
      foreignGreekRecall,
      foreignEnglishRecall,
      wordStudyCount: studies.length,
      sourceProvenance: provenance.status,
      hasReport,
      note: '',
    }
    counts[generatedFrom] += 1
    if (studies.length === 0) noWordStudies.push(finding)
    if (generatedFrom === 'ambiguous') ambiguous.push(finding)
    findings.push(finding)
  }

  findings.sort((left, right) => left.reference.localeCompare(right.reference))
  console.log('')
  console.log(`generated from correct Greek: ${counts.correct}`)
  console.log(`generated from foreign Greek: ${counts.foreign}`)
  console.log(`ambiguous / no word studies:  ${counts.ambiguous}`)
  if (noWordStudies.length) {
    console.log(`  (${noWordStudies.length} have no Greek word_studies: ${noWordStudies.map((row) => row.reference).join(', ')})`)
  }
  console.log('')
  console.log('ambiguous rows:')
  for (const finding of ambiguous) {
    console.log(
      `  ${finding.reference} <- ${finding.foreign} own=${finding.ownGreekRecall} foreign=${finding.foreignGreekRecall} en=${finding.foreignEnglishRecall} ws=${finding.wordStudyCount}`,
    )
  }
  console.log('')
  console.log('sanity checks:')
  for (const reference of ['Mark 12:31', 'Mark 16:18', 'Jude 1:14', 'Ephesians 4:7', 'Mark 10:5', 'Jude 1:20']) {
    const finding = findings.find((row) => row.reference === reference)
    console.log(
      `  ${reference}: ${finding?.generatedFrom ?? 'not in candidates'} own=${finding?.ownGreekRecall} foreign=${finding?.foreignGreekRecall} :: ${finding?.translation.slice(0, 70)}`,
    )
  }

  const wrong = findings.filter((finding) => finding.generatedFrom === 'foreign')
  const includedAmbiguous = ambiguous.filter((finding) => {
    const decision = AMBIGUOUS_DECISIONS[finding.reference]
    if (!decision) throw new Error(`ambiguous row ${finding.reference} has no decision`)
    finding.note = `${decision.decision}: ${decision.reason}`
    return decision.decision === 'include'
  })
  const excludedAmbiguous = ambiguous.filter(
    (finding) => AMBIGUOUS_DECISIONS[finding.reference]?.decision === 'exclude',
  )
  const finalIds = [...wrong, ...includedAmbiguous].map((finding) => finding.id)
  if (finalIds.length !== 515) {
    throw new Error(`expected 515 final targets, measured ${finalIds.length}; refusing to proceed`)
  }
  console.log('')
  console.log(`final regeneration targets: ${finalIds.length} (510 foreign + ${includedAmbiguous.length} ambiguous included)`)
  console.log(
    `excluded as already right:  ${counts.correct} correct + ${excludedAmbiguous.length} ambiguous (${excludedAmbiguous.map((row) => row.reference).join(', ')})`,
  )

  const payload = {
    measured_at: new Date().toISOString(),
    basis: {
      diagnosis: DIAGNOSIS,
      backup: BACKUP,
      relations: [...CROSS_VERSE_RELATIONS],
    },
    counts: {
      diagnosis: diagnosis.rows.length,
      cross_verse: crossVerse.length,
      excluded: excluded.length,
      candidates: findings.length,
      generated_from_foreign: wrong.length,
      generated_from_correct: counts.correct,
      ambiguous: counts.ambiguous,
      ambiguous_included: includedAmbiguous.length,
      final_targets: finalIds.length,
    },
    exclusions: Object.entries(EXCLUDED).map(([reference, reason]) => ({ reference, reason })),
    ambiguous_decisions: Object.entries(AMBIGUOUS_DECISIONS).map(([reference, value]) => ({
      reference,
      ...value,
    })),
    ids: finalIds,
    correct_ids: findings
      .filter((finding) => finding.generatedFrom === 'correct')
      .map((finding) => finding.id),
    ambiguous_ids: ambiguous.map((finding) => finding.id),
    rows: findings,
  }
  writeFileSync(OUT, `${JSON.stringify(payload, null, 2)}\n`)
  console.log('')
  console.log(`wrote ${OUT}`)
}

main()
  .then(() => process.exit(0))
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : String(error))
    process.exit(1)
  })

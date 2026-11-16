/**
 * Morphology: does the corpus parse exhibit the construction the model named?
 *
 * The mapping below is copied from `scripts/lib/curriculum-morphology.ts`
 * (`greekConstructions`/`hebrewConstructions` and the code tables they read),
 * not imported: that module imports the four language courses and
 * `fidelity-audit` → `scripture-text` → `node:fs`. Pulling the entire curriculum
 * into a request bundle to read one map is not a dependency worth having.
 * `tests/verification/claims.test.ts` asserts the two mappings agree for every
 * code the recorded fixtures carry, so a drift is a failing test rather than a
 * silent divergence.
 *
 * The *check* is sound on the code: `V-IAI-3S` is imperfect, `HVqp3ms` is Qal
 * perfect, `AVqrmsa` is Peal participle. What is weak is attribution: a note
 * that says "the aorist here" may be describing a different word in the verse.
 * The severity policy therefore annotates a contradiction and never strips
 * (docs/runtime-ai-verification.md §3.4).
 */
import type { Language } from './types'

type MorphLanguage = Language

const GREEK_TENSE: Record<string, string> = {
  P: 'present',
  I: 'imperfect',
  F: 'future',
  A: 'aorist',
  R: 'perfect',
  L: 'pluperfect',
}
const GREEK_VOICE: Record<string, string> = {
  A: 'active',
  M: 'middle',
  P: 'passive',
  N: 'middle-passive',
  E: 'middle-passive',
  D: 'middle',
  O: 'passive',
}
const GREEK_MOOD: Record<string, string> = {
  I: 'indicative',
  S: 'subjunctive',
  O: 'optative',
  M: 'imperative',
  N: 'infinitive',
  P: 'participle',
}
const GREEK_CASE: Record<string, string> = {
  N: 'nominative',
  G: 'genitive',
  D: 'dative',
  A: 'accusative',
  V: 'vocative',
}

const HEBREW_STEM_CODES: Array<[string, string]> = [
  ['q', 'qal'],
  ['N', 'niphal'],
  ['p', 'piel'],
  ['P', 'pual'],
  ['h', 'hiphil'],
  ['H', 'hophal'],
  ['t', 'hithpael'],
  ['o', 'polel'],
]
const ARAMAIC_STEM_CODES: Array<[string, string]> = [
  ['q', 'peal'],
  ['Q', 'peil'],
  ['p', 'pael'],
  ['P', 'ithpaal'],
  ['M', 'ithpaal'],
  ['a', 'haphel'],
  ['h', 'haphel'],
  ['s', 'shaphel'],
  ['e', 'shaphel'],
  ['H', 'hophal'],
  ['i', 'ithpeel'],
  ['u', 'ithpeel'],
]

const CONJUGATIONS: Record<string, string> = {
  p: 'perfect',
  q: 'sequential-perfect',
  i: 'imperfect',
  w: 'sequential-imperfect',
  h: 'cohortative',
  j: 'jussive',
  v: 'imperative',
  r: 'participle',
  s: 'participle',
  a: 'infinitive-absolute',
  c: 'infinitive-construct',
}

function stemMap(language: Language): Map<string, string> {
  const table = language === 'aramaic' ? ARAMAIC_STEM_CODES : HEBREW_STEM_CODES
  return new Map(table)
}

/**
 * Every TAGNT part of speech that can carry a case ending.
 *
 * The list is exact, not a prefix test: `PRT-N` (the negative particle) and
 * `PREP` both start with `P`, and reading the `N` of `PRT-N` as a case was how
 * μή came to be "parsed PRT-N (case nominative)" in every stored annotation.
 */
const GREEK_CASE_HEADS: ReadonlySet<string> = new Set([
  'N',
  'A',
  'T',
  'D',
  'R',
  'I',
  'X',
  'K',
  'C',
  'Q',
  'F',
  'S',
  'P',
])

/**
 * The case a TAGNT chunk names.
 *
 * Nouns, articles and most pronouns put the case first (`N-NSF`, `T-NSM`,
 * `D-GPN`, `R-ASN`, `I-ASN`). Personal and possessive pronouns put person
 * first (`P-1AS`, `F-3NSM`, `S-2SNSN`), so the case is the first case letter
 * after the person digit rather than the first character. Both shapes are read
 * by looking for the first case letter in the chunk; the six case letters do
 * not occur in these chunks for anything else.
 */
function greekCase(chunk: string | undefined): string | null {
  if (!chunk) return null
  const letter = chunk.match(/[NGDAV]/)?.[0]
  const name = letter ? GREEK_CASE[letter] : null
  return name ? `greek.case.${name}` : null
}

export function greekConstructions(morph: string): string[] {
  const code = morph.trim()
  const out = new Set<string>()
  if (!code || code === 'Grammar') return []
  if (code.startsWith('V-')) {
    const parts = code.split('-')
    const tvm = (parts[1] ?? '').replace(/^\d+/, '')
    const tense = GREEK_TENSE[tvm[0] ?? '']
    const voice = GREEK_VOICE[tvm[1] ?? '']
    const mood = GREEK_MOOD[tvm[2] ?? '']
    if (tense) out.add(`greek.tense.${tense}`)
    if (voice) out.add(`greek.voice.${voice}`)
    if (mood) out.add(`greek.mood.${mood}`)
    if (mood === 'participle') {
      const kase = greekCase(parts[2])
      if (kase) out.add(kase)
    }
    return [...out]
  }
  const [head, chunk] = code.split('-')
  if (!head || !GREEK_CASE_HEADS.has(head)) return []
  const kase = greekCase(chunk)
  if (kase) out.add(kase)
  return [...out]
}

/** True when the mood field of a Greek verb code is participle (`P`). */
function isGreekParticiple(code: string): boolean {
  if (!code.startsWith('V-')) return false
  const tvm = (code.split('-')[1] ?? '').replace(/^\d+/, '')
  return tvm[2] === 'P'
}

/**
 * Can this parsing carry this construction at all?
 *
 * The check answers attribution, not truth: a preposition's parsing never
 * carries a case, so "διά with the genitive" cannot be a claim about διά — the
 * genitive belongs to the noun it governs. Likewise an article's parsing never
 * carries a mood, so "the article with the participle" is not a claim that ὁ is
 * a participle. When no matched token could express the construction, the note
 * is about another word and the honest verdict is unresolved, not false.
 */
export function morphCarriesConstruction(
  language: Language,
  morph: string,
  construction: string,
): boolean {
  const code = morph.trim()
  if (!code) return false
  if (language === 'greek') {
    const head = code.split('-')[0] ?? ''
    if (construction.startsWith('greek.case.')) {
      if (head === 'V') return isGreekParticiple(code)
      return GREEK_CASE_HEADS.has(head)
    }
    if (
      construction.startsWith('greek.tense.') ||
      construction.startsWith('greek.voice.') ||
      construction.startsWith('greek.mood.')
    ) {
      return head === 'V'
    }
    return false
  }

  const segments = code.split('/').map((segment, index) => {
    let text = segment
    if (index === 0 && (text.startsWith('H') || text.startsWith('A'))) text = text.slice(1)
    return text
  })
  if (/\.(stem|conjugation)\./.test(construction)) {
    return segments.some((text) => text[0] === 'V')
  }
  if (/\.state\.(construct|absolute|determined)$/.test(construction)) {
    return segments.some(
      (text) => text[0] === 'N' || text[0] === 'A' || (text[0] === 'V' && (text[2] === 'r' || text[2] === 's')),
    )
  }
  if (construction.endsWith('.article.definite')) {
    return segments.some((text) => (text[0] === 'T' || text[0] === 'R') && text[1] === 'd')
  }
  if (construction.endsWith('.particle.object-marker')) {
    return segments.some((text) => text[0] === 'T' && text[1] === 'o')
  }
  if (construction.endsWith('.suffix.pronominal')) {
    return segments.some((text) => text[0] === 'S')
  }
  return false
}

function nounState(letter: string | undefined, language: Language): string | null {
  if (letter === 'c') return `${language}.state.construct`
  if (letter === 'd') return `${language}.state.determined`
  if (letter === 'a') return `${language}.state.absolute`
  return null
}

export function hebrewConstructions(morph: string, language: 'hebrew' | 'aramaic'): string[] {
  const code = morph.trim()
  const out = new Set<string>()
  if (!code) return []
  const stems = stemMap(language)
  code.split('/').forEach((segment, index) => {
    let text = segment
    if (index === 0 && (text.startsWith('H') || text.startsWith('A'))) text = text.slice(1)
    if (!text) return
    const pos = text[0]
    if (pos === 'V') {
      const stem = stems.get(text[1] ?? '')
      const conjugation = CONJUGATIONS[text[2] ?? '']
      if (stem) out.add(`${language}.stem.${stem}`)
      if (conjugation) out.add(`${language}.conjugation.${conjugation}`)
      if (text[2] === 'r' || text[2] === 's') {
        const state = nounState(text[text.length - 1], language)
        if (state) out.add(state)
      }
      return
    }
    if (pos === 'N' || pos === 'A') {
      const state = nounState(text[text.length - 1], language)
      if (state) out.add(state)
      return
    }
    if (pos === 'T') {
      if (text[1] === 'd' && language === 'hebrew') out.add(`${language}.article.definite`)
      if (text[1] === 'o') out.add(`${language}.particle.object-marker`)
      return
    }
    if (pos === 'R' && text[1] === 'd' && language === 'hebrew') {
      out.add(`${language}.article.definite`)
      return
    }
    if (pos === 'S') out.add(`${language}.suffix.pronominal`)
  })
  return [...out]
}

export function constructionsForMorph(language: Language, morph: string | null | undefined): string[] {
  if (!morph) return []
  return language === 'greek' ? greekConstructions(morph) : hebrewConstructions(morph, language)
}

/** Human-readable parse of a source morphology string, for evidence lines. */
export function describeMorph(language: Language, morph: string | null | undefined): string {
  if (!morph) return 'no parsing'
  const ids = constructionsForMorph(language, morph)
  if (!ids.length) return morph
  return `${morph} (${ids.map((id) => id.split('.').slice(1).join(' ')).join(', ')})`
}

/**
 * Terms a model actually uses when it names a construction, and the id each
 * maps to. Deliberately narrower than the curriculum's patterns: a thesis
 * chapter that says "a perfect example" must not become a grammar claim. Only
 * terms in this table are extracted; anything else is prose and is not checked.
 */
export interface MorphTerm {
  id: string
  label: string
  pattern: RegExp
}

const GREEK_TERMS: MorphTerm[] = [
  { id: 'greek.tense.present', label: 'present', pattern: /\bpresent\s+(?:tense|indicative|infinitive|imperative|subjunctive|optative|participle|stem|form|verb)\b|\b(?:the|this)\s+present\b/ },
  { id: 'greek.tense.imperfect', label: 'imperfect', pattern: /\bimperfect\b/ },
  { id: 'greek.tense.future', label: 'future', pattern: /\bfuture\s+(?:tense|indicative|infinitive|participle|verb|form)\b/ },
  { id: 'greek.tense.aorist', label: 'aorist', pattern: /\baorist\b/ },
  { id: 'greek.tense.perfect', label: 'perfect', pattern: /\bperfect\s+(?:tense|indicative|infinitive|imperative|subjunctive|optative|participle|active|middle|passive|stem|form|verb)\b|\b(?:the|this)\s+perfect\s+(?:tense|form|verb)\b/ },
  { id: 'greek.tense.pluperfect', label: 'pluperfect', pattern: /\bpluperfect\b/ },
  { id: 'greek.voice.active', label: 'active', pattern: /\bactive\s+(?:voice|verb|form|participle|indicative)\b/ },
  { id: 'greek.voice.middle', label: 'middle', pattern: /\bmiddle\s+(?:voice|verb|form|participle|indicative)\b|\bdeponent\b/ },
  { id: 'greek.voice.passive', label: 'passive', pattern: /\bpassive\s+(?:voice|verb|form|participle|indicative)\b/ },
  { id: 'greek.voice.middle-passive', label: 'middle/passive', pattern: /\bmiddle[\s/-]*(?:or|and)?\s*passive\b/ },
  { id: 'greek.mood.indicative', label: 'indicative', pattern: /\bindicative\b/ },
  { id: 'greek.mood.subjunctive', label: 'subjunctive', pattern: /\bsubjunctive\b/ },
  { id: 'greek.mood.optative', label: 'optative', pattern: /\boptative\b/ },
  { id: 'greek.mood.imperative', label: 'imperative', pattern: /\bimperative\s+(?:mood|verb|form)\b|\b(?:the|an?)\s+imperative\b/ },
  { id: 'greek.mood.infinitive', label: 'infinitive', pattern: /\binfinitive\b/ },
  { id: 'greek.mood.participle', label: 'participle', pattern: /\bparticiple\b/ },
  { id: 'greek.case.nominative', label: 'nominative', pattern: /\bnominative\b/ },
  { id: 'greek.case.genitive', label: 'genitive', pattern: /\bgenitive\b/ },
  { id: 'greek.case.dative', label: 'dative', pattern: /\bdative\b/ },
  { id: 'greek.case.accusative', label: 'accusative', pattern: /\baccusative\b/ },
  { id: 'greek.case.vocative', label: 'vocative', pattern: /\bvocative\b/ },
]

const STEM_TERMS: Array<[string, string]> = [
  ['qal', 'qal'],
  ['niphal', 'niphal'],
  ['piel', 'piel'],
  ['pual', 'pual'],
  ['hiphil', 'hiphil'],
  ['hophal', 'hophal'],
  ['hithpael', 'hithpael'],
  ['polel', 'polel'],
  ['peal', 'peal'],
  ["pe'al", 'peal'],
  ['peil', 'peil'],
  ['pael', 'pael'],
  ["pa'el", 'pael'],
  ['ithpaal', 'ithpaal'],
  ['hithpaal', 'ithpaal'],
  ['haphel', 'haphel'],
  ['aphel', 'haphel'],
  ['shaphel', 'shaphel'],
  ['saphel', 'shaphel'],
  ['ithpeel', 'ithpeel'],
  ['hithpeel', 'ithpeel'],
]

function semiticTerms(language: 'hebrew' | 'aramaic'): MorphTerm[] {
  const stems: MorphTerm[] = STEM_TERMS.filter(([, name]) =>
    language === 'aramaic'
      ? ['peal', 'peil', 'pael', 'ithpaal', 'haphel', 'shaphel', 'hophal', 'ithpeel'].includes(name)
      : ['qal', 'niphal', 'piel', 'pual', 'hiphil', 'hophal', 'hithpael', 'polel'].includes(name)
  ).map(([text, name]) => ({
    id: `${language}.stem.${name}`,
    label: text,
    pattern: new RegExp(`\\b${text.replace("'", "['’]?")}\\b`, 'i'),
  }))
  const terms: MorphTerm[] = [
    ...stems,
    { id: `${language}.conjugation.perfect`, label: 'perfect', pattern: /\b(?:qal|niphal|piel|pual|hiphil|hophal|hithpael|polel|peal|peil|pael|ithpaal|haphel|aphel|shaphel|ithpeel|hophal)\s+perfect\b|\bperfect\s+(?:conjugation|aspect|verb|form)\b/i },
    { id: `${language}.conjugation.sequential-perfect`, label: 'sequential perfect', pattern: /\b(?:sequential\s+perfect|weqatal|waw\s+consecutive\s+perfect)\b/i },
    { id: `${language}.conjugation.imperfect`, label: 'imperfect', pattern: /\bimperfect\b/i },
    { id: `${language}.conjugation.sequential-imperfect`, label: 'sequential imperfect', pattern: /\b(?:sequential\s+imperfect|wayyiqtol|waw\s+consecutive)\b/i },
    { id: `${language}.conjugation.cohortative`, label: 'cohortative', pattern: /\bcohortative\b/i },
    { id: `${language}.conjugation.jussive`, label: 'jussive', pattern: /\bjussive\b/i },
    { id: `${language}.conjugation.imperative`, label: 'imperative', pattern: /\bimperative\b/i },
    { id: `${language}.conjugation.participle`, label: 'participle', pattern: /\bparticiple\b/i },
    { id: `${language}.conjugation.infinitive-absolute`, label: 'infinitive absolute', pattern: /\binfinitive\s+absolute\b/i },
    { id: `${language}.conjugation.infinitive-construct`, label: 'infinitive construct', pattern: /\binfinitive\s+construct\b/i },
    { id: `${language}.state.construct`, label: 'construct state', pattern: /\bconstruct\s+(?:state|chain|form|plural|singular|noun|nouns|phrase)\b|\bin\s+(?:the\s+)?construct\b/i },
    { id: `${language}.state.absolute`, label: 'absolute state', pattern: /\babsolute\s+(?:state|form|noun|nouns)\b/i },
    { id: `${language}.suffix.pronominal`, label: 'pronominal suffix', pattern: /\b(?:pronominal|object|possessive)\s+suffix\b|\bsuffix\s+pronoun\b/i },
    { id: `${language}.particle.object-marker`, label: 'object marker', pattern: /\b(?:direct\s+)?object\s+marker\b/i },
  ]
  if (language === 'hebrew') {
    terms.push({ id: 'hebrew.article.definite', label: 'definite article', pattern: /\bdefinite\s+article\b/i })
  } else {
    terms.push({ id: 'aramaic.state.determined', label: 'determined', pattern: /\b(?:determined|emphatic)\s+(?:state|ending|form)\b/i })
  }
  return terms
}

const TERMS: Record<Language, MorphTerm[]> = {
  greek: GREEK_TERMS,
  hebrew: semiticTerms('hebrew'),
  aramaic: semiticTerms('aramaic'),
}

export function morphTerms(language: Language): MorphTerm[] {
  return TERMS[language]
}

/** Every construction id this catalogue can check. */
export function knownConstructionIds(language: Language): Set<string> {
  return new Set(TERMS[language].map((term) => term.id))
}

const LABELS: Record<string, string> = {
  'greek.tense.present': 'present',
  'greek.tense.imperfect': 'imperfect',
  'greek.tense.future': 'future',
  'greek.tense.aorist': 'aorist',
  'greek.tense.perfect': 'perfect',
  'greek.tense.pluperfect': 'pluperfect',
  'greek.voice.active': 'active',
  'greek.voice.middle': 'middle',
  'greek.voice.passive': 'passive',
  'greek.voice.middle-passive': 'middle/passive',
  'greek.mood.indicative': 'indicative',
  'greek.mood.subjunctive': 'subjunctive',
  'greek.mood.optative': 'optative',
  'greek.mood.imperative': 'imperative',
  'greek.mood.infinitive': 'infinitive',
  'greek.mood.participle': 'participle',
}

export function constructionLabel(id: string): string {
  if (LABELS[id]) return LABELS[id]
  const parts = id.split('.')
  return parts[parts.length - 1].replace(/-/g, ' ')
}

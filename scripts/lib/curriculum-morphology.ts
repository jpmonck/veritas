/**
 * The prerequisite model behind `npm run report:prerequisites`.
 *
 * The question this answers is narrower than "does the curriculum contain a
 * construction early". It is: does a lesson *apply* a construction before any
 * lesson *explains* it? The distinction is the whole calibration, because a
 * reader lesson on Genesis 1 contains a construct chain whether or not it
 * teaches construct chains, and a Greek reader lesson quotes aorist verbs long
 * before the word "aorist" is useful. Merely exhibiting a form is not a
 * prerequisite.
 *
 * Two signals are therefore kept apart by *field*, never by guesswork about a
 * sentence:
 *
 *   EXPOSITORY  title, aim, practices, note titles and bodies, step titles and
 *               bodies, check answers, synthesis prose. This is where a lesson
 *               explains a term ("The nun at the front is the mark of the
 *               niphal"). The first lesson whose expository text names a
 *               construction is the lesson that teaches it.
 *
 *   LABEL       line notes and check prompts. A line note that says
 *               "Nominative." labels the form in front of the reader; a check
 *               prompt that asks "What mood is עֲשֵׂה?" demands the term. These
 *               fields apply a term, and only apply it, when the lesson's own
 *               expository text never names it.
 *
 * A candidate violation is a lesson that both exhibits a construction (proven
 * from the contiguous morphology of the words it quotes) and labels it in a
 * LABEL field, while no earlier lesson names it in EXPOSITORY prose. The
 * morphology comes from the corpus, not from the lesson's prose:
 * `auditLines` in fidelity-audit.ts already recovers the exact source run a
 * quotation matched, and the `matchedMorph` column added beside
 * `matchedStrongs` is that run's parsing, so there is no third parser here.
 *
 * The corpus is the ground truth and the prose is the intent. That is why a
 * construction can be exhibited 400 times and never be a prerequisite: the
 * reader is reading the text, not naming its grammar. The report prints that
 * exhibition/explanation lag as a number, but it does not call it a defect.
 * Only a LABEL before any EXPOSITION is a defect candidate, and the commit that
 * introduced this file records the hand precision study of every candidate.
 *
 * The field split cannot see a line note that explains in the same breath as it
 * labels ("Nominative. ὁ λόγος is the subject."). That case is why the first
 * run left four candidates and zero defects: two notes explain the form and two
 * are bare tags ("Genitive.", "Qal participle ms.") that no question depends
 * on. The report says candidate, not violation, for exactly that reason; a gate
 * over it would fail on note style rather than learning order.
 *
 * Ordering is the order a learner meets the lessons, not the order of module
 * arrays: stages in ladder order, then the chapters the course home renders
 * (`lessonChapters`), then the lessons inside each chapter. Chapter grouping
 * can merge a later occurrence of an earlier chapter, which moves that lesson
 * forward in the learner's map; `arrayPosition` is kept beside it so the report
 * can show where the two disagree.
 */
import type { CourseLesson, LanguageCourse } from '../../lib/language-courses/types'
import { lessonChapters, lessonStageId, lessonsForStage } from '../../lib/language-courses/chapters'
import { collectCourseLines } from './course-lines'
import { auditLines, type LineResult } from './fidelity-audit'
import type { Corpus } from './scripture-text'
import { parseReference } from './scripture-reference'

export type MorphLanguage = 'greek' | 'hebrew' | 'aramaic'

export type ConstructionFamily =
  | 'tense'
  | 'voice'
  | 'mood'
  | 'case'
  | 'stem'
  | 'conjugation'
  | 'state'
  | 'article'
  | 'suffix'
  | 'particle'

export interface Construction {
  id: string
  label: string
  family: ConstructionFamily
  /**
   * Patterns that name the construction. They are deliberately narrower than
   * the construction's full linguistic description: a pattern that also
   * matches an unrelated English word ("construct the ark", "a perfect day",
   * "the present age") would move the first-teaching point and invent a
   * violation. Keep the naming surface, not the vocabulary field.
   */
  patterns: RegExp[]
}

const word = (text: string): RegExp =>
  new RegExp(`\\b${text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i')

interface Spec {
  id: string
  label: string
  family: ConstructionFamily
  patterns: RegExp[]
}

/* Greek */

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
  // TAGNT uses N and E for the syncretic middle/passive, D for a middle-only
  // deponent and O for a passive-only deponent.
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

const GREEK_SPECS: Spec[] = [
  {
    id: 'greek.tense.present',
    label: 'present tense',
    family: 'tense',
    patterns: [
      /\bpresent\s+(?:tense|indicative|active|middle|passive|participle|infinitive|imperative|subjunctive|optative|stem|form|system|time|verb|prohibition)\b/i,
      /\b(?:the|a|this|that)\s+present\b/i,
    ],
  },
  { id: 'greek.tense.imperfect', label: 'imperfect tense', family: 'tense', patterns: [/\bimperfect\b/i] },
  { id: 'greek.tense.future', label: 'future tense', family: 'tense', patterns: [/\bfuture\b/i] },
  { id: 'greek.tense.aorist', label: 'aorist tense', family: 'tense', patterns: [/\baorist\b/i] },
  { id: 'greek.tense.perfect', label: 'perfect tense', family: 'tense', patterns: [/\bperfect\b/i] },
  { id: 'greek.tense.pluperfect', label: 'pluperfect tense', family: 'tense', patterns: [/\bpluperfect\b/i] },
  { id: 'greek.voice.active', label: 'active voice', family: 'voice', patterns: [/\bactive\b/i] },
  {
    id: 'greek.voice.middle',
    label: 'middle voice',
    family: 'voice',
    patterns: [/\bmiddle\b(?!\s+(?:of|in|between)\b)/i],
  },
  { id: 'greek.voice.passive', label: 'passive voice', family: 'voice', patterns: [/\bpassive\b/i] },
  {
    id: 'greek.voice.middle-passive',
    label: 'middle/passive voice',
    family: 'voice',
    patterns: [
      /\bmiddle\s*(?:or|\/|and)\s*passive\b/i,
      /\bmiddle-passive\b/i,
      /\bdeponent\b/i,
    ],
  },
  { id: 'greek.mood.indicative', label: 'indicative mood', family: 'mood', patterns: [/\bindicative\b/i] },
  { id: 'greek.mood.subjunctive', label: 'subjunctive mood', family: 'mood', patterns: [/\bsubjunctive\b/i] },
  { id: 'greek.mood.optative', label: 'optative mood', family: 'mood', patterns: [/\boptative\b/i] },
  { id: 'greek.mood.imperative', label: 'imperative mood', family: 'mood', patterns: [/\bimperative\b/i] },
  { id: 'greek.mood.infinitive', label: 'infinitive', family: 'mood', patterns: [/\binfinitive\b/i] },
  { id: 'greek.mood.participle', label: 'participle', family: 'mood', patterns: [/\bparticiple\b/i] },
  ...Object.values(GREEK_CASE).map((name) => ({
    id: `greek.case.${name}`,
    label: `${name} case`,
    family: 'case' as const,
    patterns: [word(name)],
  })),
]

/* Hebrew and Aramaic */

/**
 * Only the stems the courses actually name are in the catalogue. A morphhb code
 * with no teaching point cannot have a prerequisite, and including all
 * forty-odd rare binyanim would pad coverage with constructions that are
 * vacuously green.
 *
 * Codes that are orthographic variants of one taught stem are grouped: the
 * Aphel (אַ) and Haphel (הַ) are the same causative with a different prefix,
 * and the Ithpaal/Hithpaal and Ithpeel/Hithpeel pairs likewise differ only in
 * the prefix vowel letter. Treating them as separate constructions invents
 * violations for a spelling the prose has not chosen yet.
 */
interface StemSpec {
  name: string
  label: string
  codes: string[]
  patterns: RegExp[]
}

const HEBREW_STEMS: StemSpec[] = [
  { name: 'qal', label: 'Qal stem', codes: ['q'], patterns: [word('qal'), /\bsimple\s+stem\b/i] },
  { name: 'niphal', label: 'Niphal stem', codes: ['N'], patterns: [word('niphal')] },
  { name: 'piel', label: 'Piel stem', codes: ['p'], patterns: [word('piel')] },
  { name: 'pual', label: 'Pual stem', codes: ['P'], patterns: [word('pual')] },
  { name: 'hiphil', label: 'Hiphil stem', codes: ['h'], patterns: [word('hiphil')] },
  { name: 'hophal', label: 'Hophal stem', codes: ['H'], patterns: [word('hophal')] },
  { name: 'hithpael', label: 'Hithpael stem', codes: ['t'], patterns: [word('hithpael')] },
  { name: 'polel', label: 'Polel stem', codes: ['o'], patterns: [word('polel')] },
]

const ARAMAIC_STEMS: StemSpec[] = [
  { name: 'peal', label: 'Peal stem', codes: ['q'], patterns: [word('peal'), /\bsimple\s+stem\b/i] },
  { name: 'peil', label: 'Peil stem', codes: ['Q'], patterns: [word('peil')] },
  { name: 'pael', label: 'Pael stem', codes: ['p'], patterns: [word('pael')] },
  {
    name: 'ithpaal',
    label: 'Ithpaal/Hithpaal stem',
    codes: ['P', 'M'],
    patterns: [word('ithpaal'), word('hithpaal')],
  },
  {
    name: 'haphel',
    label: 'Haphel/Aphel causative stem',
    codes: ['a', 'h'],
    patterns: [word('haphel'), word('aphel')],
  },
  {
    name: 'shaphel',
    label: 'Shaphel/Saphel stem',
    codes: ['s', 'e'],
    patterns: [word('shaphel'), word('saphel')],
  },
  { name: 'hophal', label: 'Hophal stem', codes: ['H'], patterns: [word('hophal')] },
  {
    name: 'ithpeel',
    label: 'Ithpeel/Hithpeel stem',
    codes: ['i', 'u'],
    patterns: [word('ithpeel'), word('hithpeel')],
  },
]

const STEMS: Record<'hebrew' | 'aramaic', StemSpec[]> = { hebrew: HEBREW_STEMS, aramaic: ARAMAIC_STEMS }

/**
 * morphhb stem letter -> the taught stem it names. A binyan is identified by
 * one letter in the parsing string (`HVhp3ms` is H + V + h + p + 3ms), and the
 * map is keyed by the code, not by the array index: catalogue order is
 * presentation order, not an encoding.
 */
const STEM_NAME_BY_CODE: Record<'hebrew' | 'aramaic', Map<string, string>> = {
  hebrew: new Map(HEBREW_STEMS.flatMap((stem) => stem.codes.map((code) => [code, stem.name] as const))),
  aramaic: new Map(ARAMAIC_STEMS.flatMap((stem) => stem.codes.map((code) => [code, stem.name] as const))),
}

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

const CONJUGATION_PATTERNS: Record<string, RegExp[]> = {
  perfect: [/\bperfect\b/i],
  'sequential-perfect': [
    /\bsequential\s+perfect\b/i,
    /\bweqatal\b/i,
    /\bwaw\s+consecutive\s+perfect\b/i,
  ],
  imperfect: [/\bimperfect\b/i],
  'sequential-imperfect': [
    /\bsequential\s+imperfect\b/i,
    /\bwayyiqtol\b/i,
    /\bwaw\s+consecutive\b/i,
  ],
  cohortative: [/\bcohortative\b/i],
  jussive: [/\bjussive\b/i],
  imperative: [/\bimperative\b/i],
  participle: [/\bparticiple\b/i],
  'infinitive-absolute': [
    /\binfinitive\s+absolute\b/i,
    // A lesson can teach the construction without the technical name: the
    // bare/fronted infinitive strengthening a finite verb is the thing itself.
    // gen2-surely-die explains it that way, and its line note supplies the term,
    // so treating the term as untaught there would be a false positive.
    /\b(?:bare|fronted)\s+infinitive\b/i,
    /\binfinitive\b[^.]{0,80}\b(?:strengthen|intensif)/i,
  ],
  'infinitive-construct': [/\binfinitive\s+construct\b/i],
}

function stemSpecs(language: 'hebrew' | 'aramaic'): Spec[] {
  return STEMS[language].map((stem) => ({
    id: `${language}.stem.${stem.name}`,
    label: stem.label,
    family: 'stem',
    patterns: stem.patterns,
  }))
}

function conjugationSpecs(language: 'hebrew' | 'aramaic'): Spec[] {
  const seen = new Set<string>()
  const specs: Spec[] = []
  for (const name of Object.values(CONJUGATIONS)) {
    if (seen.has(name)) continue
    seen.add(name)
    specs.push({
      id: `${language}.conjugation.${name}`,
      label: name.replace(/-/g, ' '),
      family: 'conjugation',
      patterns: CONJUGATION_PATTERNS[name] ?? [word(name.replace(/-/g, ' '))],
    })
  }
  return specs
}

/**
 * The noun state patterns need two guards.
 *
 * 1. "infinitive absolute" and "infinitive construct" name a *conjugation*,
 *    not a noun state. The bare words `absolute` and `construct` would make
 *    every lesson that teaches the infinitive absolute look like it teaches
 *    the absolute state, which is the collision that produced the largest
 *    false-positive block in the 2026-10-24 trial.
 * 2. "construct the ark" is the English verb. Only the grammatical collocations
 *    (construct state/chain/form/plural/noun/phrase, in construct, a construct)
 *    count.
 */
const CONSTRUCT_PATTERNS: RegExp[] = [
  /\b(?<!infinitive\s)construct\s+(?:state|chain|form|plural|singular|noun|nouns|phrase|ending|pattern|with|before|and)\b/i,
  /\b(?:plural|singular|noun|form)\s+(?<!infinitive\s)construct\b/i,
  /\b(?:the|a|an)\s+(?<!infinitive\s)construct\b/i,
  /\bin\s+(?:the\s+)?(?<!infinitive\s)construct\b/i,
]

const ABSOLUTE_PATTERNS: RegExp[] = [
  /\b(?<!infinitive\s)absolute\s+(?:state|form|noun|nouns|plural|singular|ending)\b/i,
  /\b(?:the|in\s+the)\s+(?<!infinitive\s)absolute\b/i,
]

function sharedStateSpecs(language: 'hebrew' | 'aramaic'): Spec[] {
  const specs: Spec[] = [
    { id: `${language}.state.construct`, label: 'construct state', family: 'state', patterns: CONSTRUCT_PATTERNS },
    { id: `${language}.state.absolute`, label: 'absolute state', family: 'state', patterns: ABSOLUTE_PATTERNS },
    {
      id: `${language}.suffix.pronominal`,
      label: 'pronominal suffix',
      family: 'suffix',
      patterns: [
        /\b(?:pronominal|object|possessive)\s+suffix\b/i,
        /\bsuffix\s+pronoun\b/i,
        // A bare "with a suffix" is ordinary English describing the form, not
        // the grammatical term: you-have-not-humbled says "בַּר with a suffix"
        // and its body explains "his son" without ever naming the category.
        // Requiring the technical collocation keeps that note out of the
        // candidate list; the concept is taught, the name is not yet used.
      ],
    },
    {
      id: `${language}.particle.object-marker`,
      label: 'object marker',
      family: 'particle',
      patterns: [/\b(?:direct\s+)?object\s+marker\b/i],
    },
  ]
  if (language === 'hebrew') {
    // Hebrew marks definiteness with the prefixed article, not a noun state.
    specs.splice(2, 0, {
      id: 'hebrew.article.definite',
      label: 'definite article',
      family: 'article',
      patterns: [/\bdefinite\s+article\b/i],
    })
  } else {
    // Aramaic has no article: the emphatic (determined) ending does the work.
    // morphhb still tags the ending `Td`, which maps to this state and never
    // to an article construction.
    specs.splice(2, 0, {
      id: 'aramaic.state.determined',
      label: 'determined (emphatic) state',
      family: 'state',
      patterns: [/\bdetermined\b/i, /\bemphatic\b/i],
    })
  }
  return specs
}

export const CONSTRUCTIONS: Record<MorphLanguage, Construction[]> = {
  greek: GREEK_SPECS,
  hebrew: [...stemSpecs('hebrew'), ...conjugationSpecs('hebrew'), ...sharedStateSpecs('hebrew')],
  aramaic: [...stemSpecs('aramaic'), ...conjugationSpecs('aramaic'), ...sharedStateSpecs('aramaic')],
}

export const CONSTRUCTION_BY_ID: Record<MorphLanguage, Map<string, Construction>> = {
  greek: new Map(CONSTRUCTIONS.greek.map((item) => [item.id, item])),
  hebrew: new Map(CONSTRUCTIONS.hebrew.map((item) => [item.id, item])),
  aramaic: new Map(CONSTRUCTIONS.aramaic.map((item) => [item.id, item])),
}

/* Morphology -> construction ids */

/**
 * The case a TAGNT chunk names.
 *
 * Nouns, articles and most pronouns put the case first (`N-NSF`, `D-GPN`,
 * `I-ASN`); personal and possessive pronouns put person first (`P-1AS`), so the
 * case is the first case letter in the chunk either way. Mirrors
 * `lib/verification/morphology.ts`; the equivalence test keeps them equal.
 */
function greekCase(chunk: string | undefined): string | null {
  if (!chunk) return null
  const letter = chunk.match(/[NGDAV]/)?.[0]
  const name = letter ? GREEK_CASE[letter] : null
  return name ? `greek.case.${name}` : null
}

/**
 * TAGNT parts of speech that carry a case ending. Exact, not a prefix test:
 * `PRT-N` and `PREP` both start with `P`, and reading `PRT-N`'s `N` as a case
 * was a verifier defect (the negative particle μή was "parsed case
 * nominative").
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

/** Constructions one TAGNT parsing string exhibits. */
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
    // A participle carries a case ending where a finite verb carries person
    // and number: V-PAP-NSM is nominative singular masculine.
    if (mood === 'participle') {
      const kase = greekCase(parts[2])
      if (kase) out.add(kase)
    }
    return [...out]
  }
  const [pos, chunk] = code.split('-')
  if (pos && GREEK_CASE_HEADS.has(pos)) {
    const kase = greekCase(chunk)
    if (kase) out.add(kase)
  }
  return [...out]
}

function nounState(letter: string | undefined, language: 'hebrew' | 'aramaic'): string | null {
  if (letter === 'c') return `${language}.state.construct`
  if (letter === 'd') return `${language}.state.determined`
  if (letter === 'a') return `${language}.state.absolute`
  return null
}

/** Constructions one morphhb parsing string exhibits. */
export function hebrewConstructions(morph: string, language: 'hebrew' | 'aramaic'): string[] {
  const code = morph.trim()
  const out = new Set<string>()
  if (!code) return []
  const stemName = STEM_NAME_BY_CODE[language]
  code.split('/').forEach((segment, index) => {
    let text = segment
    // The language letter prefixes the whole parsing string, not each morpheme:
    // HC/Td/Ncmpa is H + conjunction + article + noun.
    if (index === 0 && (text.startsWith('H') || text.startsWith('A'))) text = text.slice(1)
    if (!text) return
    const pos = text[0]
    if (pos === 'V') {
      const stem = stemName.get(text[1] ?? '')
      const conjugation = CONJUGATIONS[text[2] ?? '']
      if (stem) out.add(`${language}.stem.${stem}`)
      if (conjugation) out.add(`${language}.conjugation.${conjugation}`)
      // A participle ends in a state letter (a/c/d) after gender and number;
      // finite verbs do not.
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
      // morphhb writes Aramaic's emphatic ending as a separate `Td` morpheme
      // (`ANcmsd/Td`). Aramaic has no article, so that segment adds nothing:
      // the noun's own state letter is what carries determinedness.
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

/* Lesson text -> explained and applied constructions */

export interface LessonField {
  /** Human-readable location, e.g. `step 2 line note`. */
  where: string
  text: string
}

/**
 * What the lesson says it is about: title, aim, practices, and the step and
 * note headings. This is the authored statement of focus and is reported
 * separately from expository prose so a reviewer can see both boundaries.
 */
export function lessonFocusFields(lesson: CourseLesson): LessonField[] {
  const fields: LessonField[] = [
    { where: 'title', text: lesson.title },
    { where: 'aim', text: lesson.aim },
    ...(lesson.practices ?? []).map((text, index) => ({ where: `practice ${index + 1}`, text })),
  ]
  for (const [index, note] of (lesson.notes ?? []).entries()) {
    fields.push({ where: `note ${index + 1} title`, text: note.title })
  }
  for (const [index, step] of (lesson.steps ?? []).entries()) {
    fields.push({ where: `step ${index + 1} title`, text: step.title })
  }
  return fields
}

/**
 * Prose that can teach a term: focus, note bodies, step bodies, check answers,
 * and the synthesis argument. A term named here is explained by this lesson,
 * whether or not the explanation is long.
 */
export function lessonExpositoryFields(lesson: CourseLesson): LessonField[] {
  const fields = lessonFocusFields(lesson)
  for (const [index, note] of (lesson.notes ?? []).entries()) {
    fields.push({ where: `note ${index + 1} body`, text: note.body })
  }
  for (const [index, step] of (lesson.steps ?? []).entries()) {
    fields.push({ where: `step ${index + 1} body`, text: step.body })
  }
  for (const [index, check] of (lesson.checks ?? []).entries()) {
    fields.push({ where: `check ${index + 1} answer`, text: check.answer })
  }
  if (lesson.synthesis) fields.push({ where: 'synthesis', text: lesson.synthesis })
  return fields
}

/**
 * Fields that apply a term without teaching it: a line note labels the form
 * shown to the reader, and a check prompt demands the term from the reader.
 * A lesson that names the construction anywhere in its expository prose is not
 * a candidate, even if the label field names it first, because the lesson does
 * teach it.
 */
export function lessonLabelFields(lesson: CourseLesson): LessonField[] {
  const fields: LessonField[] = []
  for (const [stepIndex, step] of (lesson.steps ?? []).entries()) {
    for (const [lineIndex, line] of (step.lines ?? []).entries()) {
      if (line.note) fields.push({ where: `step ${stepIndex + 1} line ${lineIndex + 1} note`, text: line.note })
    }
  }
  for (const [index, check] of (lesson.checks ?? []).entries()) {
    fields.push({ where: `check ${index + 1} prompt`, text: check.prompt })
  }
  return fields
}

const joinFields = (fields: LessonField[]): string => fields.map((field) => field.text).join('\n')

export function lessonTeachingText(lesson: CourseLesson): string {
  return joinFields(lessonExpositoryFields(lesson))
}

export function lessonLabelText(lesson: CourseLesson): string {
  return joinFields(lessonLabelFields(lesson))
}

function matches(patterns: readonly RegExp[], text: string): boolean {
  return patterns.some((pattern) => pattern.test(text))
}

export function explainedConstructions(lesson: CourseLesson, language: MorphLanguage): Set<string> {
  const text = lessonTeachingText(lesson)
  const out = new Set<string>()
  for (const construction of CONSTRUCTIONS[language]) {
    if (matches(construction.patterns, text)) out.add(construction.id)
  }
  return out
}

/* Traversal order */

export interface OrderedLesson {
  lesson: CourseLesson
  stageId: string
  stageIndex: number
  /** Position in the learner's chapter-ordered traversal (0-based). */
  position: number
  /** Index in the course's module array, for the order comparison. */
  arrayPosition: number
}

/**
 * The real traversal: stages in ladder order, chapters in the order the course
 * home renders them, lessons inside a chapter in source order.
 */
export function orderedLessons(course: LanguageCourse): OrderedLesson[] {
  const order: OrderedLesson[] = []
  const arrayIndex = new Map(course.lessons.map((lesson, index) => [lesson.slug, index]))
  let position = 0
  course.stages.forEach((stage, stageIndex) => {
    for (const chapter of lessonChapters(lessonsForStage(course.lessons, stage.id))) {
      for (const lesson of chapter.lessons) {
        order.push({
          lesson,
          stageId: lessonStageId(lesson),
          stageIndex,
          position,
          arrayPosition: arrayIndex.get(lesson.slug) ?? -1,
        })
        position += 1
      }
    }
  })
  return order
}

/* Exhibition measurement */

export interface ExhibitCoverage {
  lessons: number
  lessonsWithMorphology: number
  lines: number
  matchedLines: number
  linesWithMorphology: number
  linesWithoutMorphology: number
  formsWithConstruction: number
  constructionsExhibited: number
  constructionsInCatalogue: number
  unannotated: string
}

export interface FormExhibit {
  form: string
  morph: string
  constructions: string[]
}

export interface ExhibitReport {
  language: MorphLanguage
  byLesson: Map<string, Set<string>>
  forms: Map<string, FormExhibit[]>
  coverage: ExhibitCoverage
}

/**
 * Read one course's constructions from the corpus it already quotes. Only a
 * contiguous match counts: a form the fidelity gate calls non-contiguous or
 * outside its passage is not evidence about what this lesson displays. The
 * morphology is sliced from the same matched run, so a quote of three words
 * contributes the parse of those three words and nothing else.
 */
export function collectExhibits(course: LanguageCourse, language: MorphLanguage, corpus: Corpus): ExhibitReport {
  const lines = collectCourseLines(course)
  // Swete's Jonah is the Greek Old Testament and carries no parsing. Those
  // lines are counted as unannotated rather than silently scored as zero.
  const skipped =
    language === 'greek'
      ? lines.filter((line) => !!line.reference && parseReference(line.reference).some((part) => part.book === 'Jonah'))
      : []
  const auditable = lines.filter((line) => !skipped.includes(line))
  const audit = auditLines(language, language === 'greek' ? 'greek' : 'hebrew', auditable, corpus)
  const results = new Map<string, LineResult>()
  for (const result of audit.lines) {
    results.set(`${result.line.slug}|${result.line.stepIndex}|${result.line.lineIndex}`, result)
  }

  const byLesson = new Map<string, Set<string>>()
  const forms = new Map<string, FormExhibit[]>()
  let matchedLines = 0
  let linesWithMorphology = 0
  let formsWithConstruction = 0

  for (const line of auditable) {
    const result = results.get(`${line.slug}|${line.stepIndex}|${line.lineIndex}`)
    if (!result || result.status !== 'contiguous') continue
    matchedLines += 1
    const morphs = result.matchedMorph ?? []
    if (!morphs.some((morph) => !!morph)) continue
    linesWithMorphology += 1
    const bucket = byLesson.get(line.slug) ?? new Set<string>()
    byLesson.set(line.slug, bucket)
    for (const morph of morphs) {
      if (!morph) continue
      const constructions = language === 'greek' ? greekConstructions(morph) : hebrewConstructions(morph, language)
      if (!constructions.length) continue
      formsWithConstruction += 1
      for (const construction of constructions) bucket.add(construction)
      const list = forms.get(line.slug) ?? []
      list.push({ form: line.form, morph, constructions })
      forms.set(line.slug, list)
    }
  }

  const exhibited = new Set<string>()
  for (const bucket of byLesson.values()) for (const id of bucket) exhibited.add(id)

  return {
    language,
    byLesson,
    forms,
    coverage: {
      lessons: course.lessons.length,
      lessonsWithMorphology: byLesson.size,
      lines: lines.length,
      matchedLines,
      linesWithMorphology,
      linesWithoutMorphology: matchedLines - linesWithMorphology,
      formsWithConstruction,
      constructionsExhibited: exhibited.size,
      constructionsInCatalogue: CONSTRUCTIONS[language].length,
      unannotated: skipped.length ? `${skipped.length} Greek LXX (Swete Jonah) lines carry no morphology` : 'none',
    },
  }
}

/* Prerequisite analysis */

export interface ApplicationEvidence {
  construction: Construction
  lesson: OrderedLesson
  reference: string | null
  forms: string[]
  /** The label/prompt snippets that use the term, with their field names. */
  evidence: string[]
}

export interface ConstructionReport {
  construction: Construction
  exhibitedLessons: number
  firstExhibited: OrderedLesson | null
  firstExplained: OrderedLesson | null
  firstFocus: OrderedLesson | null
  /** Exhibiting lessons that come before the first explanation. Informational. */
  laggingLessons: number
  /**
   * Label-only uses before the first explanation. These are the prerequisite
   * candidates; the report prints the precision study of them.
   */
  applications: ApplicationEvidence[]
}

export interface CurriculumReport {
  language: MorphLanguage
  exhibits: ExhibitReport
  constructions: ConstructionReport[]
  /** Constructions exhibited nowhere in this course. */
  unseen: ConstructionReport[]
  /** Constructions exhibited but never named in expository prose. */
  neverExplained: ConstructionReport[]
  violations: ApplicationEvidence[]
  violatingLessons: number
}

function evidenceFor(lesson: CourseLesson, patterns: readonly RegExp[]): string[] {
  const out: string[] = []
  for (const field of lessonLabelFields(lesson)) {
    for (const pattern of patterns) {
      const match = field.text.match(pattern)
      if (!match) continue
      const start = Math.max(0, (match.index ?? 0) - 40)
      const snippet = field.text.slice(start, start + 120).replace(/\s+/g, ' ').trim()
      out.push(`${field.where}: …${snippet}…`)
      break
    }
  }
  return out
}

export function analyseCurriculum(
  course: LanguageCourse,
  language: MorphLanguage,
  exhibits: ExhibitReport,
): CurriculumReport {
  const order = orderedLessons(course)

  const explanations = new Map<string, OrderedLesson[]>()
  const foci = new Map<string, OrderedLesson[]>()
  for (const entry of order) {
    for (const id of explainedConstructions(entry.lesson, language)) {
      const list = explanations.get(id) ?? []
      list.push(entry)
      explanations.set(id, list)
    }
    const focusText = joinFields(lessonFocusFields(entry.lesson))
    for (const construction of CONSTRUCTIONS[language]) {
      if (!matches(construction.patterns, focusText)) continue
      const list = foci.get(construction.id) ?? []
      list.push(entry)
      foci.set(construction.id, list)
    }
  }

  const constructions: ConstructionReport[] = []
  const unseen: ConstructionReport[] = []
  const neverExplained: ConstructionReport[] = []
  const violations: ApplicationEvidence[] = []
  const violatingLessons = new Set<string>()

  for (const construction of CONSTRUCTIONS[language]) {
    const exhibiting = order.filter((entry) => exhibits.byLesson.get(entry.lesson.slug)?.has(construction.id))
    const explained = explanations.get(construction.id) ?? []
    const firstExplained = explained[0] ?? null
    const firstExhibited = exhibiting[0] ?? null
    const focus = foci.get(construction.id) ?? []
    const laggingLessons = firstExplained
      ? exhibiting.filter((entry) => entry.position < firstExplained.position).length
      : 0

    const applications: ApplicationEvidence[] = []
    if (firstExplained) {
      for (const entry of exhibiting) {
        if (entry.position >= firstExplained.position) break
        const languageText = lessonTeachingText(entry.lesson)
        // The lesson explains it somewhere, so this is not an application
        // before teaching, even if a line note names it first.
        if (matches(construction.patterns, languageText)) continue
        const evidence = evidenceFor(entry.lesson, construction.patterns)
        if (!evidence.length) continue
        const seen = new Set<string>()
        const forms = (exhibits.forms.get(entry.lesson.slug) ?? [])
          .filter((item) => item.constructions.includes(construction.id))
          .map((item) => item.form)
          .filter((form) => (seen.has(form) ? false : seen.add(form)))
        applications.push({
          construction,
          lesson: entry,
          reference: entry.lesson.passage?.reference ?? null,
          forms,
          evidence,
        })
      }
    }

    const report: ConstructionReport = {
      construction,
      exhibitedLessons: exhibiting.length,
      firstExhibited,
      firstExplained,
      firstFocus: focus[0] ?? null,
      laggingLessons,
      applications,
    }
    constructions.push(report)
    if (!exhibiting.length) {
      unseen.push(report)
      continue
    }
    if (!firstExplained) {
      neverExplained.push(report)
      continue
    }
    for (const application of applications) {
      violations.push(application)
      violatingLessons.add(application.lesson.lesson.slug)
    }
  }

  return {
    language,
    exhibits,
    constructions,
    unseen,
    neverExplained,
    violations,
    violatingLessons: violatingLessons.size,
  }
}

export function describePoint(entry: OrderedLesson | null): string {
  if (!entry) return '—'
  return `${entry.stageId}@${entry.position} ${entry.lesson.slug}`
}

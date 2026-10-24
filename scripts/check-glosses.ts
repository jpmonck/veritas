/**
 * Repo-level semantic-hygiene gate for the four biblical-language courses.
 *
 * Run: npm run check:glosses
 *
 * `check:fidelity` proves every quoted `form` occurs in its cited passage and
 * `check:lessons` proves every lesson is structurally complete. Neither reads
 * the English: a line whose form is right and whose gloss says the opposite
 * passes both. This gate is the narrow, falsifiable half of that missing check.
 * It deliberately does NOT try to decide whether a contextual rendering is
 * "correct" — a gloss is a translation choice — it only enforces claims that a
 * machine can settle from the repo's own data:
 *
 *   1. gloss-missing     the gloss is empty, a placeholder, or has no English
 *                        letter (an absent gloss is never a legitimate choice)
 *   2. gloss-script      the gloss contains Greek or Hebrew script, i.e. the
 *                        form was pasted into the English field
 *   3. sound-script      the sound is not a Latin-alphabet transliteration, or
 *                        contains source-script letters
 *   4. form-script       the form's letters are not in the course's script
 *   5. sound-skeleton    for a one-word Hebrew or Aramaic form, the
 *                        transliteration must account for at least half of the
 *                        form's consonant classes, in order. A sound copied
 *                        from a different word accounts for almost none:
 *                        חַמְרָא "wine" carrying the sound of שָׁתֵה "drank"
 *                        scores 0%, as does יַד "hand" carrying the sound of
 *                        אֱנָשׁ "man". Hebrew yod/waw/he are dropped from the
 *                        comparison because they are also vowel letters. The
 *                        0.5 threshold is the measured floor of the corpus.
 *   6. lexicon-link      when a line has an `/lexicon/<number>` href and the
 *                        number occurs in the corpus, the number must appear
 *                        among the words the quotation matched. This catches a
 *                        link to a different lemma, the classic copy-paste
 *                        failure of generated content. Numbers the corpus never
 *                        uses (e.g. G2444 ἱνατί, which TAGNT tokenises as
 *                        ἵνα + τί) are not adjudicable and are skipped.
 *
 * What is measured but NOT gated: whether the English sense is attested for the
 * lemma. A census of every suspect on 2026-10-24 found 1 genuine defect in 103
 * (99% false positives); the rest were legitimate contextual renderings
 * ("having said farewell" for ἀσπασάμενος, "a close relative" for קָרוֹב) or
 * the course's own translation tradition. Gating that class would block correct
 * content. The numbers live in the commit that introduced this gate; do not add
 * a lexicon-overlap rule here without a new precision study.
 *
 * Exit codes: 0 when every line passes, 1 when any rule fails (same contract as
 * check-scripture-fidelity.ts). Corpora are the ones the fidelity gate already
 * provisions; a missing corpus is a loud failure, never an empty pass.
 */
import { existsSync, readdirSync } from 'node:fs'
import { join, resolve } from 'node:path'

import { aramaicCourse } from '../lib/language-courses/aramaic'
import { greekCourse } from '../lib/language-courses/greek'
import { hebrewCourse } from '../lib/language-courses/hebrew'
import { latinCourse } from '../lib/language-courses/latin'
import { collectCourseLines } from './lib/course-lines'
import { auditLines, type CourseLineRecord, type LineResult } from './lib/fidelity-audit'
import { loadGreekCorpus, loadWlcCorpus, type Corpus } from './lib/scripture-text'
import { parseReference } from './lib/scripture-reference'

const HERE = typeof __dirname === 'string' ? __dirname : resolve(process.cwd(), 'scripts')
const ROOT = resolve(HERE, '..')

/** Courses whose lines are quoted from a script the corpora annotate. */
const LANGUAGES = ['greek', 'hebrew', 'aramaic', 'latin'] as const
type Language = (typeof LANGUAGES)[number]

/**
 * Greek lexemes TAGNT files under more than one Strong's number because the
 * underlying lexicon splits suppletive stems. A link to any member is a link to
 * the same word: οἶδα is G1492 in the dictionary but G6063 in TAGNT's token
 * column, and εἶδον (G1492) supplies the past tenses of ὁράω (G3708).
 */
const GREEK_FAMILIES: Record<string, readonly string[]> = {
  G1492: ['G1492', 'G3708', 'G6063'],
  G3708: ['G1492', 'G3708', 'G6063'],
  G6063: ['G1492', 'G3708', 'G6063'],
}

const PLACEHOLDER = new Set(['', '-', '—', '–', '?', '??', '???', 'n/a', 'na', 'tbd', '...', '…'])

const GREEK_SCRIPT = /[\u0370-\u03FF\u1F00-\u1FFF]/
const HEBREW_SCRIPT = /[\u0590-\u05FF\uFB1D-\uFB4F]/
const LATIN_LETTER = /[A-Za-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u024F\u1E00-\u1EFF]/

/** Consonant classes, not phonemes: the coarsest map that still distinguishes words. */
const GREEK_CLASS: Record<string, string> = {
  β: 'P', π: 'P', φ: 'P', ψ: 'S', γ: 'K', κ: 'K', χ: 'K', ξ: 'S', δ: 'T', τ: 'T', θ: 'T',
  ζ: 'S', σ: 'S', ς: 'S', λ: 'L', ρ: 'R', μ: 'M', ν: 'N',
}
/**
 * Consonant classes for the Hebrew/Aramaic skeleton. א and ע are silent and are
 * omitted; י, ו and ה are omitted too because they double as vowel letters
 * (matres lectionis) and the lessons transliterate them as vowels ("ee-tai" for
 * אִיתַי). Dropping them can only make rule 5 more forgiving, never stricter.
 */
const HEBREW_CLASS: Record<string, string> = {
  ב: 'P', פ: 'P', ף: 'P', ג: 'K', כ: 'K', ך: 'K', ק: 'K', ח: 'K', ד: 'T', ט: 'T',
  ת: 'T', צ: 'S', ץ: 'S', ז: 'S', ס: 'S', ש: 'S', ל: 'L', ר: 'R', מ: 'M', ם: 'M', נ: 'N',
  ן: 'N',
}
const LATIN_CLASS: Record<string, string> = {
  b: 'P', p: 'P', f: 'P', v: 'P', w: 'P', g: 'K', c: 'K', k: 'K', q: 'K', d: 'T', t: 'T',
  z: 'S', s: 'S', j: 'S', l: 'L', r: 'R', m: 'M', n: 'N', h: 'H', y: 'Y',
}
/**
 * Latin letters read as digraphs in the transliteration. `ch`, `sh`, `kh` and
 * `ph` are also how the courses write Greek and Hebrew sounds, so they are
 * shared. The soft `c`/`g` rules are deliberately absent: `gi` in a Hebrew
 * transliteration is a hard g followed by i, not /dʒ/.
 */
const SOUND_DIGRAPHS: ReadonlyArray<readonly [string, string]> = [
  ['sh', 'S'], ['ts', 'S'], ['tz', 'S'], ['kh', 'K'], ['ch', 'K'], ['ph', 'P'], ['th', 'T'],
  ['b', 'P'], ['v', 'P'], ['p', 'P'], ['f', 'P'], ['w', 'P'], ['g', 'K'], ['k', 'K'], ['q', 'K'],
  ['c', 'K'], ['x', 'S'], ['d', 'T'], ['t', 'T'], ['z', 'S'], ['s', 'S'], ['j', 'S'],
  ['l', 'L'], ['r', 'R'], ['m', 'M'], ['n', 'N'], ['h', 'H'], ['y', 'Y'],
]

interface Failure {
  rule: string
  line: CourseLineRecord
  language: Language
  detail: string
}

const failures: Failure[] = []
const counts: Record<Language, { lines: number; hrefs: number }> = {
  greek: { lines: 0, hrefs: 0 },
  hebrew: { lines: 0, hrefs: 0 },
  aramaic: { lines: 0, hrefs: 0 },
  latin: { lines: 0, hrefs: 0 },
}

function stripMarks(text: string): string {
  return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
}

function formClasses(form: string, language: Language): string {
  const classes =
    language === 'greek' ? GREEK_CLASS : language === 'latin' ? LATIN_CLASS : HEBREW_CLASS
  const out: string[] = []
  for (const char of stripMarks(form.toLowerCase())) {
    const cls = classes[char]
    if (cls) out.push(cls)
  }
  return out.join('')
}

function soundClasses(sound: string): string {
  const letters = stripMarks(sound.toLowerCase()).replace(/[^a-z]/g, '')
  const out: string[] = []
  let index = 0
  while (index < letters.length) {
    const digraph = SOUND_DIGRAPHS.find(([spelling]) => letters.startsWith(spelling, index))
    if (!digraph) {
      index += 1
      continue
    }
    out.push(digraph[1])
    index += digraph[0].length
  }
  return out.join('')
}

/** Longest common subsequence length between two consonant-class strings. */
function lcsLength(a: string, b: string): number {
  let previous = new Array<number>(b.length + 1).fill(0)
  for (const left of a) {
    const current = [0]
    for (let index = 1; index <= b.length; index += 1) {
      current.push(
        left === b[index - 1]
          ? previous[index - 1] + 1
          : Math.max(previous[index], current[index - 1]),
      )
    }
    previous = current
  }
  return previous[b.length]
}

/**
 * The share of the form's consonant classes that the sound accounts for, in
 * order. A transliteration of the same word keeps almost all of them; a sound
 * copied from another word keeps almost none. The threshold is the measured
 * floor of the corpus: 0.5 is the lowest score any legitimate Hebrew/Aramaic
 * line reaches after the matres-lecionis reduction above, and the three real
 * copy-paste defects found on 2026-10-24 score 0.0, 0.0 and 0.2.
 */
function consonantCoverage(fromForm: string, fromSound: string): number {
  if (!fromForm || !fromSound) return 1
  return lcsLength(fromForm, fromSound) / fromForm.length
}

/** The Tetragrammaton is read as אֲדֹנָי, so its sound deliberately differs. */
function isDivineName(form: string): boolean {
  const consonants = form.replace(/[\u0591-\u05C7/]/g, '')
  return consonants.includes('יהוה')
}

function expectedScript(language: Language): RegExp {
  if (language === 'greek') return GREEK_SCRIPT
  if (language === 'latin') return LATIN_LETTER
  return HEBREW_SCRIPT
}

function hrefNumber(href: string | null): string | null {
  if (!href) return null
  const match = /^\/lexicon\/([GHL])(\d+)/.exec(href)
  return match ? `${match[1]}${Number(match[2])}` : null
}

/**
 * The independently testable core of rules 1-5. It takes the line rather than
 * reading the file so the self-test can inject a fault into a real line and
 * assert the same function catches it.
 */
function stringRules(line: CourseLineRecord, language: Language): Failure[] {
  const out: Failure[] = []
  const gloss = line.gloss.trim()
  const sound = line.sound.trim()
  const form = line.form.trim()

  if ((GREEK_SCRIPT.test(gloss) || HEBREW_SCRIPT.test(gloss)) && !LATIN_LETTER.test(gloss)) {
    out.push({ rule: 'gloss-script', line, language, detail: `gloss ${JSON.stringify(line.gloss)} is source script with no English` })
  } else if (PLACEHOLDER.has(gloss.toLowerCase()) || !LATIN_LETTER.test(gloss)) {
    out.push({ rule: 'gloss-missing', line, language, detail: `gloss ${JSON.stringify(line.gloss)} has no English text` })
  }

  if (!LATIN_LETTER.test(sound) || GREEK_SCRIPT.test(sound) || HEBREW_SCRIPT.test(sound)) {
    out.push({ rule: 'sound-script', line, language, detail: `sound ${JSON.stringify(line.sound)} is not a Latin-alphabet transliteration` })
  }

  const letters = form.replace(/[^\p{L}]/gu, '')
  if (letters && ![...letters].every((char) => expectedScript(language).test(char))) {
    out.push({ rule: 'form-script', line, language, detail: `form ${JSON.stringify(line.form)} is not in the ${language} script` })
  }

  // The Greek and Latin sound columns are English pronunciation aids ("ice"
  // for εἰς, "WER-bum" for verbum), not transliterations, so the consonant
  // test only has a meaning for the Hebrew and Aramaic transliteration columns.
  const tokens = form.split(/\s+/).filter(Boolean)
  if (language !== 'greek' && language !== 'latin' && tokens.length === 1 && !isDivineName(form)) {
    const fromForm = formClasses(form, language)
    const fromSound = soundClasses(sound)
    const coverage = consonantCoverage(fromForm, fromSound)
    if (coverage < 0.5) {
      out.push({
        rule: 'sound-skeleton',
        line,
        language,
        detail: `sound ${JSON.stringify(line.sound)} accounts for ${Math.round(coverage * 100)}% of the consonants in ${JSON.stringify(line.form)} (${fromForm} vs ${fromSound})`,
      })
    }
  }

  return out
}

function corpusNumbers(corpus: Corpus): Set<string> {
  const numbers = new Set<string>()
  for (const verse of corpus.verses.values()) {
    for (const number of verse.strongs ?? []) if (number) numbers.add(number)
  }
  return numbers
}

/**
 * Consonants plus vowel points, the level at which אַל (not) and אֶל (to) are
 * different words. Cantillation, meteg, dagesh and the shin/sin dots are
 * dropped: they move with accent and typography, not with the word.
 */
function pointedKey(text: string): string {
  const marks = /[\u05B0-\u05BB\u05C7]/
  const out: string[] = []
  for (const char of text.normalize('NFD')) {
    if (char >= '\u0591' && char <= '\u05C7') {
      if (marks.test(char)) out.push(char)
    } else if (char !== '/' && char !== '\u05BE') {
      out.push(char)
    }
  }
  return out.join('')
}

/** True when the source words really are this line's form, vowels included. */
function pointingAgrees(form: string, matchedRaw: string[] | undefined): boolean {
  if (!matchedRaw?.length) return false
  const wanted = form.trim().split(/\s+/).map(pointedKey).filter(Boolean)
  const found = matchedRaw.map(pointedKey).filter(Boolean)
  return wanted.length === found.length && wanted.every((token, index) => token === found[index])
}

/** Rule 6: the lexicon link must point at a word that is in the quotation. */
function lexiconLinkFailure(
  line: CourseLineRecord,
  language: Language,
  result: LineResult,
  knownNumbers: Set<string>,
): Failure | null {
  const target = hrefNumber(line.href)
  if (!target || target.startsWith('L')) return null
  // A number the corpus never uses cannot be adjudicated here. G2444 ἱνατί is
  // the model case: TAGNT stores ἵνα and τί as two tokens, so no run can carry
  // the compound's own number.
  if (!knownNumbers.has(target)) return null
  if (result.status !== 'contiguous' || !result.matchedStrongs?.length) return null
  if (!result.matchedStrongs.some(Boolean)) return null
  // Hebrew homographs collapse to the same consonants (אַל/אֶל, שָׁת/שֵׁת,
  // מֶלֶךְ/מָלַךְ). When the pointing says the audit landed on a different word,
  // the link cannot be adjudicated here; the fidelity gate owns that question.
  if ((language === 'hebrew' || language === 'aramaic') && !pointingAgrees(line.form, result.matchedRaw)) {
    return null
  }
  const family = GREEK_FAMILIES[target] ?? [target]
  if (result.matchedStrongs.some((number) => number && family.includes(number))) return null
  return {
    rule: 'lexicon-link',
    line,
    language,
    detail: `href ${target} is not on the quoted words (matched ${result.matchedStrongs.filter(Boolean).join(' ') || 'none'})`,
  }
}

function findWlc(): string | null {
  const candidates = [process.env.WLC_DIR, join(ROOT, 'data/hebrew-raw/wlc'), '/tmp/wlc'].filter(
    (path): path is string => !!path,
  )
  for (const path of candidates) {
    if (existsSync(path) && readdirSync(path).some((name) => name.endsWith('.xml'))) return path
  }
  return null
}

function greekFiles(): string[] {
  const dir = join(ROOT, 'data/stepbible')
  if (!existsSync(dir)) return []
  return readdirSync(dir)
    .filter((name) => /^TAGNT.*\.txt$/.test(name))
    .sort()
    .map((name) => join(dir, name))
}

const COURSES = {
  greek: greekCourse,
  hebrew: hebrewCourse,
  aramaic: aramaicCourse,
  latin: latinCourse,
}

/** Greek lessons that quote Swete's Jonah, which carries no Strong's column. */
function isLxx(line: CourseLineRecord): boolean {
  if (!line.reference) return false
  return parseReference(line.reference)[0]?.book === 'Jonah'
}

function main(): void {
  const files = greekFiles()
  const wlcDir = findWlc()
  if (!files.length) {
    console.error('FAIL glosses: no TAGNT files in data/stepbible; run the corpus fetch first')
    process.exit(1)
  }
  if (!wlcDir) {
    console.error('FAIL glosses: no WLC XML in data/hebrew-raw/wlc or /tmp/wlc; run the corpus fetch first')
    process.exit(1)
  }

  const greek = loadGreekCorpus(files)
  const hebrew = loadWlcCorpus(wlcDir)
  const greekKnown = corpusNumbers(greek)
  const hebrewKnown = corpusNumbers(hebrew)
  const knownNumbers = new Set([...greekKnown, ...hebrewKnown])

  // Keep one contiguous result per line so the self-test can reuse a real match.
  const passing: Array<{ language: Language; line: CourseLineRecord; result: LineResult }> = []

  for (const language of LANGUAGES) {
    const course = COURSES[language]
    const lines = collectCourseLines(course)
    counts[language].lines = lines.length
    counts[language].hrefs = lines.filter((line) => hrefNumber(line.href)).length

    const corpus = language === 'greek' ? greek : language === 'latin' ? null : hebrew
    const results = new Map<string, LineResult>()
    if (corpus) {
      const auditable = language === 'greek' ? lines.filter((line) => !isLxx(line)) : lines
      const audit = auditLines(language, language === 'greek' ? 'greek' : 'hebrew', auditable, corpus)
      for (const result of audit.lines) {
        results.set(`${result.line.slug}|${result.line.stepIndex}|${result.line.lineIndex}`, result)
      }
    }

    for (const line of lines) {
      const key = `${line.slug}|${line.stepIndex}|${line.lineIndex}`
      const result = results.get(key)
      const lineFailures = stringRules(line, language)
      if (result) {
        const link = lexiconLinkFailure(line, language, result, knownNumbers)
        if (link) lineFailures.push(link)
      }
      if (lineFailures.length) {
        failures.push(...lineFailures)
      } else if (result?.status === 'contiguous' && result.matchedStrongs?.length) {
        passing.push({ language, line, result })
      }
    }
  }

  selfTest(passing)

  for (const failure of failures.slice(0, 40)) {
    console.error(
      `FAIL glosses: ${failure.rule} ${failure.line.slug} [${failure.line.reference ?? 'no citation'}] ${failure.line.form} — ${failure.detail}`,
    )
  }
  if (failures.length > 40) console.error(`… and ${failures.length - 40} more`)

  console.log('gloss gate')
  for (const language of LANGUAGES) {
    const here = failures.filter((failure) => failure.language === language)
    const byRule = new Map<string, number>()
    for (const failure of here) byRule.set(failure.rule, (byRule.get(failure.rule) ?? 0) + 1)
    const detail = [...byRule.entries()].map(([rule, count]) => `${rule}=${count}`).join(' ')
    console.log(
      `  ${language.padEnd(8)} ${String(counts[language].lines).padStart(5)} lines, ${String(counts[language].hrefs).padStart(4)} lexicon links, ${here.length} failure${here.length === 1 ? '' : 's'}${detail ? ` (${detail})` : ''}`,
    )
  }

  if (failures.length) {
    console.error(`\n${failures.length} gloss failure${failures.length === 1 ? '' : 's'}`)
    process.exit(1)
  }
  console.log(`\nOK ${LANGUAGES.reduce((sum, language) => sum + counts[language].lines, 0)} glosses checked`)
}

/**
 * Fault injection: the gate is only load-bearing if a corrupted line stops it.
 * Each real line below is copied (never written back) and one field is broken
 * in the way the corresponding rule exists to catch.
 */
function selfTest(passing: Array<{ language: Language; line: CourseLineRecord; result: LineResult }>): void {
  const sample = (language: Language) => passing.find((entry) => entry.language === language)
  const checks: Array<{ name: string; expected: string; line: CourseLineRecord; language: Language }> = []
  for (const language of LANGUAGES) {
    const entry = sample(language)
    if (!entry) continue
    checks.push({ name: 'empty gloss', expected: 'gloss-missing', language, line: { ...entry.line, gloss: '' } })
    checks.push({
      name: 'source script in gloss',
      expected: 'gloss-script',
      language,
      line: { ...entry.line, gloss: 'שָׁלוֹם' },
    })
    checks.push({
      name: 'source script in sound',
      expected: 'sound-script',
      language,
      line: { ...entry.line, sound: 'ἀγάπη' },
    })
    checks.push({
      name: 'wrong-script form',
      expected: 'form-script',
      language,
      line: { ...entry.line, form: language === 'greek' ? 'שָׁלוֹם' : 'λόγος' },
    })
  }
  // A sound copied from another word, the defect class that motivated rule 5.
  checks.push({
    name: 'transliteration of another word',
    expected: 'sound-skeleton',
    language: 'aramaic',
    line: { ...(sample('aramaic')?.line as CourseLineRecord), form: 'חַמְרָא', sound: 'sha-teh' },
  })

  let caught = 0
  for (const check of checks) {
    if (stringRules(check.line, check.language).some((failure) => failure.rule === check.expected)) {
      caught += 1
    } else {
      console.error(`FAIL glosses self-test: ${check.name} was not caught by ${check.expected}`)
      process.exit(1)
    }
  }

  const linkEntry = passing.find((entry) => entry.language === 'greek' && hrefNumber(entry.line.href))
  if (linkEntry) {
    const wrong = { ...linkEntry.line, href: '/lexicon/G1096' }
    const numbers = new Set((linkEntry.result.matchedStrongs ?? []).filter((number): number is string => !!number))
    // G1096 γίνομαι is deliberately a number the corpus does use; if this run
    // happens to quote it, move to another common verb.
    const target = numbers.has('G1096') ? '/lexicon/G2983' : '/lexicon/G1096'
    const known = new Set([...numbers, 'G1096', 'G2983'])
    const failure = lexiconLinkFailure({ ...wrong, href: target }, 'greek', linkEntry.result, known)
    if (failure?.rule === 'lexicon-link') {
      caught += 1
    } else {
      console.error('FAIL glosses self-test: a wrong lexicon link was not caught')
      process.exit(1)
    }
  }

  console.log(`  self-test  ${caught}/${checks.length + (linkEntry ? 1 : 0)} injected faults caught`)
}

main()

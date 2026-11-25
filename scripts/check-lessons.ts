/**
 * Repo-level structural gate for the four biblical-language courses.
 *
 * Run: npm run check:lessons
 *
 * It answers one question in CI and on a laptop: is every lesson in
 * lib/language-courses/ complete enough to be taught and to be audited? It is
 * deliberately structural. The form-by-form half lives in
 * `npm run check:fidelity`, which walks steps[].lines[] and proves every quoted
 * form is contiguous in its cited passage. Run both; each one is blind to what
 * the other sees.
 *
 * Why this gate exists: `collectCourseLines` only walks `steps[].lines[]`, so a
 * lesson with no passage and no lines contributes zero records and the fidelity
 * gate cannot notice it at all. `res-what-the-pairs-show` sat in the corpus
 * like that. The "gate-invisible" check below is what closes that hole.
 *
 * Exit codes: 0 when every lesson passes, 1 when any check fails (the same
 * contract as check-scripture-fidelity.ts). Nothing here reads the network,
 * touches Supabase, or needs credentials.
 */
import { readFileSync, readdirSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'

import { LANGUAGE_COURSES } from '../lib/language-courses'
import {
  COURSE_IDS,
  type CourseLesson,
  type LanguageCourse,
  type LessonCheck,
  type ScriptFace,
} from '../lib/language-courses/types'

const HERE = typeof __dirname === 'string' ? __dirname : resolve(process.cwd(), 'scripts')
const ROOT = resolve(HERE, '..')
const LESSONS_DIR = join(ROOT, 'lib/language-courses')

/** The stageReader lessons use when they do not name one (lib/language-courses/chapters.ts). */
const DEFAULT_STAGE = 'reader'

/**
 * A line may link straight at a lexicon entry. The route is app/lexicon/[strongs]
 * (with app/lexicon/aramaic/[strongs] for the Aramaic reading), and
 * lib/services/lexicon-catalog.ts serves three families: Greek (G), Hebrew (H)
 * and Latin (L, e.g. L0031). Aramaic rows are filed under the Hebrew numbering,
 * so the Aramaic reading is a path segment. The old
 * `/lexicon/H2006?language=aramaic` spelling is 308'd to it and is no longer
 * emitted; anything else is a dead link.
 */
const LEXICON_HREF = /^\/lexicon\/(?:aramaic\/)?([GHL]\d+)$/

/** Required text on a CourseLetter, per lib/language-courses/types.ts. */
const LETTER_FIELDS = ['glyph', 'forms', 'name', 'sound', 'example', 'exampleSound', 'exampleGloss'] as const

/**
 * One alphabet range per course script, tested character by character.
 *
 * The point is a negative one: an English (or Latin) example pasted into the
 * Greek alphabet, or a Greek one into the Hebrew, is invisible to every other
 * rule here — the field is non-empty, so the old gate called it complete. Only
 * the four alphabet lessons use `letters`, and their examples are single words
 * with no reference, so no corpus can settle this; the script can.
 *
 *   Greek   Basic + Greek Extended (polytonic: Ἐν, ἀρχῇ)
 *   Hebrew  Hebrew block (niqqud are combining marks, so they are ignored);
 *           Aramaic shares the square script, and its course.script is 'hebrew'
 *   Latin   ASCII plus Latin-1/Latin Extended-A/Extended Additional (æ, œ, ō)
 */
const SCRIPT_ALPHABET: Record<ScriptFace, RegExp> = {
  greek: /[\u0370-\u03FF\u1F00-\u1FFF]/u,
  hebrew: /[\u0590-\u05FF\uFB1D-\uFB4F]/u,
  latin: /[A-Za-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u024F\u1E00-\u1EFF]/u,
}

const SCRIPT_LABEL: Record<ScriptFace, string> = {
  greek: 'Greek',
  hebrew: 'Hebrew',
  latin: 'Latin',
}

/**
 * True when every letter in `text` belongs to `script`'s alphabet.
 *
 * Combining marks (Hebrew niqqud, Greek breathings written as separate code
 * points) are not `\p{L}`, so they are skipped; accents precomposed per word
 * (ἀ, ῆ) fall inside the ranges. An example with no letters at all is not in
 * any script, which is what we want: a bare punctuation glyph proves nothing.
 */
function inScript(text: string, script: ScriptFace): boolean {
  const letters = [...text].filter((character) => /\p{L}/u.test(character))
  if (!letters.length) return false
  return letters.every((character) => SCRIPT_ALPHABET[script].test(character))
}

interface SourceLocation {
  file: string
  line: number
}

/** slug -> where it is declared, so a failure can name file:line instead of a bare slug. */
const slugLocations = new Map<string, SourceLocation[]>()

/** Slug -> the lines of its file, for locating an offending href. */
const fileLines = new Map<string, string[]>()

function loadSourceIndex(): void {
  let names: string[]
  try {
    names = readdirSync(LESSONS_DIR).filter((name) => name.endsWith('.ts'))
  } catch {
    return
  }
  for (const name of names) {
    const path = join(LESSONS_DIR, name)
    const lines = readFileSync(path, 'utf8').split('\n')
    fileLines.set(path, lines)
    lines.forEach((text, index) => {
      const match = text.match(/\bslug:\s*(['"])([^'"]+)\1/)
      if (!match) return
      const found = slugLocations.get(match[2]) ?? []
      found.push({ file: path, line: index + 1 })
      slugLocations.set(match[2], found)
    })
  }
}

/**
 * Slugs are unique only within a course ('alphabet' and 'sounds' exist in all
 * four), so pick the declaration in this course's own file when it exists. The
 * course files follow `greek*.ts`, `hebrew*.ts`, `aramaic*.ts`, `latin*.ts`.
 */
function locate(language: string, slug: string): SourceLocation | undefined {
  const found = slugLocations.get(slug) ?? []
  return (
    found.find((candidate) => {
      const name = candidate.file.slice(candidate.file.lastIndexOf('/') + 1)
      return name === `${language}.ts` || name.startsWith(`${language}-`)
    }) ?? found[0]
  )
}

function where(language: string, slug: string): string {
  if (slug === '(course)') return `lib/language-courses/${language}.ts`
  const found = locate(language, slug)
  return found ? `${relative(ROOT, found.file)}:${found.line}` : 'lib/language-courses (declaration not found)'
}

/** Prefer the href's own line; fall back to the lesson's declaration. */
function hrefWhere(language: string, slug: string, href: string): string {
  const found = locate(language, slug)
  if (!found) return where(language, slug)
  const lines = fileLines.get(found.file) ?? []
  const needle = new RegExp(`href:\\s*(['"])${href.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\1`)
  const index = lines.findIndex((text, lineIndex) => lineIndex + 1 >= found.line && needle.test(text))
  return `${relative(ROOT, found.file)}:${index >= 0 ? index + 1 : found.line}`
}

interface Defect {
  language: string
  slug: string
  detail: string
  /** Set when the failure belongs to a specific source line, e.g. a bad href. */
  location?: string
}

interface Warning {
  language: string
  slug: string
  detail: string
}

interface LanguageTally {
  language: string
  total: number
  valid: number
  alphabet: number
  /** Letters on this course's alphabet lesson(s); the alphabet column counts lessons. */
  letters: number
  synthesis: number
  failing: number
  lines: number
  checks: number
  byStage: Map<string, number>
}

const defects: Defect[] = []
const warnings: Warning[] = []
const tallies: LanguageTally[] = []
/** Lexicon links that carry `?language=...`; legitimate, but worth printing. */
let queryHrefs = 0
/** Alphabet letters seen, and how many carry an example in their own script. */
let letterTotal = 0
let letterInScript = 0
/** Alphabet-shaped lessons seen, including any that fail a rule below. */
let alphabetLessons = 0
/** Warnings raised for two checks in one lesson sharing a prompt. */
let duplicatePrompts = 0

function fail(language: string, slug: string, detail: string, location?: string): void {
  defects.push({ language, slug, detail, location })
}

function warn(language: string, slug: string, detail: string): void {
  warnings.push({ language, slug, detail })
}

function nonEmpty(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0
}

/** True when the lesson carries letters instead of steps, i.e. the alphabet page. */
function isAlphabet(lesson: CourseLesson): boolean {
  return (lesson.letters?.length ?? 0) > 0
}

/**
 * A synthesis lesson argues from the lessons before it and has no single
 * passage to cite. It is exempt from the passage requirement only because the
 * exemption is written down in `lesson.synthesis`; an undocumented passage-less
 * lesson is the gate-invisible defect, not this.
 */
function isSynthesis(lesson: CourseLesson): boolean {
  return nonEmpty(lesson.synthesis)
}

function lessonLines(lesson: CourseLesson): number {
  return (lesson.steps ?? []).reduce((count, step) => count + (step.lines?.length ?? 0), 0)
}

function checkCourse(course: LanguageCourse): void {
  const tally: LanguageTally = {
    language: course.id,
    total: course.lessons.length,
    valid: 0,
    alphabet: 0,
    letters: 0,
    synthesis: 0,
    failing: 0,
    lines: 0,
    checks: 0,
    byStage: new Map(),
  }

  const stageIds = new Set<string>()
  for (const stage of course.stages) {
    if (stageIds.has(stage.id)) fail(course.id, '(course)', `stage id '${stage.id}' is declared twice`)
    stageIds.add(stage.id)
    if (!nonEmpty(stage.title) || !nonEmpty(stage.promise)) {
      fail(course.id, '(course)', `stage '${stage.id}' is missing a title or promise`)
    }
  }
  if (!stageIds.has(DEFAULT_STAGE)) {
    fail(course.id, '(course)', `no '${DEFAULT_STAGE}' stage, so a lesson without stageId resolves nowhere`)
  }

  const seen = new Map<string, number>()
  for (const lesson of course.lessons) {
    seen.set(lesson.slug, (seen.get(lesson.slug) ?? 0) + 1)
  }
  for (const [slug, count] of seen) {
    if (count > 1) fail(course.id, slug, `slug is used by ${count} lessons in ${course.id}`)
  }

  for (const lesson of course.lessons) {
    checkLesson(course, lesson, stageIds, tally)
  }
  const failing = new Set(
    defects
      .filter((defect) => defect.language === course.id && seen.has(defect.slug))
      .map((defect) => defect.slug),
  )
  tally.failing = failing.size
  tallies.push(tally)
}

function checkLesson(
  course: LanguageCourse,
  lesson: CourseLesson,
  stageIds: ReadonlySet<string>,
  tally: LanguageTally,
): void {
  const language = course.id
  const slug = lesson.slug
  const defectsBefore = defects.length

  const stage = lesson.stageId ?? DEFAULT_STAGE
  tally.byStage.set(stage, (tally.byStage.get(stage) ?? 0) + 1)
  tally.lines += lessonLines(lesson)
  tally.checks += lesson.checks?.length ?? 0

  // (a) Structural integrity.
  if (!nonEmpty(slug)) fail(language, slug, 'lesson has no slug')
  if (lesson.stageId !== undefined && !stageIds.has(lesson.stageId)) {
    fail(language, slug, `stageId '${lesson.stageId}' is not a stage of ${language}`)
  }
  // `status` is typed as the literal `'ready'` in types.ts, so the compiler
  // refuses any other value at the point a lesson is written. The old runtime
  // assertion guarded a union whose second member (`'outlined'`) had no
  // producers and no callers; there is nothing left to assert.
  if (!nonEmpty(lesson.title)) fail(language, slug, 'title is empty')
  if (!nonEmpty(lesson.aim)) fail(language, slug, 'aim is empty')
  if (!(lesson.practices?.length > 0) || lesson.practices.some((practice) => !nonEmpty(practice))) {
    fail(language, slug, 'practices is empty or holds a blank entry')
  }

  // (b) Alphabet lessons carry letters instead of steps.
  if (isAlphabet(lesson)) {
    alphabetLessons += 1
    for (const letter of lesson.letters ?? []) {
      letterTotal += 1
      tally.letters += 1
      if (!nonEmpty(letter.id)) fail(language, slug, 'letter has no id')
      for (const field of LETTER_FIELDS) {
        if (!nonEmpty(letter[field])) fail(language, slug, `letter '${letter.id || '?'}' has an empty ${field}`)
      }
      // The field being non-empty is not evidence that it is in the right
      // alphabet: a Latin example in a Greek lesson reads as complete to every
      // other rule here. These examples are single words with no reference, so
      // the script is the one property a corpus cannot supply and a range test can.
      if (nonEmpty(letter.example)) {
        if (inScript(letter.example, course.script)) {
          letterInScript += 1
        } else {
          fail(
            language,
            slug,
            `letter '${letter.id || '?'}' example '${letter.example}' is not ${SCRIPT_LABEL[course.script]} script`,
          )
        }
      }
    }
    // Alphabet lessons have no checks today; if one grows a check, its text is
    // still held to the same rule rather than skipped with the passage rules.
    checkChecks(language, slug, lesson.checks ?? [])
    // Exempt from the passage/step/check-count rules; reported in the alphabet column.
    if (defects.length === defectsBefore) tally.alphabet += 1
    return
  }

  const lineCount = lessonLines(lesson)
  const passage = lesson.passage?.reference

  if (isSynthesis(lesson)) {
    // (d) An explicit synthesis is the only legitimate way to cite no passage.
    if (lesson.passage) {
      warn(language, slug, 'declared as synthesis but also carries a passage; the passage will be fidelity-checked')
    }
    if ((lesson.steps?.length ?? 0) === 0) fail(language, slug, 'synthesis lesson has no steps')
    if (!(lesson.steps ?? []).some((step) => nonEmpty(step.body))) {
      fail(language, slug, 'synthesis lesson has no step with a body')
    }
    if (lineCount > 0 && !nonEmpty(passage)) {
      fail(language, slug, 'synthesis lesson quotes lines but names no passage, so check:fidelity cannot check them')
    }
  } else {
    if (!nonEmpty(passage)) {
      // (d) The gate-invisible class. collectCourseLines emits nothing for this
      // lesson, so check:fidelity has nothing to inspect and reports PASS.
      fail(
        language,
        slug,
        'GATE-INVISIBLE: no passage and no declared synthesis, so check:fidelity never sees this lesson',
      )
    }
    if ((lesson.steps?.length ?? 0) === 0) fail(language, slug, 'no steps')
    if (lineCount === 0) {
      fail(
        language,
        slug,
        'GATE-INVISIBLE: steps hold no lines, so check:fidelity never sees a form from this lesson',
      )
    }
  }

  // (b) Checks are what make a lesson teachable. Every stage owes two, except
  // Workbench: its whole design is one open question ("asks one question of a
  // line, and the answer stays hidden" — latin.ts pathNote), and the workbench
  // helpers in all four courses build `checks: [spec.check]`. Demanding a second
  // one would mean inventing answers to a question the stage exists to leave open.
  const requiredChecks = stage === 'workbench' ? 1 : 2
  const checks = lesson.checks ?? []
  if (checks.length < requiredChecks) {
    fail(language, slug, `only ${checks.length} check(s); the ${stage} stage requires at least ${requiredChecks}`)
  }
  checkChecks(language, slug, checks)

  // (c) Every line is readable: form, sound, gloss, and a live lexicon link.
  for (const [stepIndex, step] of (lesson.steps ?? []).entries()) {
    if (!nonEmpty(step.title)) warn(language, slug, `step ${stepIndex + 1} has an empty title`)
    if (!nonEmpty(step.body)) warn(language, slug, `step ${stepIndex + 1} has an empty body`)
    for (const [lineIndex, line] of (step.lines ?? []).entries()) {
      const at = `step ${stepIndex + 1} line ${lineIndex + 1}`
      if (!nonEmpty(line.form)) fail(language, slug, `${at}: form is empty`)
      if (!nonEmpty(line.sound)) fail(language, slug, `${at}: sound is empty`)
      if (!nonEmpty(line.gloss)) fail(language, slug, `${at}: gloss is empty`)
      if (line.href === undefined) continue
      const match = line.href.match(LEXICON_HREF)
      if (!match) {
        fail(language, slug, `${at}: href '${line.href}' is not a lexicon entry link`, hrefWhere(language, slug, line.href))
        continue
      }
      const [, , requested] = match
      if (requested && requested !== language) {
        fail(
          language,
          slug,
          `${at}: href '${line.href}' asks for the ${requested} lexicon inside ${language}`,
          hrefWhere(language, slug, line.href),
        )
      }
      if (requested) queryHrefs += 1
    }
  }

  if (defects.length === defectsBefore) {
    if (isSynthesis(lesson)) tally.synthesis += 1
    else tally.valid += 1
  }
}

/**
 * Prompt and answer text, for every lesson that has checks.
 *
 * An empty answer is a defect: the lesson asks a question it cannot resolve.
 * A repeated prompt inside one lesson is not — a lesson may deliberately ask
 * the same thing twice — so it is a warning. It is usually a copy-paste slip
 * (two checks whose second prompt was never rewritten), and the warning costs
 * nothing while a blocking rule would need evidence the corpus does not have.
 */
function checkChecks(language: string, slug: string, checks: readonly LessonCheck[]): void {
  for (const check of checks) {
    if (!nonEmpty(check.prompt)) fail(language, slug, 'check has an empty prompt')
    if (!nonEmpty(check.answer)) fail(language, slug, 'check has an empty answer')
  }

  const prompts = new Map<string, number>()
  for (const check of checks) {
    if (!nonEmpty(check.prompt)) continue
    // Whitespace-only differences are the same question to a reader.
    const key = check.prompt.trim().replace(/\s+/g, ' ')
    prompts.set(key, (prompts.get(key) ?? 0) + 1)
  }
  for (const [prompt, count] of prompts) {
    if (count < 2) continue
    duplicatePrompts += 1
    const shown = prompt.length > 60 ? `${prompt.slice(0, 57)}...` : prompt
    warn(language, slug, `${count} checks share the prompt '${shown}' (copy-paste slip?)`)
  }
}

function checkRegistry(): void {
  const ids = LANGUAGE_COURSES.map((course) => course.id)
  for (const id of COURSE_IDS) {
    const count = ids.filter((present) => present === id).length
    if (count === 0) fail(id, '(course)', `${id} is declared in COURSE_IDS but missing from LANGUAGE_COURSES`)
    if (count > 1) fail(id, '(course)', `${id} appears ${count} times in LANGUAGE_COURSES`)
  }
  for (const course of LANGUAGE_COURSES) {
    if (!nonEmpty(course.name) || !nonEmpty(course.description)) {
      fail(course.id, '(course)', 'course is missing a name or description')
    }
    if (!(course.lessons?.length > 0)) fail(course.id, '(course)', 'course has no lessons')
    checkOpening(course)
  }
}

const OPENING_WORD_FIELDS = ['form', 'sound', 'gloss'] as const

/**
 * The course opening (the first screen of every course) was never audited: not
 * its script, not its words, not even whether the words it itemises are the
 * words it quotes.
 *
 * Its reference is a real passage, but resolving the words against the corpus
 * would mean importing the corpus loaders that check-scripture-fidelity.ts
 * owns. That would duplicate the fidelity machinery and make this gate pay the
 * corpus load time on every run, so the corpus half is deliberately left to
 * check:fidelity. What is cheap and still worth having is self-consistency:
 * the quoted line is in the course's own alphabet, and every word the opening
 * glosses actually occurs in the line it quotes.
 */
function checkOpening(course: LanguageCourse): void {
  const opening = course.opening
  if (!opening) {
    fail(course.id, '(course)', 'course has no opening')
    return
  }
  if (!nonEmpty(opening.reference)) fail(course.id, '(course)', 'course opening has no reference')
  if (!nonEmpty(opening.script)) fail(course.id, '(course)', 'course opening has no script')
  if (!nonEmpty(opening.sound)) fail(course.id, '(course)', 'course opening has no sound')
  if (!nonEmpty(opening.gloss)) fail(course.id, '(course)', 'course opening has no gloss')
  if (nonEmpty(opening.script) && !inScript(opening.script, course.script)) {
    fail(
      course.id,
      '(course)',
      `course opening script is not ${SCRIPT_LABEL[course.script]} script: '${opening.script}'`,
    )
  }

  const words = opening.words ?? []
  if (!words.length) {
    warn(course.id, '(course)', 'course opening carries no words')
    return
  }

  const quoted = opening.script.normalize('NFC')
  for (const [index, word] of words.entries()) {
    for (const field of OPENING_WORD_FIELDS) {
      if (!nonEmpty(word[field])) {
        fail(course.id, '(course)', `course opening word ${index + 1} has an empty ${field}`)
      }
    }
    if (!nonEmpty(word.form)) continue
    if (!inScript(word.form, course.script)) {
      fail(
        course.id,
        '(course)',
        `course opening word '${word.form}' is not ${SCRIPT_LABEL[course.script]} script`,
      )
    }
    // Warning, not an error: a legitimately inflected or elided form could be
    // described by a word that is not a literal substring of the quoted line.
    // Today every opening word is a substring; a new miss is worth a look.
    if (nonEmpty(quoted) && !quoted.includes(word.form.normalize('NFC'))) {
      warn(
        course.id,
        '(course)',
        `course opening word '${word.form}' does not appear in the quoted line '${opening.script}'`,
      )
    }
  }
}

function printTable(): void {
  console.log('')
  console.log('language   lessons  valid  alphabet  letters  synthesis  failing  lines')
  for (const tally of tallies) {
    console.log(
      `${tally.language.padEnd(10)} ${String(tally.total).padStart(7)}  ${String(tally.valid).padStart(5)}  ${String(tally.alphabet).padStart(8)}  ${String(tally.letters).padStart(7)}  ${String(tally.synthesis).padStart(9)}  ${String(tally.failing).padStart(7)}  ${String(tally.lines).padStart(6)}`,
    )
  }
  const sum = (pick: (tally: LanguageTally) => number) => tallies.reduce((total, tally) => total + pick(tally), 0)
  console.log(
    `${'total'.padEnd(10)} ${String(sum((tally) => tally.total)).padStart(7)}  ${String(sum((tally) => tally.valid)).padStart(5)}  ${String(sum((tally) => tally.alphabet)).padStart(8)}  ${String(sum((tally) => tally.letters)).padStart(7)}  ${String(sum((tally) => tally.synthesis)).padStart(9)}  ${String(sum((tally) => tally.failing)).padStart(7)}  ${String(sum((tally) => tally.lines)).padStart(6)}`,
  )

  const stages = [...new Set(LANGUAGE_COURSES.flatMap((course) => course.stages.map((stage) => stage.id)))]
  for (const tally of tallies) {
    for (const stage of tally.byStage.keys()) if (!stages.includes(stage)) stages.push(stage)
  }
  console.log('')
  console.log(`stage      ${tallies.map((tally) => tally.language.padStart(8)).join('')}  ${'total'.padStart(7)}`)
  for (const stage of stages) {
    const cells = tallies.map((tally) => String(tally.byStage.get(stage) ?? 0).padStart(8))
    const total = tallies.reduce((count, tally) => count + (tally.byStage.get(stage) ?? 0), 0)
    console.log(`${stage.padEnd(10)} ${cells.join('')}  ${String(total).padStart(7)}`)
  }
  console.log(
    `${'total'.padEnd(10)} ${tallies.map((tally) => String(tally.total).padStart(8)).join('')}  ${String(sum((tally) => tally.total)).padStart(7)}`,
  )
}

function printDefects(): void {
  if (!defects.length) return
  console.error('')
  for (const language of LANGUAGE_COURSES.map((course) => course.id)) {
    const here = defects.filter((defect) => defect.language === language)
    if (!here.length) continue
    console.error(`${language} (${here.length} problem${here.length === 1 ? '' : 's'})`)
    for (const defect of here) {
      console.error(`  ${defect.location ?? where(language, defect.slug)}  ${defect.slug}: ${defect.detail}`)
    }
  }
}

function printWarnings(): void {
  if (!warnings.length) return
  console.log('')
  for (const warning of warnings) {
    console.log(`WARN ${where(warning.language, warning.slug)}  ${warning.slug}: ${warning.detail}`)
  }
}

function main(): void {
  loadSourceIndex()
  checkRegistry()
  for (const course of LANGUAGE_COURSES) checkCourse(course)

  printTable()
  printWarnings()
  printDefects()

  const alphabet = tallies.reduce((count, tally) => count + tally.alphabet, 0)
  const letters = tallies.reduce((count, tally) => count + tally.letters, 0)
  const synthesis = tallies.reduce((count, tally) => count + tally.synthesis, 0)
  const valid = tallies.reduce((count, tally) => count + tally.valid, 0)
  const failing = tallies.reduce((count, tally) => count + tally.failing, 0)
  const total = tallies.reduce((count, tally) => count + tally.total, 0)

  console.log('')
  console.log(
    `${total} lessons: ${valid} structural-valid, ` +
      `${alphabet} alphabet-exempt, ${synthesis} synthesis-exempt, ${failing} failing`,
  )
  console.log(
    `alphabet letters: ${letters} across ${alphabetLessons} lessons, ${letterInScript} in the expected script`,
  )
  console.log(
    `warnings: ${warnings.length} (duplicate check prompts: ${duplicatePrompts}); warnings never fail this gate`,
  )
  console.log(
    `lexicon links: ${queryHrefs} carry ?language=... (the app/lexicon route reads it), the rest are bare /lexicon/[GHL]<id>`,
  )
  console.log(
    'This gate is structural only. Run `npm run check:fidelity` for form-level verification ' +
      'that every quoted form is contiguous in its cited passage.',
  )

  if (defects.length) {
    console.error(`\nFAIL: ${defects.length} structural problem(s) in the lesson corpus`)
    process.exitCode = 1
  } else {
    console.log('\nPASS: every lesson is complete, addressable, and visible to the fidelity gate')
  }
}

try {
  main()
} catch (error) {
  console.error(error)
  process.exitCode = 1
}

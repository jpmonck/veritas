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
import { COURSE_IDS, type CourseLesson, type LanguageCourse } from '../lib/language-courses/types'

const HERE = typeof __dirname === 'string' ? __dirname : resolve(process.cwd(), 'scripts')
const ROOT = resolve(HERE, '..')
const LESSONS_DIR = join(ROOT, 'lib/language-courses')

/** The stageReader lessons use when they do not name one (lib/language-courses/chapters.ts). */
const DEFAULT_STAGE = 'reader'

/**
 * A line may link straight at a lexicon entry. The route is app/lexicon/[strongs]
 * and lib/services/lexicon-catalog.ts serves three families: Greek (G),
 * Hebrew (H) and Latin (L, e.g. L0031). The page also reads a `language`
 * search param (app/lexicon/[strongs]/page.tsx) that the Aramaic course uses to
 * disambiguate homographs, so `/lexicon/H2006?language=aramaic` is the same
 * route, not a typo. Anything else is a dead link.
 */
const LEXICON_HREF = /^\/lexicon\/([GHL]\d+)(?:\?language=([a-z]+))?$/

/** Required text on a CourseLetter, per lib/language-courses/types.ts. */
const LETTER_FIELDS = ['glyph', 'forms', 'name', 'sound', 'example', 'exampleSound', 'exampleGloss'] as const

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
  if (lesson.status !== 'ready') {
    // `outlined` is a scaffold state (types.ts, outlinedLesson) and the nav hides
    // it, so it is not a lesson the corpus can claim. Nothing in the corpus used
    // it when this gate was written; a new one is a signal, not a pass.
    fail(language, slug, `status is '${lesson.status}'; only 'ready' lessons belong in the corpus`)
  }

  if (!nonEmpty(lesson.title)) fail(language, slug, 'title is empty')
  if (!nonEmpty(lesson.aim)) fail(language, slug, 'aim is empty')
  if (!(lesson.practices?.length > 0) || lesson.practices.some((practice) => !nonEmpty(practice))) {
    fail(language, slug, 'practices is empty or holds a blank entry')
  }

  // (b) Alphabet lessons carry letters instead of steps.
  if (isAlphabet(lesson)) {
    for (const letter of lesson.letters ?? []) {
      if (!nonEmpty(letter.id)) fail(language, slug, 'letter has no id')
      for (const field of LETTER_FIELDS) {
        if (!nonEmpty(letter[field])) fail(language, slug, `letter '${letter.id || '?'}' has an empty ${field}`)
      }
    }
    // Exempt from the passage/step/check rules; reported in the alphabet column.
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
  for (const check of checks) {
    if (!nonEmpty(check.prompt)) fail(language, slug, 'check has an empty prompt')
    if (!nonEmpty(check.answer)) fail(language, slug, 'check has an empty answer')
  }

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
    if (!course.opening || !nonEmpty(course.opening.reference)) {
      fail(course.id, '(course)', 'course opening has no reference')
    }
  }
}

function printTable(): void {
  console.log('')
  console.log('language   lessons  valid  alphabet  synthesis  failing  lines')
  for (const tally of tallies) {
    console.log(
      `${tally.language.padEnd(10)} ${String(tally.total).padStart(7)}  ${String(tally.valid).padStart(5)}  ${String(tally.alphabet).padStart(8)}  ${String(tally.synthesis).padStart(9)}  ${String(tally.failing).padStart(7)}  ${String(tally.lines).padStart(6)}`,
    )
  }
  const sum = (pick: (tally: LanguageTally) => number) => tallies.reduce((total, tally) => total + pick(tally), 0)
  console.log(
    `${'total'.padEnd(10)} ${String(sum((tally) => tally.total)).padStart(7)}  ${String(sum((tally) => tally.valid)).padStart(5)}  ${String(sum((tally) => tally.alphabet)).padStart(8)}  ${String(sum((tally) => tally.synthesis)).padStart(9)}  ${String(sum((tally) => tally.failing)).padStart(7)}  ${String(sum((tally) => tally.lines)).padStart(6)}`,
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

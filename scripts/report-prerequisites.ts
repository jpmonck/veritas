/**
 * Curriculum prerequisite report.
 *
 * Run: npm run report:prerequisites
 *
 * This is a REPORT, not a gate. It answers one structural question the other
 * five checks do not: does a lesson apply a grammatical construction before any
 * lesson explains it? The answer is derived from the same corpora the fidelity
 * and gloss gates already use (STEPBible TAGNT and morphhb WLC), so the
 * morphology is not a second parser and not a guess from the lesson prose.
 *
 * Why it does not block CI:
 *
 *   The naive rule — every lesson that exhibits a construction must follow the
 *   lesson that first names it — flags 431 Greek, 1620 Hebrew and 162 Aramaic
 *   lesson/construction pairs, because a reader lesson quotes whatever its
 *   passage contains. That is not a defect; it is what readers do. The
 *   calibrated rule in lib/curriculum-morphology.ts flags only a lesson that
 *   *labels* a construction (line note or check prompt) before any lesson
 *   *explains* it (aim, practices, note/step prose, check answer). It leaves 4
 *   candidates: three in the Greek article lesson, one Qal tag.
 *
 *   Reading all four by hand (the study is recorded in the commit message)
 *   found 0 prerequisite defects. Two notes explain the construction in the
 *   same sentence that labels it ("Nominative. ὁ λόγος is the subject."), and
 *   the other two tags ("Genitive.", "Qal participle ms.") are metadata that
 *   the reader does not need to answer anything. A gate over these would fail
 *   on a note style, not on a learning order, so this ships as a report. The
 *   `--check` flag exists for the day a real defect is found.
 *
 * Exit codes: 0 for the report (even with candidates); 1 only for a missing
 * corpus, an internal self-test failure, or `--check` with candidates.
 */
import { existsSync, readdirSync } from 'node:fs'
import { join, resolve } from 'node:path'

import { aramaicCourse } from '../lib/language-courses/aramaic'
import { greekCourse } from '../lib/language-courses/greek'
import { hebrewCourse } from '../lib/language-courses/hebrew'
import { latinCourse } from '../lib/language-courses/latin'
import type { CourseLesson, LanguageCourse } from '../lib/language-courses/types'
import {
  analyseCurriculum,
  collectExhibits,
  describePoint,
  type CurriculumReport,
  type ExhibitReport,
  type MorphLanguage,
} from './lib/curriculum-morphology'
import { loadGreekCorpus, loadWlcCorpus, type Corpus } from './lib/scripture-text'

const HERE = typeof __dirname === 'string' ? __dirname : resolve(process.cwd(), 'scripts')
const ROOT = resolve(HERE, '..')
const CHECK = process.argv.includes('--check')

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

function plural(count: number, singular: string, pluralForm = `${singular}s`): string {
  return `${count} ${count === 1 ? singular : pluralForm}`
}

/**
 * Exercise the rule on a two-lesson synthetic course. The self-test is not a
 * corpus assertion: it proves the analyser can bite, so a future change that
 * makes every rule vacuous fails here rather than silently reporting zero.
 */
function selfTest(): void {
  const stage = (id: string, title: string) => ({ id, title, college: '', promise: '', corpus: '' })
  const opening = { script: 'λόγος', sound: 'lo-gos', gloss: 'word', reference: 'John 1:1', href: '#', words: [] }
  const lesson = (slug: string, aim: string, body: string, note: string | null): CourseLesson => ({
    slug,
    title: slug,
    aim,
    practices: [],
    status: 'ready',
    steps: [
      {
        title: 'Words',
        body,
        lines: [{ form: 'λόγος', sound: 'lo-gos', gloss: 'word', ...(note ? { note } : {}) }],
      },
    ],
    checks: [],
  })
  const course = (lessons: CourseLesson[]): LanguageCourse => ({
    id: 'greek',
    name: 'synthetic',
    description: 'synthetic',
    direction: 'ltr',
    script: 'greek',
    opening,
    stages: [stage('reader', 'Reader'), stage('syntax', 'Syntax')],
    lessons,
  })
  const exhibits = (slugs: string[]): ExhibitReport => ({
    language: 'greek',
    byLesson: new Map(slugs.map((slug) => [slug, new Set(['greek.mood.imperative'])])),
    forms: new Map(
      slugs.map((slug) => [
        slug,
        [{ form: 'λόγος', morph: 'V-PAM-2S', constructions: ['greek.mood.imperative'] }],
      ]),
    ),
    coverage: {
      lessons: slugs.length,
      lessonsWithMorphology: slugs.length,
      lines: slugs.length,
      matchedLines: slugs.length,
      linesWithMorphology: slugs.length,
      linesWithoutMorphology: 0,
      formsWithConstruction: slugs.length,
      constructionsExhibited: 1,
      constructionsInCatalogue: 21,
      unannotated: 'none',
    },
  })

  const flagged = analyseCurriculum(
    course([
      lesson('a', 'Read the line.', 'The words.', 'Imperative.'),
      lesson('b', 'Meet the imperative.', 'A command.', null),
    ]),
    'greek',
    exhibits(['a']),
  )
  if (flagged.violations.length !== 1 || flagged.violations[0].lesson.lesson.slug !== 'a') {
    throw new Error(`self-test: label before explanation was not flagged (got ${flagged.violations.length})`)
  }

  const quiet = analyseCurriculum(
    course([
      lesson('a', 'Read the line.', 'The imperative is a command.', 'Imperative.'),
      lesson('b', 'Meet the imperative.', 'A command.', null),
    ]),
    'greek',
    exhibits(['a']),
  )
  if (quiet.violations.length !== 0) {
    throw new Error(`self-test: an explained term was still flagged (got ${quiet.violations.length})`)
  }

  console.log('  self-test  2/2 (label before explanation bites; explained label does not)')
}

interface LanguageRun {
  language: MorphLanguage
  label: string
  report: CurriculumReport
}

function printCoverage(run: LanguageRun): void {
  const { language, label, report } = run
  const c = report.exhibits.coverage
  console.log(`\n${label} (${language})`)
  console.log(
    `  coverage    ${plural(c.lessons, 'lesson')}, ${plural(c.lines, 'quoted line')}, ` +
      `${plural(c.matchedLines, 'contiguous match', 'contiguous matches')}, ` +
      `${plural(c.linesWithMorphology, 'line with morphology', 'lines with morphology')}`,
  )
  console.log(
    `  morphology  ${plural(c.formsWithConstruction, 'form parsed', 'forms parsed')}; ` +
      `${c.constructionsExhibited}/${c.constructionsInCatalogue} catalogue constructions exhibited` +
      (c.unannotated === 'none' ? '' : `; ${c.unannotated}`),
  )
  if (c.linesWithoutMorphology) {
    console.log(
      `  note        ${plural(c.linesWithoutMorphology, 'contiguous line')} carries no morphology ` +
        '(qere margin, Swete, or a multi-run ellipsis); excluded from the exhibit count',
    )
  }
  const promptApplications = report.violations.filter((application) =>
    application.evidence.some((evidence) => /^check \d+ prompt:/.test(evidence)),
  ).length
  const noteApplications = report.violations.length - promptApplications
  const lagging = report.constructions.reduce((sum, row) => sum + row.laggingLessons, 0)
  console.log(
    `  result      ${plural(report.violations.length, 'label-before-explanation candidate')} ` +
      `in ${plural(report.violatingLessons, 'lesson')} ` +
      `(${promptApplications} via check prompt, ${noteApplications} via line note); ` +
      `${plural(report.neverExplained.length, 'construction')} exhibited but never explained; ` +
      `${plural(lagging, 'exhibiting lesson/construction pair')} before the first explanation (not counted as defects)`,
  )
}

function printConstructions(run: LanguageRun): void {
  const { report } = run
  const interesting = report.constructions.filter((row) => row.exhibitedLessons > 0)
  if (!interesting.length) return
  console.log('\n  construction                                exh  first exhibited                  first explained                   lag  labels')
  for (const row of interesting) {
    console.log(
      `  ${row.construction.id.padEnd(42)} ${String(row.exhibitedLessons).padStart(4)}  ` +
        `${describePoint(row.firstExhibited).padEnd(31)}  ${describePoint(row.firstExplained).padEnd(32)}  ` +
        `${String(row.laggingLessons).padStart(3)}  ${String(row.applications.length).padStart(3)}`,
    )
  }
  const never = report.neverExplained
  if (never.length) {
    console.log('\n  exhibited but never explained in prose:')
    for (const row of never) {
      console.log(
        `    ${row.construction.id} (${row.exhibitedLessons} lessons, first ${describePoint(row.firstExhibited)})`,
      )
    }
  }
  const unseen = report.unseen
  if (unseen.length) {
    console.log(`\n  catalogue constructions not exhibited in this course: ${unseen.map((row) => row.construction.id).join(', ')}`)
  }
}

function printViolations(run: LanguageRun): void {
  const { language, report } = run
  if (!report.violations.length) return
  console.log(`\n  CANDIDATES (${language}) — label before explanation:`)
  for (const application of report.violations) {
    const point = describePoint(application.lesson)
    console.log(
      `  - ${application.construction.id}: ${point} [${application.reference ?? 'no citation'}]`,
    )
    console.log(`    aim: ${application.lesson.lesson.aim}`)
    for (const evidence of application.evidence) console.log(`    ${evidence}`)
    if (application.forms.length) {
      const forms = application.forms.slice(0, 5).join(' | ')
      console.log(`    forms: ${forms}${application.forms.length > 5 ? ` … +${application.forms.length - 5}` : ''}`)
    }
    const row = report.constructions.find((item) => item.construction.id === application.construction.id)
    if (row?.firstExplained) {
      console.log(
        `    first explanation: ${describePoint(row.firstExplained)} — ${row.firstExplained.lesson.aim}`,
      )
    }
  }
}

function main(): void {
  console.log('prerequisite report')
  selfTest()

  const files = greekFiles()
  const wlcDir = findWlc()
  if (!files.length) {
    console.error('FAIL: no TAGNT files in data/stepbible; run the corpus fetch first')
    process.exitCode = 1
    return
  }
  if (!wlcDir) {
    console.error('FAIL: no WLC XML in data/hebrew-raw/wlc or /tmp/wlc; run the corpus fetch first')
    process.exitCode = 1
    return
  }

  const greek: Corpus = loadGreekCorpus(files)
  const wlc: Corpus = loadWlcCorpus(wlcDir)
  const runs: LanguageRun[] = (
    [
      [greekCourse, 'Greek', 'greek', greek],
      [hebrewCourse, 'Hebrew', 'hebrew', wlc],
      [aramaicCourse, 'Aramaic', 'aramaic', wlc],
    ] as const
  ).map(([course, label, language, corpus]) => ({
    label,
    language: language as MorphLanguage,
    report: analyseCurriculum(course, language as MorphLanguage, collectExhibits(course, language as MorphLanguage, corpus)),
  }))

  for (const run of runs) {
    printCoverage(run)
    printConstructions(run)
    printViolations(run)
  }

  // The Latin course has no morphological annotation on disk: latVUC is a text
  // witness, and audit-latin-forms.py classifies forms by surface, not parse.
  // A prose-only check would measure the prose, not the corpus, so it is left
  // out rather than half-built.
  console.log(`\nLatin (${latinCourse.lessons.length} lessons)`)
  console.log('  skipped     no morphological annotation in the Latin corpus (latVUC); this report does not guess a parse')

  const total = runs.reduce(
    (sum, run) => ({ candidates: sum.candidates + run.report.violations.length, lessons: sum.lessons + run.report.violatingLessons }),
    { candidates: 0, lessons: 0 },
  )
  console.log('')
  console.log(
    `summary     ${plural(total.candidates, 'label-before-explanation candidate')} in ` +
      `${plural(total.lessons, 'lesson')} across Greek, Hebrew and Aramaic`,
  )
  if (!total.candidates) {
    console.log('            every construction named by a line note or check prompt was explained earlier')
  } else {
    console.log('            each candidate is printed with the label and the first explanation; see the commit precision study')
  }
  if (CHECK && total.candidates) {
    console.error(`\nFAIL: ${plural(total.candidates, 'prerequisite candidate')} (--check)`)
    process.exitCode = 1
  }
}

try {
  main()
} catch (error) {
  console.error(error)
  process.exitCode = 1
}

/**
 * Repo-level scripture fidelity gate for the four biblical-language courses.
 *
 * Run: npm run check:fidelity
 *
 * It answers two questions. Does every quotation in lib/language-courses/ still
 * match the source text the app imports? That half is offline and runs in CI.
 * Do the stored occurrence rows still describe a contiguous 1..N word run?
 * That half runs only when a connection string is exported; CI never sets one,
 * so CI verifies the first question alone.
 *
 * Sources, all local and all already used by the importers:
 *   Greek   data/stepbible/TAGNT*.txt             (STEPBible TAGNT, New Testament)
 *   Greek LXX data/lxx-swete/41.Jonas.txt         (Swete 1909 Jonah, the Old
 *                                                 Testament TAGNT omits)
 *   Hebrew  data/hebrew-raw/wlc or /tmp/wlc       (Westminster Leningrad Codex)
 *   Aramaic the same WLC
 *   Latin   /tmp/latvuc or /tmp/latVUC_usfm.zip   (Clementine Vulgate)
 *
 * No credentials are required. The course checks run entirely offline. The
 * stored greek_occurrences/hebrew_occurrences indexes get a separate, read-only
 * check when a connection string is exported into the environment: DATABASE_URL,
 * SUPABASE_DB_URL, POSTGRES_URL_NON_POOLING or POSTGRES_URL (see databaseUrl
 * below). dotenv is deliberately not loaded, so .env alone never turns this
 * into a network call.
 */
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, readdirSync, rmSync } from 'node:fs'
import { join, resolve } from 'node:path'

import { aramaicCourse } from '../lib/language-courses/aramaic'
import { greekCourse } from '../lib/language-courses/greek'
import { hebrewCourse } from '../lib/language-courses/hebrew'
import { collectCourseLines, collectLessonReferences } from './lib/course-lines'
import {
  auditLines,
  referenceErrorsFor,
  type AuditResult,
  type CourseLineRecord,
} from './lib/fidelity-audit'
import { loadGreekCorpus, loadLxxCorpus, loadWlcCorpus, verseKey, type Corpus } from './lib/scripture-text'
import { parseReference } from './lib/scripture-reference'

const HERE = typeof __dirname === 'string' ? __dirname : resolve(process.cwd(), 'scripts')
const ROOT = resolve(HERE, '..')

/**
 * Greek lessons quote the Nestle-Aland text. TAGNT's `#<position>` numbering is
 * shared across the editions it amalgamates, so the corpus' `words` stream is a
 * union: a TR/Byz-only plus still occupies a slot and a Nestle quotation
 * legitimately skips it. The audit therefore also matches against the Nestle
 * stream rebuilt from TAGNT's editions and variants columns (see
 * loadGreekCorpus). That closed the old 153-entry allowance rather than moving
 * it. The baseline is kept as an explicit escape hatch but is empty; any Greek
 * form that is non-contiguous in both streams fails the run, and so does a
 * baseline entry that stops being needed (delete it when you fix a quotation).
 * Latin, Aramaic and Hebrew are held to exact contiguity with no baseline.
 */
const GREEK_BASELINE: ReadonlySet<string> = new Set(
  (
    JSON.parse(readFileSync(join(HERE, 'fidelity-baseline.json'), 'utf8')) as {
      lines: { key: string }[]
    }
  ).lines.map((line) => line.key),
)

/**
 * Greek books quoted from Swete's Septuagint rather than TAGNT. TAGNT is a New
 * Testament corpus, so these lines are audited against the Swete text instead
 * of being skipped: the `greek` row counts TAGNT-verified forms and the
 * `greek-lxx` row counts Swete-verified ones. Neither is folded into the other,
 * because "contiguous in the Nestle-Aland New Testament" and "contiguous in
 * Swete's Jonah" are different claims about different editions.
 */
const GREEK_LXX_BOOKS = new Set(['Jonah'])

/**
 * Forms the LXX lessons quote from another edition on purpose, keyed by
 * `slug|form`. They are absent from Swete by design, not by defect: the lesson
 * prints Brenton beside Swete to show the difference. Every outside LXX form
 * that is not a recorded cross-reference must appear here, and every entry here
 * must still be found, so a typo cannot disappear into the outside bucket and a
 * stale allowance cannot linger after the lesson changes.
 */
const GREEK_LXX_EDITION_VARIANTS: ReadonlyMap<string, string> = new Map([
  [
    'corpus-copies-at-the-fish|Καὶ προσετάγη ἀπὸ Κυρίου τῷ κήτει',
    'Brenton’s reading: the lesson sets it beside Swete to show the added ἀπὸ Κυρίου; Swete prints Καὶ προσετάγη τῷ κήτει (Jonah 2:11).',
  ],
])

const MIN_TOTAL: Record<string, number> = {
  greek: 3700,
  'greek-lxx': 50,
  hebrew: 4200,
  aramaic: 2000,
  latin: 4800,
}

interface LanguageReport {
  language: string
  total: number
  contiguous: number
  noncontiguous: number
  outside: number
  unresolved: number
  failures: string[]
}

/**
 * The payload scripts/audit-latin-forms.py writes to /tmp/latin-fidelity.json.
 *
 * `failures` is the auditor's human failure list. It is written *before* the
 * script decides its exit status, so a non-zero exit with a failure list means
 * "the audit ran and found problems", while a non-zero exit with no payload
 * means "the audit could not run". The old harness caught both as one crash and
 * kept only `Command failed: python3 ...`, discarding the slug and the form.
 */
interface LatinAudit {
  counts: Record<string, number>
  injection: { checked: number; missed: string[] }
  failures?: string[]
}

const LATIN_LESSONS = '/tmp/latin-lessons.json'
const LATIN_FIDELITY = '/tmp/latin-fidelity.json'

const failures: string[] = []
const reports: LanguageReport[] = []

function findWlc(): string | null {
  const candidates = [process.env.WLC_DIR, join(ROOT, 'data/hebrew-raw/wlc'), '/tmp/wlc'].filter(
    (path): path is string => !!path,
  )
  for (const path of candidates) {
    if (existsSync(path) && readdirSync(path).some((name) => name.endsWith('.xml'))) return path
  }
  return null
}

/** The Swete Jonah file, fetched by CI into data/lxx-swete (gitignored). */
function findLxx(): string | null {
  const candidates = [process.env.LXX_DIR, join(ROOT, 'data/lxx-swete'), '/tmp/lxx-swete'].filter(
    (path): path is string => !!path,
  )
  for (const path of candidates) {
    if (!existsSync(path)) continue
    const files = readdirSync(path)
      .filter((name) => name.endsWith('.txt'))
      .sort()
    if (files.length) return join(path, files[0])
  }
  return null
}

/** The canonical book a lesson cites, or null when the reference does not parse. */
function citedBook(reference: string | null): string | null {
  if (!reference) return null
  return parseReference(reference)[0]?.book ?? null
}

/** True when this line belongs to the Swete half of the Greek audit. */
function isLxxLine(line: CourseLineRecord): boolean {
  const book = citedBook(line.reference)
  return book !== null && GREEK_LXX_BOOKS.has(book)
}

function greekFiles(): string[] {
  const dir = join(ROOT, 'data/stepbible')
  if (!existsSync(dir)) return []
  return readdirSync(dir)
    .filter((name) => /^TAGNT.*\.txt$/.test(name))
    .sort()
    .map((name) => join(dir, name))
}

function requireCorpus(ok: boolean, message: string): void {
  if (!ok) {
    failures.push(message)
    console.error(`FAIL ${message}`)
  }
}

/** Read the Latin auditor's payload, or explain why it cannot be read. */
function readLatinAudit(): { audit?: LatinAudit; problem?: string } {
  try {
    return { audit: JSON.parse(readFileSync(LATIN_FIDELITY, 'utf8')) as LatinAudit }
  } catch (error) {
    return { problem: (error as Error).message.split('\n')[0] }
  }
}

/**
 * The most useful line from a failed subprocess or spawn.
 *
 * execFileSync's message is always the uninformative `Command failed: ...`, and
 * the auditor's own stderr is what says why it died: a missing lesson dump, a
 * raised exception, a missing python3. A traceback is summarised by its last
 * line (the exception itself) rather than its first (`Traceback ...`).
 */
function commandFailureDetail(error: unknown): string {
  const failure = error as Error & { stderr?: Buffer | string }
  const lines = (failure.stderr?.toString() ?? '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
  if (lines.length) {
    if (lines[0].startsWith('Traceback (most recent call last):')) return lines[lines.length - 1]
    const useful = lines.find((line) => !line.startsWith('Command failed'))
    if (useful) return useful
  }
  return (failure.message ?? String(error)).split('\n')[0]
}

function reportLanguage(result: AuditResult, baseline?: ReadonlySet<string>): void {
  const failuresHere: string[] = []
  if (result.counts.total < MIN_TOTAL[result.language]) {
    failuresHere.push(
      `only ${result.counts.total} forms audited; expected at least ${MIN_TOTAL[result.language]} (a corpus loader probably failed)`,
    )
  }
  const noncontiguous = result.lines.filter((line) => line.status === 'noncontiguous')
  if (baseline) {
    const newOnes = noncontiguous.filter((line) => !baseline.has(`${line.line.slug}|${line.line.form}`))
    for (const line of newOnes.slice(0, 10)) {
      failuresHere.push(
        `new non-contiguous form ${line.line.slug} [${line.line.reference}] ${line.line.form} (dropped: ${(line.dropped ?? []).join(' ')})`,
      )
    }
    if (newOnes.length > 10) failuresHere.push(`… and ${newOnes.length - 10} more new non-contiguous forms`)
    const missing = [...baseline].filter(
      (key) => !noncontiguous.some((line) => `${line.line.slug}|${line.line.form}` === key),
    )
    if (missing.length) {
      failuresHere.push(
        `${missing.length} Greek baseline entr${missing.length === 1 ? 'y is' : 'ies are'} no longer non-contiguous; remove them from scripts/fidelity-baseline.json (e.g. ${missing[0]})`,
      )
    }
  } else if (noncontiguous.length) {
    failuresHere.push(`${noncontiguous.length} non-contiguous forms`)
  }
  // An abridged cross-reference is a quotation whose note names the source
  // verse, matched only in order. If the abridgement drops an interior word,
  // that word used to vanish from the report: the same form was noncontiguous
  // when cited directly and a silent pass when cited against another verse.
  // There is no baseline for this class; the four Aramaic cases that motivated
  // it are now marked with the repo's explicit ellipsis and stay allowed.
  const abridged = result.lines.filter((line) => line.outsideClass === 'abridged-cross-reference')
  for (const line of abridged.slice(0, 10)) {
    failuresHere.push(
      `abridged cross-reference drops interior word(s) ${line.line.slug} [${line.line.reference}] ${line.line.form} (dropped: ${(line.dropped ?? []).join(' ')}; ${line.elsewhere})`,
    )
  }
  if (abridged.length > 10) failuresHere.push(`… and ${abridged.length - 10} more abridged cross-references`)
  const unresolved = result.lines.filter((line) => line.status === 'unresolved-reference')
  if (unresolved.length) {
    failuresHere.push(`${unresolved.length} forms cite a passage the corpus cannot resolve`)
  }
  // Greek outside forms are tolerated only when the audit can say what they
  // are: a cross-reference the note or the corpus locates, a vocabulary item, a
  // spelling example, or a morphology drill. An `unclassified` form matches
  // neither the cited passage nor any verse in the corpus, which is what a
  // mistyped letter leaves behind. The row had none when this check was added;
  // without it a one-letter corruption fell into the outside bucket and the run
  // still passed.
  if (result.language === 'greek') {
    const unclassified = result.lines.filter(
      (line) => line.status === 'outside-passage' && line.outsideClass === 'unclassified',
    )
    for (const line of unclassified.slice(0, 10)) {
      failuresHere.push(
        `unclassified outside-passage form ${line.line.slug} [${line.line.reference}] ${line.line.form}`,
      )
    }
  }
  // The LXX half has no external baseline. A form that is neither contiguous in
  // Swete nor a cross-reference the note (or the corpus scan) locates is an
  // unverified quotation, so it must be either fixed or named in the tiny
  // edition-variant map above. Without this, an LXX typo would simply join the
  // `outside` bucket and the gate would still pass.
  if (result.language === 'greek-lxx') {
    const outside = result.lines.filter((line) => line.status === 'outside-passage')
    for (const line of outside) {
      if (line.outsideClass === 'cross-reference') continue
      const key = `${line.line.slug}|${line.line.form}`
      if (!GREEK_LXX_EDITION_VARIANTS.has(key)) {
        failuresHere.push(
          `unverified Swete form ${line.line.slug} [${line.line.reference}] ${line.line.form} (${line.outsideClass ?? 'no class'})`,
        )
      }
    }
    for (const key of GREEK_LXX_EDITION_VARIANTS.keys()) {
      if (!outside.some((line) => `${line.line.slug}|${line.line.form}` === key)) {
        failuresHere.push(`Swete edition-variant allowance is no longer used: ${key}; remove it`)
      }
    }
  }
  failures.push(...failuresHere.map((message) => `${result.language}: ${message}`))
  reports.push({
    language: result.language,
    total: result.counts.total,
    contiguous: result.counts.contiguous,
    noncontiguous: result.counts.noncontiguous,
    outside: result.counts.outside,
    unresolved: result.counts.unresolvedReferences,
    failures: failuresHere,
  })
}

function printNoncontiguous(result: AuditResult, limit: number): void {
  const lines = result.lines.filter((line) => line.status === 'noncontiguous')
  for (const line of lines.slice(0, limit)) {
    console.log(
      `  ${line.line.slug} [${line.line.reference}] ${line.line.form}  dropped: ${(line.dropped ?? []).join(' ')}`,
    )
  }
  if (lines.length > limit) console.log(`  … ${lines.length - limit} more`)
}

/**
 * Delete one interior word from N forms that currently pass, and assert the
 * audit stops calling them contiguous. Without this a matcher bug that said
 * "contiguous" for everything would make the whole gate green and useless.
 */
function injectionTest(
  label: string,
  script: 'greek' | 'hebrew',
  result: AuditResult,
  corpus: Corpus,
  samples = 25,
  filter?: (line: AuditResult['lines'][number]) => boolean,
): { checked: number; missed: string[] } {
  const eligible = result.lines
    .filter(
      (line) =>
        line.status === 'contiguous' &&
        !line.line.form.includes('…') &&
        !line.line.form.includes('...') &&
        line.line.form.trim().split(/\s+/).length >= 4 &&
        (!filter || filter(line)),
    )
    .sort((a, b) => `${a.line.slug}|${a.line.form}`.localeCompare(`${b.line.slug}|${b.line.form}`))
  if (!eligible.length) {
    failures.push(`${label}: injection test found no eligible forms`)
    return { checked: 0, missed: [] }
  }
  const step = Math.max(1, Math.floor(eligible.length / samples))
  const picked: CourseLineRecord[] = []
  for (let index = 0; index < eligible.length && picked.length < samples; index += step) {
    picked.push(eligible[index].line)
  }
  const missed: string[] = []
  picked.forEach((line, pickIndex) => {
    const words = line.form.trim().split(/\s+/)
    const first = 1 + ((pickIndex * 7 + 3) % (words.length - 2))
    // Test every interior position, not one arbitrary one. Deleting a word can
    // leave a phrase that is itself a genuine quotation of the same passage, so
    // no matcher can call it a gap: ᾗ δὲ ἡμέρᾳ (Luke 17:29) minus δέ is ᾗ ἡμέρᾳ,
    // and Luke 17:30 has exactly that. Four words give at least two interior
    // positions, so one degenerate deletion cannot carry the whole line; a miss
    // now means the matcher accepted every deletion, which is still exactly what
    // a "contiguous for everything" bug would do. Three-word forms are no longer
    // sampled, because their single interior position can be degenerate and the
    // test would have no honest verdict on them either way.
    const rest = words.map((_, index) => index).filter((index) => index > 0 && index < words.length - 1 && index !== first)
    const caught = [first, ...rest].some((remove) => {
      const mutant: CourseLineRecord = { ...line, form: words.filter((_, i) => i !== remove).join(' ') }
      return auditLines(label, script, [mutant], corpus).lines[0]?.status !== 'contiguous'
    })
    if (!caught) missed.push(`${line.slug}: ${line.form}`)
  })
  if (missed.length) {
    failures.push(`${label}: injection test missed ${missed.length}/${picked.length} deleted words`)
  }
  return { checked: picked.length, missed }
}

/**
 * Regression for the cross-reference hole (see fidelity-audit.ts header).
 *
 * One form is audited twice: once against the verse it is really from, once
 * against an unrelated verse with the real verse named in the note. Before the
 * `abridged-cross-reference` class existed the second audit reported
 * `outside-passage / cross-reference` with no `dropped` at all, so the same
 * dropped word was fatal in one lesson and a silent pass in another. The audit
 * has no test framework to lean on, so the gate asserts the pair itself.
 */
function crossReferenceRegressionTest(corpus: Corpus): void {
  const form = 'בֵּאדַיִן מַלְכָּא שָׂם טְעֵם'
  const line = (slug: string, reference: string, note: string | null): CourseLineRecord => ({
    slug,
    title: slug,
    reference,
    stepIndex: 0,
    stepTitle: '',
    lineIndex: 0,
    form,
    sound: '',
    gloss: '',
    note,
    href: null,
  })
  const expected = ['דריוש']
  const cited = auditLines('aramaic', 'hebrew', [line('regression-cited', 'Ezra 6:1', null)], corpus).lines[0]
  const noted = auditLines(
    'aramaic',
    'hebrew',
    [line('regression-noted', 'Daniel 4:1', 'Ezra 6:1.')],
    corpus,
  ).lines[0]
  if (cited?.status !== 'noncontiguous' || (cited.dropped ?? []).join(' ') !== expected.join(' ')) {
    failures.push(
      `regression: the dropped-word reproducer no longer fails when Ezra 6:1 is the cited passage ` +
        `(got ${cited?.status ?? 'no result'}, dropped: ${(cited?.dropped ?? []).join(' ') || 'none'})`,
    )
  }
  if (
    noted?.status !== 'outside-passage' ||
    noted.outsideClass !== 'abridged-cross-reference' ||
    (noted.dropped ?? []).join(' ') !== expected.join(' ')
  ) {
    failures.push(
      'regression: an abridged cross-reference no longer reports its dropped word ' +
        `(got ${noted?.status ?? 'no result'}/${noted?.outsideClass ?? 'no class'}, ` +
        `dropped: ${(noted?.dropped ?? []).join(' ') || 'none'})`,
    )
  }
}

/**
 * Two-way regression for the Swete half of the Greek audit (see GREEK_LXX_BOOKS).
 *
 * The 52 Jonah quotations had no witness before this corpus existed. The audit
 * has no test framework, so the gate asserts the new path itself, in both
 * directions: the same form must be contiguous when cited at Jonah 1:2, must not
 * be contiguous when cited at a verse that lacks it (Jonah 1:10), and must stop
 * matching when the witness itself loses the distinguishing word. A matcher
 * that simply returned "contiguous" for every LXX line would fail the last two.
 */
function lxxRegressionTest(corpus: Corpus): void {
  const form = 'ἀνέβη ἡ κραυγὴ τῆς κακίας αὐτῆς πρός με'
  const line = (slug: string, reference: string): CourseLineRecord => ({
    slug,
    title: slug,
    reference,
    stepIndex: 0,
    stepTitle: '',
    lineIndex: 0,
    form,
    sound: '',
    gloss: '',
    note: null,
    href: null,
  })
  const cited = auditLines('greek-lxx', 'greek', [line('lxx-regression-cited', 'Jonah 1:2')], corpus).lines[0]
  const wrongVerse = auditLines('greek-lxx', 'greek', [line('lxx-regression-wrong', 'Jonah 1:10')], corpus)
    .lines[0]
  const corrupted: Corpus = { ...corpus, verses: new Map(corpus.verses) }
  const verse = corrupted.verses.get(verseKey('Jonah', 1, 2))
  if (!verse) {
    failures.push('regression: Jonah 1:2 is missing from the Swete corpus')
    return
  }
  corrupted.verses.set(verseKey('Jonah', 1, 2), {
    ...verse,
    words: verse.words.filter((word) => word !== 'κραυγη'),
  })
  const mutated = auditLines('greek-lxx', 'greek', [line('lxx-regression-mutated', 'Jonah 1:2')], corrupted)
    .lines[0]
  if (cited?.status !== 'contiguous') {
    failures.push(
      `regression: the Swete Jonah reproducer no longer matches Jonah 1:2 (got ${cited?.status ?? 'no result'})`,
    )
  }
  if (wrongVerse?.status === 'contiguous') {
    failures.push('regression: a Swete form cited against Jonah 1:10 (which lacks it) was called contiguous')
  }
  if (mutated?.status === 'contiguous') {
    failures.push('regression: removing κραυγή from Swete Jonah 1:2 still matched the quotation')
  }
}

function checkLessonReferences(
  language: string,
  course: Parameters<typeof collectCourseLines>[0],
  corpus: Corpus,
  lxx?: Corpus,
): { errors: string[]; lxxLessons: number } {
  const errors: string[] = []
  let lxxLessons = 0
  for (const lesson of collectLessonReferences(course)) {
    const book = citedBook(lesson.reference)
    const useLxx = language === 'greek' && !!lxx && book !== null && GREEK_LXX_BOOKS.has(book)
    if (useLxx) lxxLessons += 1
    const target = useLxx && lxx ? lxx : corpus
    for (const problem of referenceErrorsFor(lesson.reference, target)) {
      errors.push(`${lesson.reference} ${problem.problem} (${problem.detail})`)
    }
  }
  return { errors, lxxLessons }
}

function positionProblems(corpus: Corpus): string[] {
  const problems: string[] = []
  for (const verse of corpus.verses.values()) {
    if (!verse.positions?.length) continue
    if (verse.positions.some((position, index) => position !== index + 1)) {
      problems.push(`${verse.book} ${verse.chapter}:${verse.verse}`)
    }
  }
  return problems
}

/**
 * The position column each occurrence table actually has.
 *
 * greek_occurrences has no word_index: it stores token order in `position`
 * (20250101000000 creates the table, 20250105000000 adds position, and
 * 20261018090000 indexes (book, chapter, verse, position)). Hebrew uses
 * word_index. A single query naming word_index for both tables made the whole
 * database branch error out the moment a connection string was set, which is
 * worse than skipping: the gate reported a failure it never checked.
 */
const OCCURRENCE_POSITION_CHECKS = [
  { table: 'greek_occurrences', column: 'position' },
  { table: 'hebrew_occurrences', column: 'word_index' },
] as const

/**
 * The optional database half of the gate, read-only.
 *
 * What it asserts: every verse that has positioned rows is a 1..N run with no
 * repeats and no gaps. It does NOT re-derive a position from a corpus, so it can
 * only catch an inconsistent index, never a stale one: a verse whose stored run
 * is short but still contiguous (say, a corpus revision added a word and the
 * index was never regenerated, renumbered 1..N-1) passes. The offline half
 * cannot see the database; this half cannot see the corpus. Together they cover
 * both, but neither alone does.
 *
 * The repository's .env carries POSTGRES_URL_NON_POOLING and the POSTGRES_*
 * fields, but this script deliberately does not load dotenv. `npm run
 * check:fidelity` is an offline gate, and picking .env up automatically would
 * silently make every local run dial whatever database that file points at
 * (here, the hosted one). Export the URL into the process environment instead:
 *
 *   set -a; source .env; set +a; npm run check:fidelity
 *
 * A non-pooling URL is preferred because the transaction pooler makes no
 * session-affinity promise; POSTGRES_URL is accepted last because that is the
 * name most tooling uses today.
 *
 * Supabase's pooler serves a chain rooted in its own "Supabase Root 2021 CA",
 * which Node does not trust, and pg 8 treats sslmode=require as "verify". Such
 * a URL therefore fails with SELF_SIGNED_CERT_IN_CHAIN before authentication
 * runs. Append uselibpqcompat=true (pg's documented way to get libpq's
 * non-verifying "require") or sslmode=no-verify, or point PGSSLROOTCERT at
 * Supabase's CA. The choice stays with the operator; this file does not disable
 * certificate verification on anyone's behalf.
 */
function databaseUrl(): string | undefined {
  return (
    process.env.DATABASE_URL ??
    process.env.SUPABASE_DB_URL ??
    process.env.POSTGRES_URL_NON_POOLING ??
    process.env.POSTGRES_URL
  )
}

interface DatabaseReport {
  skipped: boolean
  /** True when the pass was attempted but the connection or a query threw. */
  failed?: boolean
  checked: string[]
  problems: string[]
}

async function databaseProblems(): Promise<DatabaseReport> {
  const url = databaseUrl()
  if (!url) return { skipped: true, checked: [], problems: [] }
  const { Client } = await import('pg')
  const client = new Client({ connectionString: url })
  await client.connect()
  const problems: string[] = []
  const checked: string[] = []
  try {
    for (const { table, column } of OCCURRENCE_POSITION_CHECKS) {
      // A missing table or column must be a reported failure, not an exception
      // and not a silent pass: "0 bad verses" for a query that never ran is
      // exactly the false green this gate exists to prevent.
      const { rows: shape } = await client.query(
        `select
           exists (
             select 1 from information_schema.tables
              where table_schema = 'public' and table_name = $1
           ) as table_present,
           exists (
             select 1 from information_schema.columns
              where table_schema = 'public' and table_name = $1 and column_name = $2
           ) as column_present`,
        [table, column],
      )
      if (!shape[0]?.table_present) {
        problems.push(`database table ${table} is missing; stored word runs were NOT checked`)
        continue
      }
      if (!shape[0]?.column_present) {
        problems.push(
          `database column ${table}.${column} is missing; stored ${table} word runs were NOT checked`,
        )
        continue
      }

      // "0 bad verses" from a query that read nothing is the false green this
      // whole file exists to prevent, so the input is counted first. An empty
      // or all-NULL table is a failure, not a clean bill of health: the same
      // aggregate that reports "no gaps" over zero rows would also report it
      // over a table that was never populated.
      const { rows: coverage } = await client.query(
        `select count(*)::int as positioned_rows,
                count(distinct (book, chapter, verse))::int as positioned_verses
           from ${table}
          where ${column} is not null`,
      )
      const positionedRows = coverage[0]?.positioned_rows ?? 0
      const positionedVerses = coverage[0]?.positioned_verses ?? 0
      if (!positionedRows) {
        problems.push(
          `database table ${table} has no rows with a non-null ${column}; ` +
            'stored word runs were NOT checked',
        )
        continue
      }

      // One row per verse where stored positions are not a contiguous 1..N run
      // with no repeats. `is not null` is load-bearing: min/max ignore NULLs
      // while count(*) does not, so the ten legacy unpositioned Hebrew rows
      // that survive 20261021150000 would otherwise look like a missing word in
      // every verse that holds one.
      const { rows } = await client.query(
        `select book, chapter, verse,
                count(*)::int as n,
                min(${column})::int as lo,
                max(${column})::int as hi,
                count(distinct ${column})::int as distinct_n
           from ${table}
          where ${column} is not null
          group by book, chapter, verse
         having min(${column}) <> 1
             or max(${column}) <> count(*)
             or count(distinct ${column}) <> count(*)`,
      )
      checked.push(
        `${table}.${column}: ${positionedVerses} verses / ${positionedRows} rows, ${rows.length} bad verses`,
      )
      for (const row of rows) {
        problems.push(
          `${table} ${row.book} ${row.chapter}:${row.verse} indexes ${row.lo}..${row.hi}, ${row.n} rows, ${row.distinct_n} distinct`,
        )
      }
    }
  } finally {
    await client.end()
  }
  return { skipped: false, checked, problems }
}

function summarize(): void {
  if (failures.length) {
    console.error(`\nFAIL: ${failures.length} fidelity problem(s)`)
    for (const failure of failures) console.error(`  - ${failure}`)
    process.exitCode = 1
  } else {
    console.log('\nPASS: no new scripture-fidelity deviations, and every reference is in range')
  }
}

async function main(): Promise<void> {
  const wlcDir = findWlc()
  const greek = greekFiles()
  const lxxPath = findLxx()
  requireCorpus(!!wlcDir, 'WLC corpus missing (looked for data/hebrew-raw/wlc and /tmp/wlc)')
  requireCorpus(greek.length > 0, 'STEPBible TAGNT corpus missing (data/stepbible/TAGNT*.txt)')
  requireCorpus(!!lxxPath, 'Swete LXX corpus missing (looked for data/lxx-swete and /tmp/lxx-swete)')
  const latinCorpus =
    (existsSync('/tmp/latvuc') &&
      readdirSync('/tmp/latvuc').filter((name) => name.endsWith('.usfm')).length === 73) ||
    existsSync('/tmp/latVUC_usfm.zip')
  requireCorpus(latinCorpus, 'Clementine Vulgate missing (looked for /tmp/latvuc and /tmp/latVUC_usfm.zip)')

  if (!wlcDir || !greek.length || !latinCorpus || !lxxPath) {
    summarize()
    return
  }

  const wlc = loadWlcCorpus(wlcDir)
  const tagnt = loadGreekCorpus(greek)
  const lxx = loadLxxCorpus(lxxPath)
  console.log(`Greek corpus:  ${tagnt.label}, ${tagnt.verses.size} verses`)
  console.log(`Greek LXX:     ${lxx.label}, ${lxx.verses.size} verses`)
  console.log(`Hebrew corpus: ${wlc.label}, ${wlc.verses.size} verses`)
  // A loader that silently parsed one verse would let MIN_TOTAL.greek-lxx pass
  // on stale forms. Swete's Jonah is 4 chapters and 48 verses.
  if (lxx.verses.size < 48) failures.push(`greek-lxx: only ${lxx.verses.size} Swete Jonah verses loaded`)

  // The two-way reproducer for the cross-reference hole. It fails loudly if the
  // abridged path stops recording dropped words (or starts recording them when
  // the form is cited directly).
  crossReferenceRegressionTest(wlc)
  // And the two-way reproducer for the Swete half, which only exists because
  // these 52 forms used to have no witness at all.
  lxxRegressionTest(lxx)

  // The Nestle stream the audit matches quotations against is rebuilt from
  // TAGNT's editions/variants columns. If that reconstruction regressed (a
  // renamed edition, a changed variant separator), the stream would lose words
  // and dropped-word defects would start passing silently. Assert the shape.
  let nestleWords = 0
  let nestleVerses = 0
  for (const verse of tagnt.verses.values()) {
    const count = verse.nestleWords?.length ?? 0
    if (count) {
      nestleVerses += 1
      nestleWords += count
    }
  }
  console.log(
    `Greek Nestle-Aland stream: ${nestleWords} words in ${nestleVerses} verses ` +
      `(${tagnt.verses.size - nestleVerses} TR/Byz-only verses have no Nestle text)`,
  )
  if (nestleVerses < 7900 || nestleWords < 135_000) {
    failures.push(
      `greek: Nestle-Aland stream has only ${nestleWords} words in ${nestleVerses} verses; ` +
        'the editions/variants reconstruction in loadGreekCorpus is broken',
    )
  }

  const greekLines = collectCourseLines(greekCourse)
  const greekTagntLines = greekLines.filter((line) => !isLxxLine(line))
  const greekLxxLines = greekLines.filter(isLxxLine)
  const greekResult = auditLines('greek', 'greek', greekTagntLines, tagnt)
  const greekLxxResult = auditLines('greek-lxx', 'greek', greekLxxLines, lxx)
  const hebrewResult = auditLines('hebrew', 'hebrew', collectCourseLines(hebrewCourse), wlc)
  const aramaicResult = auditLines('aramaic', 'hebrew', collectCourseLines(aramaicCourse), wlc)
  reportLanguage(greekResult, GREEK_BASELINE)
  reportLanguage(greekLxxResult)
  reportLanguage(hebrewResult)
  reportLanguage(aramaicResult)

  for (const [language, course, corpus] of [
    ['greek', greekCourse, tagnt],
    ['hebrew', hebrewCourse, wlc],
    ['aramaic', aramaicCourse, wlc],
  ] as const) {
    const { errors, lxxLessons } = checkLessonReferences(
      language,
      course,
      corpus,
      language === 'greek' ? lxx : undefined,
    )
    if (language === 'greek') {
      if (lxxLessons < 20) {
        failures.push(`greek-lxx: only ${lxxLessons} Swete-Jonah lessons found; expected the LXX lessons`)
      }
      console.log(`Greek LXX Jonah lessons checked against Swete: ${lxxLessons}`)
    }
    for (const error of errors) failures.push(`${language}: ${error}`)
  }

  const greekRuns = positionProblems(tagnt)
  if (greekRuns.length) {
    failures.push(`greek: ${greekRuns.length} verses have non-contiguous TAGNT positions`)
    console.log(`  e.g. ${greekRuns.slice(0, 5).join(', ')}`)
  }
  if (wlc.verses.size < 23000) failures.push(`hebrew: only ${wlc.verses.size} WLC verses loaded`)

  const greekInjection = injectionTest('greek', 'greek', greekResult, tagnt)
  const greekLxxInjection = injectionTest('greek-lxx', 'greek', greekLxxResult, lxx, 15)
  if (greekLxxInjection.checked < 10) {
    failures.push(
      `greek-lxx: injection test checked only ${greekLxxInjection.checked} Swete forms; ` +
        'the LXX path is not being exercised',
    )
  }
  // The Nestle stream is a second way for a Greek line to pass. Test that path
  // directly: every sampled mutant here was contiguous only because the Nestle
  // stream supplied it, so a bug there could silently accept a dropped word.
  const greekNestleInjection = injectionTest(
    'greek (Nestle stream)',
    'greek',
    greekResult,
    tagnt,
    25,
    (line) => line.unit?.includes('(Nestle-Aland)') ?? false,
  )
  if (greekNestleInjection.checked < 20) {
    failures.push(
      `greek: Nestle-stream injection test checked only ${greekNestleInjection.checked} forms; ` +
        'the edition-aware path is not being exercised',
    )
  }
  if (greekNestleInjection.missed.length) {
    failures.push(
      `greek: Nestle-stream injection test missed ${greekNestleInjection.missed.length}/${greekNestleInjection.checked} deleted words`,
    )
  }
  const hebrewInjection = injectionTest('hebrew', 'hebrew', hebrewResult, wlc)
  const aramaicInjection = injectionTest('aramaic', 'hebrew', aramaicResult, wlc)

  let latinInjection: { checked: number; missed: string[] } = { checked: 0, missed: [] }
  // Latin keeps its own parser. Reuse it rather than growing a second Vulgate
  // reader that can drift away from scripts/audit-latin-forms.py.
  //
  // The auditor exits 1 for fidelity findings, not only for crashes, and it
  // writes its failure list into the JSON before choosing that status. Deleting
  // any previous payload first makes "wrote nothing" mean a genuine crash
  // rather than reading yesterday's file as today's result.
  const latinFailures: string[] = []
  let latin: LatinAudit | null = null
  let latinCrash: string | null = null
  try {
    rmSync(LATIN_FIDELITY, { force: true })
    execFileSync('npx', ['tsx', 'scripts/dump-latin-lessons.ts', LATIN_LESSONS], {
      cwd: ROOT,
      stdio: 'pipe',
    })
    execFileSync('python3', ['scripts/audit-latin-forms.py'], { cwd: ROOT, stdio: 'pipe' })
  } catch (error) {
    const { audit } = readLatinAudit()
    if (audit && Array.isArray(audit.failures) && audit.failures.length > 0) {
      // A payload with a failure list is the auditor reporting findings; its
      // exit 1 is the gate working, not a crash.
      latin = audit
    } else {
      latinCrash = commandFailureDetail(error)
    }
  }
  if (!latin && latinCrash === null) {
    // Exit 0: a clean run, or a payload that cannot be parsed. Either way there
    // is no subprocess error to quote, so name the payload problem itself.
    const { audit, problem } = readLatinAudit()
    if (audit) latin = audit
    else latinCrash = `the audit wrote no parseable ${LATIN_FIDELITY} (${problem ?? 'unknown error'})`
  }
  if (latin) {
    const total = latin.counts.total ?? 0
    const noncontiguous = latin.counts.noncontiguous ?? 0
    if (total < MIN_TOTAL.latin) {
      latinFailures.push(`only ${total} forms audited; expected at least ${MIN_TOTAL.latin}`)
    }
    // The auditor's own findings carry the slug, reference, form and dropped
    // words. A count-only line is kept only as a fallback for a payload that
    // somehow omits them, so a non-contiguous form is never merely counted.
    const structured = latin.failures ?? []
    latinFailures.push(...structured)
    if (noncontiguous > 0 && !structured.some((failure) => failure.startsWith('non-contiguous'))) {
      latinFailures.push(`${noncontiguous} non-contiguous forms`)
    }
    latinInjection = latin.injection
    if (latinInjection.checked < 200) {
      latinFailures.push(`injection test checked only ${latinInjection.checked} forms`)
    }
    if (latinInjection.missed.length) {
      latinFailures.push(
        `injection test missed ${latinInjection.missed.length}/${latinInjection.checked} deleted words`,
      )
    }
    reports.push({
      language: 'latin',
      total,
      contiguous: latin.counts.contiguous ?? 0,
      noncontiguous,
      outside: latin.counts.outside ?? 0,
      unresolved: latin.counts.unresolved_reference ?? 0,
      failures: latinFailures,
    })
  } else {
    // A crash still gets a report row: omitting Latin from the table would hide
    // that the language was supposed to be audited at all.
    latinFailures.push(`audit failed to run (${latinCrash ?? 'no result'})`)
    reports.push({
      language: 'latin',
      total: 0,
      contiguous: 0,
      noncontiguous: 0,
      outside: 0,
      unresolved: 0,
      failures: latinFailures,
    })
  }
  failures.push(...latinFailures.map((message) => `latin: ${message}`))

  let db: DatabaseReport = { skipped: true, checked: [], problems: [] }
  try {
    db = await databaseProblems()
  } catch (error) {
    failures.push(`database occurrence check failed (${(error as Error).message.split('\n')[0]})`)
    // The DB pass was attempted and did not complete; do not let the summary
    // line describe that as "skipped", and do not call it "connected" either:
    // no statement ran.
    db = { skipped: false, failed: true, checked: [], problems: [] }
  }
  for (const problem of db.problems) failures.push(problem)

  console.log('')
  console.log('language   forms  contiguous  noncontiguous  outside  unresolved')
  console.log('           (greek = TAGNT, New Testament; greek-lxx = Swete Septuagint Jonah)')
  for (const report of reports) {
    console.log(
      `${report.language.padEnd(10)} ${String(report.total).padStart(5)}  ${String(report.contiguous).padStart(10)}  ${String(report.noncontiguous).padStart(13)}  ${String(report.outside).padStart(7)}  ${String(report.unresolved).padStart(10)}`,
    )
  }
  console.log('')
  console.log(
    `injection: greek ${greekInjection.checked}/${greekInjection.missed.length} missed, ` +
      `greek LXX ${greekLxxInjection.checked}/${greekLxxInjection.missed.length} missed, ` +
      `greek Nestle stream ${greekNestleInjection.checked}/${greekNestleInjection.missed.length} missed, ` +
      `hebrew ${hebrewInjection.checked}/${hebrewInjection.missed.length} missed, ` +
      `aramaic ${aramaicInjection.checked}/${aramaicInjection.missed.length} missed, ` +
      `latin ${latinInjection.checked}/${latinInjection.missed.length} missed`,
  )
  if (greekResult.counts.noncontiguous > 0) {
    console.log(
      `\nGreek: ${greekResult.counts.noncontiguous} non-contiguous form(s) not explained by the ` +
        'Nestle-Aland stream. These fail unless a genuinely justified entry exists in ' +
        'scripts/fidelity-baseline.json:',
    )
    printNoncontiguous(greekResult, 5)
  }
  if (greekLxxResult.counts.noncontiguous > 0) {
    console.log(`\nGreek LXX: ${greekLxxResult.counts.noncontiguous} form(s) drop an interior word in Swete:`)
    printNoncontiguous(greekLxxResult, 5)
  }
  if (db.skipped) {
    console.log(
      'database: skipped (stored position runs were NOT checked; export DATABASE_URL, SUPABASE_DB_URL, POSTGRES_URL_NON_POOLING or POSTGRES_URL to include them)',
    )
  } else if (db.checked.length) {
    console.log(`database: ${db.checked.join(', ')}`)
  } else if (db.failed) {
    // The connection or a query threw before any table could be read. Saying
    // "connected" here would claim a check that never started.
    console.log('database: connection or query failed; no stored word run was checked (see failures)')
  } else {
    // A connection was made but no table/column could be checked. Saying
    // "skipped" here would imply the operator never asked for the DB pass;
    // the failures above are the real report.
    console.log('database: connected, but no stored word run was checkable (see failures)')
  }

  summarize()
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})

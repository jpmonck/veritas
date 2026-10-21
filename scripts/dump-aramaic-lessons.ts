/**
 * Dump every Aramaic course lesson line to JSON so an audit script can check
 * it against the WLC source text (Daniel and Ezra).
 *
 * A sibling of dump-latin-lessons.ts: same CourseLesson shape, other language.
 * The payload keeps `lines` at the top level (matching the Latin dump) because
 * the auditor walks a flat list; the per-lesson metadata is in `lessons`.
 *
 * Usage: npx tsx scripts/dump-aramaic-lessons.ts [out.json]
 * Default output: /tmp/aramaic-lessons.json
 */
import { writeFileSync } from 'node:fs'
import { aramaicCourse } from '../lib/language-courses/aramaic'

interface DumpedLine {
  slug: string
  title: string
  reference: string | null
  stepIndex: number
  stepTitle: string
  lineIndex: number
  form: string
  note: string | null
  href: string | null
}

const out = process.argv[2] ?? '/tmp/aramaic-lessons.json'
const lines: DumpedLine[] = []

for (const lesson of aramaicCourse.lessons) {
  const steps = lesson.steps ?? []
  steps.forEach((step, stepIndex) => {
    ;(step.lines ?? []).forEach((line, lineIndex) => {
      lines.push({
        slug: lesson.slug,
        title: lesson.title,
        reference: lesson.passage?.reference ?? null,
        stepIndex,
        stepTitle: step.title,
        lineIndex,
        form: line.form,
        note: line.note ?? null,
        href: line.href ?? null,
      })
    })
  })
}

const slugs = aramaicCourse.lessons.map((lesson) => lesson.slug)
const payload = {
  lessonCount: aramaicCourse.lessons.length,
  slugCount: new Set(slugs).size,
  duplicateSlugs: slugs.filter((slug, index) => slugs.indexOf(slug) !== index),
  lineCount: lines.length,
  lessons: aramaicCourse.lessons.map((lesson) => ({
    slug: lesson.slug,
    title: lesson.title,
    reference: lesson.passage?.reference ?? null,
    status: lesson.status,
    stepCount: lesson.steps?.length ?? 0,
  })),
  lines,
}

writeFileSync(out, JSON.stringify(payload))
console.log(
  `wrote ${out} lessons=${payload.lessonCount} uniqueSlugs=${payload.slugCount} lines=${payload.lineCount}`,
)
if (payload.duplicateSlugs.length) {
  console.log(`DUPLICATE SLUGS: ${[...new Set(payload.duplicateSlugs)].join(', ')}`)
}

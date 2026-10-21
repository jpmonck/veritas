/**
 * Dump every Latin course lesson line to JSON so an audit script can check it
 * against the Clementine Vulgate source text.
 *
 * Usage: npx tsx scripts/dump-latin-lessons.ts [out.json]
 * Default output: /tmp/latin-lessons.json
 */
import { writeFileSync } from 'node:fs'
import { latinCourse } from '../lib/language-courses/latin'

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

const out = process.argv[2] ?? '/tmp/latin-lessons.json'
const lines: DumpedLine[] = []

for (const lesson of latinCourse.lessons) {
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

const slugs = latinCourse.lessons.map((lesson) => lesson.slug)
const payload = {
  lessonCount: latinCourse.lessons.length,
  slugCount: new Set(slugs).size,
  duplicateSlugs: slugs.filter((slug, index) => slugs.indexOf(slug) !== index),
  lineCount: lines.length,
  lessons: latinCourse.lessons.map((lesson) => ({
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

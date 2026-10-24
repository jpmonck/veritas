/**
 * Flatten a language course into the line records the fidelity audits consume.
 *
 * All four courses share `CourseLesson.steps[].lines[]`, so one walker is
 * enough; keeping it here means the dumpers and the runner cannot disagree
 * about which `form` was audited.
 */
import type { LanguageCourse } from '../../lib/language-courses/types'
import type { CourseLineRecord } from './fidelity-audit'

export function collectCourseLines(course: LanguageCourse): CourseLineRecord[] {
  const lines: CourseLineRecord[] = []
  for (const lesson of course.lessons) {
    const reference = lesson.passage?.reference ?? null
    ;(lesson.steps ?? []).forEach((step, stepIndex) => {
      ;(step.lines ?? []).forEach((line, lineIndex) => {
        lines.push({
          slug: lesson.slug,
          title: lesson.title,
          reference,
          stepIndex,
          stepTitle: step.title,
          lineIndex,
          form: line.form,
          sound: line.sound,
          gloss: line.gloss,
          note: line.note ?? null,
          href: line.href ?? null,
        })
      })
    })
  }
  return lines
}

export interface LessonReference {
  slug: string
  title: string
  reference: string
}

/** Lesson-level citations, including lessons that quote no forms. */
export function collectLessonReferences(course: LanguageCourse): LessonReference[] {
  const refs: LessonReference[] = []
  for (const lesson of course.lessons) {
    if (!lesson.passage?.reference) continue
    refs.push({ slug: lesson.slug, title: lesson.title, reference: lesson.passage.reference })
  }
  return refs
}

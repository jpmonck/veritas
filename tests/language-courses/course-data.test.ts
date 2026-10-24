import { describe, expect, it } from 'vitest'
import { LANGUAGE_COURSES } from '@/lib/language-courses'
import {
  chapterForLesson,
  firstOpenStage,
  lessonChapters,
  lessonStageId,
  lessonsForStage,
  stageHasReadyLessons,
} from '@/lib/language-courses/chapters'

/**
 * Invariants over the real (static) course data. These are behaviours the
 * structural gate in `scripts/check-lessons.ts` cannot express: it checks each
 * lesson's shape, not that chaptering preserves every lesson or that the
 * derived "open stage" answer agrees with the ready-lesson counts.
 *
 * The four courses are imported directly, so this is fast and deterministic.
 */
describe('lesson data invariants (the real courses)', () => {
  it.each(LANGUAGE_COURSES)('$id: lessonChapters preserves every lesson', (course) => {
    const chapters = lessonChapters(course.lessons)
    const flattened = chapters.flatMap((chapter) => chapter.lessons.map((entry) => entry.slug))

    // A chaptering bug that drops a lesson is invisible to a spot check but
    // removes it from the course navigation. Order is not asserted: lessons
    // from a later stage may legitimately merge into an earlier chapter of the
    // same book and chapter, which moves them next to it.
    expect(flattened).toHaveLength(course.lessons.length)
    expect(new Set(flattened).size).toBe(course.lessons.length)
    expect([...flattened].sort()).toEqual([...course.lessons.map((entry) => entry.slug)].sort())
    expect(new Set(chapters.map((chapter) => chapter.id)).size).toBe(chapters.length)
    expect(chapters.every((chapter) => chapter.lessons.length > 0)).toBe(true)
  })

  it.each(LANGUAGE_COURSES)('$id: every lesson is reachable by chapterForLesson', (course) => {
    const chapters = lessonChapters(course.lessons)

    for (const entry of course.lessons) {
      expect(chapterForLesson(chapters, entry.slug), entry.slug).toBeDefined()
    }
  })

  it.each(LANGUAGE_COURSES)('$id: slugs are unique and every stage is real', (course) => {
    const slugs = course.lessons.map((entry) => entry.slug)
    expect(new Set(slugs).size).toBe(slugs.length)

    const stageIds = new Set(course.stages.map((stage) => stage.id))
    const orphaned = course.lessons
      .filter((entry) => !stageIds.has(lessonStageId(entry)))
      .map((entry) => entry.slug)
    expect(orphaned).toEqual([])
  })

  it.each(LANGUAGE_COURSES)(
    '$id: stageHasReadyLessons agrees with the actual ready-lesson counts',
    (course) => {
      for (const stage of course.stages) {
        const readyCount = lessonsForStage(course.lessons, stage.id).filter(
          (entry) => entry.status === 'ready',
        ).length
        const open = stageHasReadyLessons(course.lessons, stage.id)

        expect(open, `${course.id}/${stage.id}`).toBe(readyCount > 0)
        if (open) expect(readyCount).toBeGreaterThan(0)
      }
    },
  )

  it.each(LANGUAGE_COURSES)('$id: firstOpenStage is the first stage with a ready lesson', (course) => {
    const expected = course.stages.find((stage) =>
      course.lessons.some(
        (entry) => lessonStageId(entry) === stage.id && entry.status === 'ready',
      ),
    )
    expect(firstOpenStage(course.stages, course.lessons)).toEqual(expected)
  })

  it.each(LANGUAGE_COURSES)('$id: every check has a non-empty prompt and answer', (course) => {
    for (const entry of course.lessons) {
      for (const [index, check] of (entry.checks ?? []).entries()) {
        expect(check.prompt.trim(), `${course.id}/${entry.slug} prompt ${index}`).not.toBe('')
        expect(check.answer.trim(), `${course.id}/${entry.slug} answer ${index}`).not.toBe('')
      }
    }
  })
})

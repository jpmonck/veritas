import { aramaicCourse } from './aramaic'
import { greekCourse } from './greek'
import { hebrewCourse } from './hebrew'
import { latinCourse } from './latin'
import type { CourseId, CourseLesson, LanguageCourse } from './types'

export {
  chapterForLesson,
  firstOpenStage,
  lessonChapters,
  lessonsForStage,
  lessonStageId,
  stageHasReadyLessons,
  type LessonChapter,
} from './chapters'

export const LANGUAGE_COURSES: LanguageCourse[] = [greekCourse, hebrewCourse, aramaicCourse, latinCourse]

export function languageCourse(id: string): LanguageCourse | undefined {
  return LANGUAGE_COURSES.find((course) => course.id === id)
}

export function courseLesson(course: LanguageCourse, slug: string): CourseLesson | undefined {
  return course.lessons.find((lesson) => lesson.slug === slug)
}

export function lessonPath(courseId: CourseId, slug?: string): string {
  return slug ? `/education/${courseId}/${slug}` : `/education/${courseId}`
}

/**
 * A stage is a section of the course page, not a document of its own.
 *
 * This used to be `?stage=…`, which made the course URL answer an unbounded set
 * of crawlable duplicates for one server-identical document: 24,819 query hrefs
 * across the 3,101 education pages the sitemap advertises — 21,720 `?stage=`
 * and 3,099 `/word/read?` (measured 2026-12-06). The hash alone still navigates
 * to the stage on the course page, from a lesson breadcrumb as well as the
 * course home, and emits no query.
 */
export function stagePath(courseId: CourseId, stageId: string): string {
  return `${lessonPath(courseId)}#stage-${stageId}`
}

export type {
  CourseId,
  CourseLetter,
  CourseLesson,
  CourseStage,
  LanguageCourse,
  LessonCheck,
  LessonLine,
  LessonStep,
  ScriptDirection,
  ScriptFace,
} from './types'

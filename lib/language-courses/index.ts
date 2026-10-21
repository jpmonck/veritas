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

export function stagePath(courseId: CourseId, stageId: string): string {
  return `/education/${courseId}?stage=${encodeURIComponent(stageId)}#stage-${stageId}`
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

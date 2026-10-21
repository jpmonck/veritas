import type { CourseLesson } from './types'

export interface LessonChapter {
  id: string
  title: string
  lessons: CourseLesson[]
}

const REFERENCE_CHAPTER = /^(.*?)\s+(\d+)\s*(?::.*)?$/

/**
 * Group lessons by book and chapter, taken from the passage reference,
 * then from the reader href. Lessons with neither stay in order:
 * a leading run is "Start"; any later run is named for its first lesson.
 */
export function lessonChapters(lessons: CourseLesson[]): LessonChapter[] {
  const chapters: LessonChapter[] = []
  let pending: CourseLesson[] = []

  const flushPending = () => {
    if (pending.length === 0) return
    const first = pending[0]
    const leading = chapters.length === 0
    chapters.push({
      id: leading ? 'start' : `lesson-${first.slug}`,
      title: leading ? 'Start' : first.title,
      lessons: pending,
    })
    pending = []
  }

  for (const lesson of lessons) {
    const parsed = chapterOf(lesson)
    if (!parsed) {
      pending.push(lesson)
      continue
    }
    flushPending()
    const existing = chapters.find((chapter) => chapter.id === parsed.id)
    if (existing) existing.lessons.push(lesson)
    else chapters.push({ ...parsed, lessons: [lesson] })
  }

  flushPending()
  return chapters
}

export function chapterForLesson(chapters: LessonChapter[], slug: string): LessonChapter | undefined {
  return chapters.find((chapter) => chapter.lessons.some((lesson) => lesson.slug === slug))
}

/** Reader when a lesson does not name a stage. */
export function lessonStageId(lesson: CourseLesson): string {
  return lesson.stageId ?? 'reader'
}

export function lessonsForStage(lessons: CourseLesson[], stageId: string): CourseLesson[] {
  return lessons.filter((lesson) => lessonStageId(lesson) === stageId)
}

/**
 * The one definition of an "open" stage: a stage is open exactly when the
 * course has at least one ready lesson in it. Every surface (course home,
 * stage strip, lesson breadcrumb) imports this, so availability is always the
 * data's answer and cannot drift from a hand-maintained flag.
 */
export function stageHasReadyLessons(lessons: CourseLesson[], stageId: string): boolean {
  return lessonsForStage(lessons, stageId).some((lesson) => lesson.status === 'ready')
}

/** First stage in ladder order that has ready lessons. */
export function firstOpenStage<T extends { id: string }>(stages: T[], lessons: CourseLesson[]): T | undefined {
  return stages.find((stage) => stageHasReadyLessons(lessons, stage.id))
}

function chapterOf(lesson: CourseLesson): { id: string; title: string } | null {
  return fromReference(lesson.passage?.reference) ?? fromHref(lesson.passage?.href)
}

function fromReference(reference: string | undefined): { id: string; title: string } | null {
  if (!reference) return null
  const match = reference.trim().match(REFERENCE_CHAPTER)
  if (!match) return null
  const book = match[1].trim()
  const chapter = match[2]
  if (!book || !/[A-Za-z]/.test(book)) return null
  return label(book, chapter)
}

function fromHref(href: string | undefined): { id: string; title: string } | null {
  if (!href) return null
  const query = href.split('?')[1]
  if (!query) return null
  const params = new URLSearchParams(query)
  const book = params.get('book')?.trim()
  const chapter = params.get('chapter')?.trim()
  if (!book || !chapter || !/^\d+$/.test(chapter)) return null
  return label(book, chapter)
}

function label(book: string, chapter: string): { id: string; title: string } {
  const title = `${book} ${chapter}`
  const id = title
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
  return { id, title }
}

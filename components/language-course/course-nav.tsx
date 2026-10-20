import Link from 'next/link'
import {
  lessonsForStage,
  lessonPath,
  stagePath,
  type CourseId,
  type CourseLesson,
  type CourseStage,
  type LessonChapter,
} from '@/lib/language-courses'

export function stageHasReadyLessons(lessons: CourseLesson[], stageId: string): boolean {
  return lessonsForStage(lessons, stageId).some((lesson) => lesson.status === 'ready')
}

export function StageStrip({
  courseId,
  stages,
  lessons,
  activeId,
}: {
  courseId: CourseId
  stages: CourseStage[]
  lessons: CourseLesson[]
  activeId: string
}) {
  const label = stages.length === 1 ? 'Stage' : 'Stages'
  return (
    <div className="mt-4 flex flex-wrap items-baseline gap-x-4 gap-y-2 text-sm">
      <span className="text-muted-foreground">{label}:</span>
      <ol aria-label={label} className="flex list-none flex-wrap gap-x-4 gap-y-2">
        {stages.map((stage, index) => {
          const current = stage.id === activeId
          const linked = stageHasReadyLessons(lessons, stage.id)
          return (
            <li
              key={stage.id}
              aria-current={current ? 'step' : undefined}
              className={current ? 'border-b border-accent text-accent' : 'text-muted-foreground'}
            >
              {index + 1} —{' '}
              {linked ? (
                <Link href={stagePath(courseId, stage.id)} className="hover:text-accent">
                  {stage.title}
                </Link>
              ) : (
                stage.title
              )}
            </li>
          )
        })}
      </ol>
    </div>
  )
}

export function ChapterRow({
  courseId,
  chapters,
  activeId,
}: {
  courseId: CourseId
  chapters: LessonChapter[]
  activeId: string
}) {
  return (
    <nav aria-label="Chapters" className="mt-4 flex flex-wrap gap-x-3 gap-y-1 text-sm">
      {chapters.map((chapter) => {
        const current = chapter.id === activeId
        const first = chapter.lessons[0]
        return (
          <Link
            key={chapter.id}
            href={lessonPath(courseId, first.slug)}
            className={current ? 'text-accent' : 'text-muted-foreground hover:text-accent'}
          >
            {chapter.title}
          </Link>
        )
      })}
    </nav>
  )
}

export function SceneList({
  courseId,
  chapter,
  activeSlug,
}: {
  courseId: CourseId
  chapter: LessonChapter
  activeSlug: string
}) {
  return (
    <nav aria-label={`${chapter.title} scenes`} className="mt-3 flex flex-wrap gap-x-3 gap-y-1 border-t border-border pt-3 text-sm">
      {chapter.lessons.map((lesson) => {
        const current = lesson.slug === activeSlug
        return (
          <Link
            key={lesson.slug}
            href={lessonPath(courseId, lesson.slug)}
            aria-current={current ? 'page' : undefined}
            className={current ? 'max-w-full text-accent' : 'max-w-full text-muted-foreground hover:text-accent'}
          >
            {lesson.title}
          </Link>
        )
      })}
    </nav>
  )
}

export function lessonCountLabel(count: number): string {
  return count === 1 ? '1 lesson' : `${count} lessons`
}

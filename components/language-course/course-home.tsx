import Link from 'next/link'
import { Button } from '@/components/ui/button'
import {
  firstOpenStage,
  LANGUAGE_COURSES,
  lessonChapters,
  lessonsForStage,
  lessonPath,
  stageHasReadyLessons,
  stagePath,
  type LanguageCourse,
} from '@/lib/language-courses'
import { lessonCountLabel, StageStrip } from './course-nav'
import { ReaderOpen } from './reader-open'
import { StageHash } from './stage-hash'
import { scriptClass, scriptLang } from './script'

export function CourseHome({ course, stageId }: { course: LanguageCourse; stageId?: string }) {
  const face = scriptClass(course.script)
  // The opening text and its words are the course's language, not the page's.
  const lang = scriptLang(course.id)
  // The alphabet lesson is the one carrying `letters`; it is not guaranteed to
  // be the first lesson, and no gate requires a course to ship one at all.
  const alphabet = course.lessons.find((lesson) => lesson.letters !== undefined)
  const activeId = selectedStageId(course, stageId)

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-background pb-16">
      <StageHash />
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <header className="border-b border-border/60 pb-6">
          <p className="mb-2 text-sm text-accent">Study</p>
          <h1 className="font-serif text-4xl text-foreground">{course.name}</h1>
          <p className="mt-2 max-w-2xl text-muted-foreground">{course.description}</p>
          {course.pathNote ? <p className="mt-2 max-w-2xl text-sm text-muted-foreground">{course.pathNote}</p> : null}
          <div className="mt-4 flex flex-wrap gap-2">
            {LANGUAGE_COURSES.map((item) => (
              <Button key={item.id} size="sm" variant={item.id === course.id ? 'default' : 'outline'} asChild>
                <Link href={lessonPath(item.id)}>{item.name.replace('Learn ', '')}</Link>
              </Button>
            ))}
          </div>
          <StageStrip courseId={course.id} stages={course.stages} lessons={course.lessons} activeId={activeId} />
        </header>

        <div className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
          <aside className="rounded-lg border border-border bg-card p-6 lg:col-start-2">
            <p className="text-sm text-accent">{course.opening.reference}</p>
            <p className={`${face} mt-3 text-4xl leading-snug text-foreground`} {...lang} dir={course.direction}>
              {course.opening.script}
            </p>
            <p className="mt-3 text-sm text-muted-foreground">{course.opening.sound}</p>
            <p className="mt-1 text-foreground">{course.opening.gloss}</p>
            <div className="mt-5 flex flex-wrap gap-3">
              {alphabet ? (
                <Button asChild>
                  <Link href={lessonPath(course.id, alphabet.slug)}>Start with the alphabet</Link>
                </Button>
              ) : null}
              <ReaderOpen href={course.opening.href}>Open in the reader</ReaderOpen>
            </div>
          </aside>

          <ol className="space-y-8 lg:col-start-1 lg:row-start-1">
            {course.stages.map((stage, stageIndex) => {
              const stageLessons = lessonsForStage(course.lessons, stage.id)
              const chapters = lessonChapters(stageLessons)
              const linked = stageHasReadyLessons(course.lessons, stage.id)
              const selected = stage.id === activeId
              return (
              <li key={stage.id} id={`stage-${stage.id}`}>
                <div className="flex items-baseline justify-between gap-4">
                  <div>
                    <p className="text-xs text-muted-foreground">
                      Stage {stageIndex + 1} · {stage.college}
                    </p>
                    <h2 className="font-serif text-2xl text-foreground">
                      {linked ? (
                        <Link href={stagePath(course.id, stage.id)} className="hover:text-accent">
                          {stage.title}
                        </Link>
                      ) : (
                        stage.title
                      )}
                    </h2>
                  </div>
                  <span className={`shrink-0 text-xs ${linked ? 'text-accent' : 'text-muted-foreground'}`}>
                    {linked ? 'Open' : 'In preparation'}
                  </span>
                </div>
                <p className="mt-2 max-w-2xl text-sm text-muted-foreground">{stage.promise}</p>
                <p className="mt-1 max-w-2xl text-sm text-foreground">{stage.corpus}</p>
                {stage.gate ? <p className="mt-2 max-w-2xl text-sm text-foreground">Gate: {stage.gate}</p> : null}
                {/*
                 * Every stage renders its chapters and every chapter renders all
                 * of its lessons. Before this, only the selected stage was in the
                 * HTML and each chapter linked just its first lesson, so 12 of
                 * the aramaic course's 536 lessons were reachable from the course
                 * home and the rest existed only in the sitemap. A lesson that is
                 * advertised to Google but linked from nowhere is exactly the
                 * shape that stays "Discovered – currently not indexed".
                 *
                 * `<details>` keeps the long list out of the way visually while
                 * leaving the real `<a href>` elements in the server HTML, so the
                 * page is still fully navigable without JavaScript.
                 */}
                {chapters.length > 0 ? (
                  <details open={selected} className="mt-4 border-t border-border">
                    <summary className="cursor-pointer py-3 text-sm text-accent">
                      {linked ? 'Lessons' : 'Planned lessons'} · {lessonCountLabel(stageLessons.length)}
                    </summary>
                    <ol>
                      {chapters.map((chapter) => (
                        <li key={chapter.id} className="border-b border-border py-3">
                          <div className="flex items-baseline justify-between gap-4">
                            <Link
                              href={lessonPath(course.id, chapter.lessons[0].slug)}
                              className="font-serif text-xl text-foreground hover:text-accent"
                            >
                              {chapter.title}
                            </Link>
                            <span className="shrink-0 text-sm text-muted-foreground">
                              {lessonCountLabel(chapter.lessons.length)}
                            </span>
                          </div>
                          <ul className="mt-2 grid gap-x-4 gap-y-1 sm:grid-cols-2">
                            {chapter.lessons.map((item) => (
                              <li key={item.slug}>
                                <Link
                                  href={lessonPath(course.id, item.slug)}
                                  className="text-sm text-muted-foreground hover:text-accent"
                                >
                                  {item.title}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </li>
                      ))}
                    </ol>
                  </details>
                ) : null}
              </li>
              )
            })}
          </ol>
        </div>
      </div>
    </div>
  )
}

function selectedStageId(course: LanguageCourse, stageId?: string): string {
  const known = stageId ? course.stages.some((stage) => stage.id === stageId) : false
  if (stageId && known && stageHasReadyLessons(course.lessons, stageId)) return stageId
  return firstOpenStage(course.stages, course.lessons)?.id ?? course.stages[0]?.id ?? 'reader'
}

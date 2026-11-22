import Link from 'next/link'
import { Button } from '@/components/ui/button'
import {
  chapterForLesson,
  courseLesson,
  firstOpenStage,
  LANGUAGE_COURSES,
  lessonChapters,
  lessonsForStage,
  lessonPath,
  lessonStageId,
  stagePath,
  type LanguageCourse,
  type LessonStep,
} from '@/lib/language-courses'
import { ChapterRow, SceneList, StageStrip } from './course-nav'
import { LessonChecks } from './lesson-checks'
import { LetterStudio } from './letter-studio'
import { chapterLinkForReference } from './passage-link'
import { OriginalLanguageText } from '@/components/original-language'
import { scriptClass, scriptLang } from './script'

export function LessonView({ course, slug }: { course: LanguageCourse; slug: string }) {
  const lesson = courseLesson(course, slug)
  if (!lesson) return null
  const stage =
    course.stages.find((item) => item.id === lessonStageId(lesson)) ??
    firstOpenStage(course.stages, course.lessons) ??
    course.stages[0]
  const stageLessons = lessonsForStage(course.lessons, stage.id)
  const index = stageLessons.findIndex((item) => item.slug === lesson.slug)
  const previous = index > 0 ? stageLessons[index - 1] : undefined
  const next = index >= 0 ? stageLessons[index + 1] : undefined
  const face = scriptClass(course.script)
  const lang = scriptLang(course.id)
  const chapters = lessonChapters(stageLessons)
  const chapter = chapterForLesson(chapters, lesson.slug)
  // The alphabet lesson is the only lesson in a course that renders
  // LetterStudio, and it is not guaranteed to exist: no gate requires a course
  // to ship one, so linking to it must not assume it is there.
  const alphabet = course.lessons.find((item) => item.letters !== undefined)
  const chapterLink = chapterLinkForReference(lesson.passage?.reference)

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-background pb-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <header className="border-b border-border/60 pb-6">
          <p className="mb-2 text-sm">
            <Link href={lessonPath(course.id)} className="text-muted-foreground hover:text-accent">
              {course.name}
            </Link>
            <span className="px-1.5 text-muted-foreground">/</span>
            <Link href={stagePath(course.id, stage.id)} className="text-muted-foreground hover:text-accent">
              {stage.title}
            </Link>
            <span className="px-1.5 text-muted-foreground">/</span>
            <span className="text-accent">{lesson.title}</span>
          </p>
          <h1 className="font-serif text-4xl text-foreground">{lesson.title}</h1>
          <p className="mt-2 max-w-2xl text-muted-foreground">{lesson.aim}</p>
          {chapterLink ? (
            <p className="mt-2 text-sm">
              <Link href={chapterLink.href} className="text-accent hover:underline">
                Read {chapterLink.label} with the interlinear →
              </Link>
            </p>
          ) : null}
          <StageStrip courseId={course.id} stages={course.stages} lessons={course.lessons} activeId={stage.id} />
          {chapter ? <ChapterRow courseId={course.id} chapters={chapters} activeId={chapter.id} /> : null}
          {chapter ? <SceneList courseId={course.id} chapter={chapter} activeSlug={lesson.slug} /> : null}
          <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-sm">
            {LANGUAGE_COURSES.map((item) => (
              <Link
                key={item.id}
                href={lessonPath(item.id, item.lessons.some((entry) => entry.slug === lesson.slug) ? lesson.slug : undefined)}
                className={item.id === course.id ? 'text-accent' : 'text-muted-foreground hover:text-accent'}
              >
                {item.name.replace('Learn ', '')}
              </Link>
            ))}
          </div>
        </header>

        <div className="pt-8">
          {lesson.notes ? (
            <div className="mb-8 grid gap-4 md:grid-cols-2">
              {lesson.notes.map((note, noteIndex) => (
                <section
                  key={`${note.title}-${noteIndex}`}
                  className="rounded-lg border border-accent/20 bg-accent/5 p-5"
                >
                  <h2 className="font-serif text-xl text-foreground">{note.title}</h2>
                  <p className="mt-2 text-sm text-muted-foreground">
                    <OriginalLanguageText text={note.body} />
                  </p>
                </section>
              ))}
            </div>
          ) : null}

          {lesson.letters ? (
            <LetterStudio
              letters={lesson.letters}
              direction={course.direction}
              script={course.script}
              language={course.id}
            />
          ) : lesson.steps && lesson.steps.length > 0 ? (
            <LessonSteps course={course} steps={lesson.steps} />
          ) : (
            <section className="max-w-2xl">
              <h2 className="font-serif text-2xl text-foreground">What this lesson will practice</h2>
              <ul className="mt-4 space-y-2 text-muted-foreground">
                {(lesson.practices ?? []).map((practice, practiceIndex) => (
                  <li key={`${practice}-${practiceIndex}`}>{practice}</li>
                ))}
              </ul>
              <p className="mt-6 text-sm text-muted-foreground">
                The alphabet is ready to practice. This lesson is mapped so the course has a place to grow.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                {alphabet ? (
                  <Button asChild>
                    <Link href={lessonPath(course.id, alphabet.slug)}>Practice the alphabet</Link>
                  </Button>
                ) : null}
                {lesson.passage ? (
                  <Button variant="outline" asChild>
                    <Link href={lesson.passage.href}>Open {lesson.passage.reference}</Link>
                  </Button>
                ) : null}
              </div>
            </section>
          )}

          {lesson.steps && lesson.passage ? (
            <Button className="mt-8" variant="outline" asChild>
              <Link href={lesson.passage.href}>Open {lesson.passage.reference} in the reader</Link>
            </Button>
          ) : null}

          {lesson.checks && lesson.checks.length > 0 ? (
            <LessonChecks checks={lesson.checks} script={course.script} />
          ) : null}

          {lesson.letters ? (
            <section className="mt-10 rounded-lg border border-border p-6">
              <p className="text-sm text-accent">{course.opening.reference}</p>
              <p className={`${face} mt-3 text-4xl leading-snug text-foreground`} {...lang} dir={course.direction}>
                {course.opening.script}
              </p>
              <p className="mt-3 text-sm text-muted-foreground">{course.opening.sound}</p>
              <p className="mt-1 text-foreground">{course.opening.gloss}</p>
              <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {course.opening.words.map((word) => (
                  <div key={word.form} className="rounded-lg bg-muted/50 p-4">
                    <p className={`${face} text-2xl text-foreground`} {...lang} dir={course.direction}>
                      {word.form}
                    </p>
                    <p className="mt-1 text-sm text-muted-foreground">{word.sound}</p>
                    <p className="text-sm text-foreground">{word.gloss}</p>
                  </div>
                ))}
              </div>
              <Button className="mt-5" variant="outline" asChild>
                <Link href={course.opening.href}>Open {course.opening.reference} in the reader</Link>
              </Button>
            </section>
          ) : null}

          <nav aria-label="Previous and next lesson" className="mt-10 grid grid-cols-2 gap-4 border-t border-border pt-6 text-sm">
            <div>
              {previous ? (
                <Link href={lessonPath(course.id, previous.slug)} className="text-accent">
                  <span className="block text-xs text-muted-foreground">Previous</span>
                  {previous.title}
                </Link>
              ) : (
                <Link href={lessonPath(course.id)} className="text-accent">
                  All lessons
                </Link>
              )}
            </div>
            <div className="text-right">
              {next ? (
                <Link href={lessonPath(course.id, next.slug)} className="text-accent">
                  <span className="block text-xs text-muted-foreground">Next</span>
                  {next.title}
                </Link>
              ) : (
                <Link href={lessonPath(course.id)} className="text-accent">
                  All lessons
                </Link>
              )}
            </div>
          </nav>
        </div>
      </div>
    </div>
  )
}

function LessonSteps({ course, steps }: { course: LanguageCourse; steps: LessonStep[] }) {
  const face = scriptClass(course.script)
  const lang = scriptLang(course.id)

  return (
    <div className="max-w-3xl space-y-10">
      {steps.map((step, stepIndex) => (
        <section key={`${step.title}-${stepIndex}`}>
          <h2 className="font-serif text-2xl text-foreground">{step.title}</h2>
          <p className="mt-3 max-w-2xl leading-relaxed text-muted-foreground">
            <OriginalLanguageText text={step.body} />
          </p>
          {step.lines && step.lines.length > 0 ? (
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {step.lines.map((line, lineIndex) => (
                // A step may quote the same form twice (e.g. the repeated `qui`
                // of the Lucan genealogy), so the form is not a unique key.
                <div key={`${step.title}-${lineIndex}`} className="rounded-lg border border-border px-4 py-4">
                  {line.href ? (
                    <Link href={line.href} className={`${face} text-2xl text-foreground hover:text-accent`} {...lang} dir={course.direction}>
                      {line.form}
                    </Link>
                  ) : (
                    <p className={`${face} text-2xl text-foreground`} {...lang} dir={course.direction}>
                      {line.form}
                    </p>
                  )}
                  <p className="mt-1 text-sm text-muted-foreground">{line.sound}</p>
                  <p className="text-sm text-foreground">{line.gloss}</p>
                  {line.note ? <p className="mt-2 text-sm text-muted-foreground">{line.note}</p> : null}
                </div>
              ))}
            </div>
          ) : null}
        </section>
      ))}
    </div>
  )
}

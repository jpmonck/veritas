import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { courseLesson, LANGUAGE_COURSES, lessonPath, type LanguageCourse, type LessonStep } from '@/lib/language-courses'
import { LessonChecks } from './lesson-checks'
import { LetterStudio } from './letter-studio'
import { scriptClass } from './script'

export function LessonView({ course, slug }: { course: LanguageCourse; slug: string }) {
  const lesson = courseLesson(course, slug)
  if (!lesson) return null
  const index = course.lessons.findIndex((item) => item.slug === lesson.slug)
  const previous = course.lessons[index - 1]
  const next = course.lessons[index + 1]
  const face = scriptClass(course.script)
  const crowded = course.lessons.length > 30
  const chips = crowded
    ? course.lessons.slice(Math.max(0, index - 2), Math.min(course.lessons.length, index + 3))
    : course.lessons

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-background pb-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <header className="border-b border-border/60 pb-6">
          <p className="mb-2 text-sm text-accent">
            <Link href={lessonPath(course.id)} className="hover:text-accent/80">
              {course.name}
            </Link>
          </p>
          <h1 className="font-serif text-4xl text-foreground">{lesson.title}</h1>
          <p className="mt-2 max-w-2xl text-muted-foreground">{lesson.aim}</p>
          {crowded ? (
            <p className="mt-4 text-sm text-muted-foreground">
              Lesson {index + 1} of {course.lessons.length}
            </p>
          ) : null}
          <div className="mt-4 flex flex-wrap gap-2">
            {chips.map((item) => (
              <Button key={item.slug} size="sm" variant={item.slug === lesson.slug ? 'default' : 'outline'} asChild>
                <Link href={lessonPath(course.id, item.slug)}>{item.title}</Link>
              </Button>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm">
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
              {lesson.notes.map((note) => (
                <section key={note.title} className="rounded-lg border border-accent/20 bg-accent/5 p-5">
                  <h2 className="font-serif text-xl text-foreground">{note.title}</h2>
                  <p className="mt-2 text-sm text-muted-foreground">{note.body}</p>
                </section>
              ))}
            </div>
          ) : null}

          {lesson.letters ? (
            <LetterStudio letters={lesson.letters} direction={course.direction} script={course.script} />
          ) : lesson.steps && lesson.steps.length > 0 ? (
            <LessonSteps course={course} steps={lesson.steps} />
          ) : (
            <section className="max-w-2xl">
              <h2 className="font-serif text-2xl text-foreground">What this lesson will practice</h2>
              <ul className="mt-4 space-y-2 text-muted-foreground">
                {lesson.practices.map((practice) => (
                  <li key={practice}>{practice}</li>
                ))}
              </ul>
              <p className="mt-6 text-sm text-muted-foreground">
                The alphabet is ready to practice. This lesson is mapped so the course has a place to grow.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Button asChild>
                  <Link href={lessonPath(course.id, 'alphabet')}>Practice the alphabet</Link>
                </Button>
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
            <LessonChecks checks={lesson.checks} direction={course.direction} script={course.script} />
          ) : null}

          {lesson.letters ? (
            <section className="mt-10 rounded-lg border border-border p-6">
              <p className="text-sm text-accent">{course.opening.reference}</p>
              <p className={`${face} mt-3 text-4xl leading-snug text-foreground`} dir={course.direction}>
                {course.opening.script}
              </p>
              <p className="mt-3 text-sm text-muted-foreground">{course.opening.sound}</p>
              <p className="mt-1 text-foreground">{course.opening.gloss}</p>
              <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {course.opening.words.map((word) => (
                  <div key={word.form} className="rounded-lg bg-muted/50 p-4">
                    <p className={`${face} text-2xl text-foreground`} dir={course.direction}>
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

          <nav className="mt-10 flex items-center justify-between gap-4 border-t border-border pt-6 text-sm">
            {previous ? (
              <Link href={lessonPath(course.id, previous.slug)} className="text-accent">
                {previous.title}
              </Link>
            ) : (
              <Link href={lessonPath(course.id)} className="text-accent">
                All lessons
              </Link>
            )}
            {next ? (
              <Link href={lessonPath(course.id, next.slug)} className="text-accent">
                {next.title}
              </Link>
            ) : (
              <Link href={lessonPath(course.id)} className="text-accent">
                All lessons
              </Link>
            )}
          </nav>
        </div>
      </div>
    </div>
  )
}

function LessonSteps({ course, steps }: { course: LanguageCourse; steps: LessonStep[] }) {
  const face = scriptClass(course.script)

  return (
    <div className="max-w-3xl space-y-10">
      {steps.map((step) => (
        <section key={step.title}>
          <h2 className="font-serif text-2xl text-foreground">{step.title}</h2>
          <p className="mt-3 max-w-2xl leading-relaxed text-muted-foreground">{step.body}</p>
          {step.lines && step.lines.length > 0 ? (
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {step.lines.map((line) => (
                <div key={`${step.title}-${line.form}`} className="rounded-lg border border-border px-4 py-4">
                  {line.href ? (
                    <Link href={line.href} className={`${face} text-2xl text-foreground hover:text-accent`} dir={course.direction}>
                      {line.form}
                    </Link>
                  ) : (
                    <p className={`${face} text-2xl text-foreground`} dir={course.direction}>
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

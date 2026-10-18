import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { LANGUAGE_COURSES, lessonPath, type LanguageCourse } from '@/lib/language-courses'
import { scriptClass } from './script'

export function CourseHome({ course }: { course: LanguageCourse }) {
  const face = scriptClass(course.script)
  const alphabet = course.lessons[0]

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-background pb-16">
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
        </header>

        <div className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
          <aside className="rounded-lg border border-border bg-card p-6 lg:col-start-2">
            <p className="text-sm text-accent">{course.opening.reference}</p>
            <p className={`${face} mt-3 text-4xl leading-snug text-foreground`} dir={course.direction}>
              {course.opening.script}
            </p>
            <p className="mt-3 text-sm text-muted-foreground">{course.opening.sound}</p>
            <p className="mt-1 text-foreground">{course.opening.gloss}</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Button asChild>
                <Link href={lessonPath(course.id, alphabet.slug)}>Start with the alphabet</Link>
              </Button>
              <Button variant="outline" asChild>
                <Link href={course.opening.href}>Open in the reader</Link>
              </Button>
            </div>
          </aside>

          <ol className="space-y-8 lg:col-start-1 lg:row-start-1">
            {course.stages.map((stage, stageIndex) => (
              <li key={stage.id}>
                <div className="flex items-baseline justify-between gap-4">
                  <div>
                    <p className="text-xs text-muted-foreground">
                      Stage {stageIndex + 1} · {stage.college}
                    </p>
                    <h2 className="font-serif text-2xl text-foreground">{stage.title}</h2>
                  </div>
                  <span className="shrink-0 text-xs text-accent">{stage.status === 'open' ? 'Open' : 'Later'}</span>
                </div>
                <p className="mt-2 max-w-2xl text-sm text-muted-foreground">{stage.promise}</p>
                <p className="mt-1 max-w-2xl text-sm text-foreground">{stage.corpus}</p>
                {stage.status === 'open' ? (
                  <>
                    {stage.gate ? <p className="mt-2 max-w-2xl text-sm text-foreground">Gate: {stage.gate}</p> : null}
                    <ol className="mt-4 space-y-3">
                      {course.lessons.map((lesson, index) => (
                        <li key={lesson.slug}>
                          <Link
                            href={lessonPath(course.id, lesson.slug)}
                            className="flex items-start justify-between gap-4 rounded-lg border border-border px-4 py-4 transition-colors hover:border-accent/40"
                          >
                            <div>
                              <p className="text-xs text-muted-foreground">Lesson {index + 1}</p>
                              <p className="font-serif text-xl text-foreground">{lesson.title}</p>
                              <p className="mt-1 text-sm text-muted-foreground">{lesson.aim}</p>
                            </div>
                            <span className="shrink-0 text-xs text-accent">{lesson.status === 'ready' ? 'Practice' : 'Outlined'}</span>
                          </Link>
                        </li>
                      ))}
                    </ol>
                  </>
                ) : null}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  )
}

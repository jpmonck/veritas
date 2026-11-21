import type { Metadata } from 'next'
import Link from 'next/link'
import { LANGUAGE_COURSES, lessonPath } from '@/lib/language-courses'
import { pageMetadata } from '@/lib/seo'

/**
 * The education section's front door.
 *
 * There was no `/education` index: the only way into the courses was the header
 * dropdown, and `/education` itself answered 404. That left the section with no
 * crawlable parent and made each course home the top of its own tree. This page
 * is the one listing a reader — and a crawler — can start from; every course
 * home it links lists all of its lessons in turn, so every lesson is reachable
 * by following links from here.
 */

export const metadata: Metadata = pageMetadata({
  title: 'Learn Biblical Greek, Hebrew, Aramaic and Latin — Veritas ex omnia',
  description:
    'Four self-paced courses in the biblical languages: Greek and Hebrew for the Testaments, Aramaic for Daniel and Ezra, and Latin for the Vulgate. Every lesson links back to the verse it reads.',
  path: '/education',
})

export default function EducationIndexPage() {
  return (
    <div className="min-h-[calc(100vh-4rem)] bg-background pb-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <header className="border-b border-border/60 pb-6">
          <p className="mb-2 text-sm text-accent">Study</p>
          <h1 className="font-serif text-4xl text-foreground">Learn the biblical languages</h1>
          <p className="mt-2 max-w-2xl text-muted-foreground">
            Four self-paced courses read the text itself: the alphabet and sounds, then syntax,
            exegesis, corpus reading, research, and the workbench. Each lesson names the passage it
            reads and links to it in the reader.
          </p>
        </header>

        <ul className="mt-8 grid gap-4 sm:grid-cols-2">
          {LANGUAGE_COURSES.map((course) => (
            <li key={course.id} className="rounded-lg border border-border bg-card p-6">
              <h2 className="font-serif text-2xl text-foreground">
                <Link href={lessonPath(course.id)} className="hover:text-accent">
                  {course.name}
                </Link>
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">{course.description}</p>
              <p className="mt-3 text-sm text-foreground">
                {course.lessons.length.toLocaleString('en-US')} lessons · {course.stages.length} stages
              </p>
              <p className="mt-4 text-sm">
                <Link href={lessonPath(course.id)} className="text-accent hover:underline">
                  Open the course →
                </Link>
              </p>
            </li>
          ))}
        </ul>

        <p className="mt-8 text-sm text-muted-foreground">
          Also in this section:{' '}
          <Link href="/education/systematic-theology" className="text-accent hover:underline">
            Systematic Theology
          </Link>
          .
        </p>
      </div>
    </div>
  )
}

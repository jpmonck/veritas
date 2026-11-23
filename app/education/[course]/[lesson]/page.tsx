import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { LessonView } from '@/components/language-course/lesson-view'
import { LANGUAGE_COURSES, courseLesson, languageCourse, lessonPath } from '@/lib/language-courses'
import { pageMetadata } from '@/lib/seo'
import { lessonBreadcrumbJsonLd, lessonJsonLd } from '@/lib/seo/education'

type PageProps = { params: Promise<{ course: string; lesson: string }> }

export function generateStaticParams() {
  return LANGUAGE_COURSES.flatMap((course) =>
    course.lessons.map((lesson) => ({ course: course.id, lesson: lesson.slug })),
  )
}

export const dynamicParams = false

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { course: id, lesson: slug } = await params
  const course = languageCourse(id)
  const lesson = course ? courseLesson(course, slug) : undefined
  if (!course || !lesson) return { title: 'Learn' }
  return pageMetadata({
    title: `${lesson.title} — ${course.name}`,
    description: lesson.aim,
    // Every one of the 3,096 lessons is a sitemap entry, and until this call
    // existed none of them carried a canonical: the sitemap advertised a URL
    // the page never claimed. The path comes from the same helper the sitemap
    // uses, so the two cannot drift.
    path: lessonPath(course.id, lesson.slug),
    type: 'article',
  })
}

export default async function LanguageLessonPage({ params }: PageProps) {
  const { course: id, lesson: slug } = await params
  const course = languageCourse(id)
  const lesson = course ? courseLesson(course, slug) : undefined
  if (!course || !lesson) notFound()
  const jsonLd = [
    lessonJsonLd({
      courseId: course.id,
      courseName: course.name,
      courseDescription: course.description,
      lessonSlug: lesson.slug,
      lessonTitle: lesson.title,
      lessonAim: lesson.aim,
    }),
    lessonBreadcrumbJsonLd({
      courseId: course.id,
      courseName: course.name,
      lessonSlug: lesson.slug,
      lessonTitle: lesson.title,
    }),
  ]
  return (
    <>
      <LessonView course={course} slug={lesson.slug} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
    </>
  )
}

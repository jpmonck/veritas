import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { LessonView } from '@/components/language-course/lesson-view'
import { LANGUAGE_COURSES, courseLesson, languageCourse } from '@/lib/language-courses'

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
  return {
    title: `${lesson.title} — ${course.name}`,
    description: lesson.aim,
  }
}

export default async function LanguageLessonPage({ params }: PageProps) {
  const { course: id, lesson: slug } = await params
  const course = languageCourse(id)
  const lesson = course ? courseLesson(course, slug) : undefined
  if (!course || !lesson) notFound()
  return <LessonView course={course} slug={lesson.slug} />
}

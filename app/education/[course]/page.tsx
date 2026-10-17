import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { CourseHome } from '@/components/language-course/course-home'
import { LANGUAGE_COURSES, languageCourse } from '@/lib/language-courses'

type PageProps = { params: Promise<{ course: string }> }

export function generateStaticParams() {
  return LANGUAGE_COURSES.map((course) => ({ course: course.id }))
}

export const dynamicParams = false

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { course: id } = await params
  const course = languageCourse(id)
  if (!course) return { title: 'Learn' }
  return {
    title: `${course.name} — Veritas ex omnia`,
    description: course.description,
  }
}

export default async function LanguageCoursePage({ params }: PageProps) {
  const { course: id } = await params
  const course = languageCourse(id)
  if (!course) notFound()
  return <CourseHome course={course} />
}

import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { CourseHome } from '@/components/language-course/course-home'
import { LANGUAGE_COURSES, languageCourse, lessonPath } from '@/lib/language-courses'
import { pageMetadata } from '@/lib/seo'

type PageProps = {
  params: Promise<{ course: string }>
  searchParams: Promise<{ stage?: string | string[] }>
}

export function generateStaticParams() {
  return LANGUAGE_COURSES.map((course) => ({ course: course.id }))
}

export const dynamicParams = false

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { course: id } = await params
  const course = languageCourse(id)
  if (!course) return { title: 'Learn' }
  return pageMetadata({
    title: `${course.name} — Veritas ex omnia`,
    description: course.description,
    // A stage is a section of this page, so the page canonicalises to the plain
    // course URL while `?stage=` still selects a stage for a link that already
    // carries one. No link emits the query any more (see `stagePath`), which is
    // what kept the five sitemap course URLs beside an unbounded set of
    // crawlable `?stage=` duplicates that each claimed nothing.
    path: lessonPath(course.id),
  })
}

export default async function LanguageCoursePage({ params, searchParams }: PageProps) {
  const { course: id } = await params
  const { stage } = await searchParams
  const course = languageCourse(id)
  if (!course) notFound()
  const stageId = Array.isArray(stage) ? stage[0] : stage
  return <CourseHome course={course} stageId={stageId} />
}

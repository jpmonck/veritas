import { siteUrl } from '@/lib/site'
import { lessonPath } from '@/lib/language-courses'
import type { CourseId } from '@/lib/language-courses/types'

/**
 * Structured data for a language lesson.
 *
 * The 3,096 lesson pages were the only advertised family with no JSON-LD at
 * all: they carried a canonical and a title but nothing a parser could read.
 * `LearningResource` is the honest type (the page teaches a lesson, it is not a
 * news article), and the course is named as the containing work. No author,
 * provider or date is claimed because the course data states none.
 */
export function lessonJsonLd(input: {
  courseId: CourseId
  courseName: string
  courseDescription: string
  lessonSlug: string
  lessonTitle: string
  lessonAim: string
}): Record<string, unknown> {
  const path = lessonPath(input.courseId, input.lessonSlug)
  return {
    '@context': 'https://schema.org',
    '@type': 'LearningResource',
    '@id': siteUrl(`${path}#lesson`),
    name: input.lessonTitle,
    description: input.lessonAim,
    url: siteUrl(path),
    inLanguage: 'en',
    isPartOf: {
      '@type': 'Course',
      '@id': siteUrl(lessonPath(input.courseId)),
      name: input.courseName,
      description: input.courseDescription,
      url: siteUrl(lessonPath(input.courseId)),
    },
  }
}

export function lessonBreadcrumbJsonLd(input: {
  courseId: CourseId
  courseName: string
  lessonSlug: string
  lessonTitle: string
}): Record<string, unknown> {
  const items = [
    { name: 'Education', path: '/education' },
    { name: input.courseName, path: lessonPath(input.courseId) },
    { name: input.lessonTitle, path: lessonPath(input.courseId, input.lessonSlug) },
  ]
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: siteUrl(item.path),
    })),
  }
}

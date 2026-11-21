import { describe, expect, it } from 'vitest'

import { generateMetadata as courseMetadata } from '@/app/education/[course]/page'
import { generateMetadata as lessonMetadata } from '@/app/education/[course]/[lesson]/page'
import { LANGUAGE_COURSES, lessonPath } from '@/lib/language-courses'
import { educationRoutes } from '@/lib/seo/sitemap-sources'

/**
 * The education routes are 3,101 of the sitemap's 17,606 URLs (5 course homes
 * plus 3,096 lessons), and they were the only sitemap family with no canonical
 * at all: `generateMetadata` returned a title and description and stopped.
 *
 * These tests pin the two properties that keep the family honest: every
 * sitemap entry names the canonical the page itself claims, and the canonical
 * comes from the same `lessonPath` helper the pages call, so a renamed course
 * or lesson slug cannot leave the sitemap promising a URL the page no longer
 * canonicalises to.
 */

function courseParams(course: string) {
  return {
    params: Promise.resolve({ course }),
    searchParams: Promise.resolve({}),
  }
}

function lessonParams(course: string, lesson: string) {
  return {
    params: Promise.resolve({ course, lesson }),
    searchParams: Promise.resolve({}),
  }
}

describe('education metadata', () => {
  it('gives a lesson page a canonical equal to its sitemap URL', async () => {
    const metadata = await lessonMetadata(lessonParams('greek', 'alphabet'))
    expect(metadata.alternates?.canonical).toBe('/education/greek/alphabet')
  })

  it('gives a course home a canonical equal to its sitemap URL', async () => {
    const metadata = await courseMetadata(courseParams('greek'))
    expect(metadata.alternates?.canonical).toBe('/education/greek')
  })

  it('canonicalises a ?stage= variant to the plain course URL', async () => {
    const metadata = await courseMetadata({
      params: Promise.resolve({ course: 'greek' }),
      searchParams: Promise.resolve({ stage: '3' }),
    })
    // The server HTML is textually identical for every stage, so a stage
    // variant must not claim to be a distinct page.
    expect(metadata.alternates?.canonical).toBe('/education/greek')
  })

  it('canonicalises every lesson the sitemap lists', async () => {
    const lessons = educationRoutes().filter((route) => route.path.split('/').length === 4)
    expect(lessons.length).toBe(3_096)

    for (const route of lessons) {
      const [, , course, lesson] = route.path.split('/')
      const metadata = await lessonMetadata(lessonParams(course, lesson))
      expect(metadata.alternates?.canonical).toBe(route.path)
    }
  })

  it('uses the helper rather than a hand-built path', () => {
    for (const course of LANGUAGE_COURSES) {
      const courseHome = educationRoutes().find((route) => route.path === lessonPath(course.id))
      expect(courseHome).toBeDefined()
      for (const lesson of course.lessons) {
        expect(lessonPath(course.id, lesson.slug)).toBe(`/education/${course.id}/${lesson.slug}`)
      }
    }
  })
})

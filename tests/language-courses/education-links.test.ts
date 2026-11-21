import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import EducationIndexPage from '@/app/education/page'
import { CourseHome } from '@/components/language-course/course-home'
import { chapterLinkForReference } from '@/components/language-course/passage-link'
import { LANGUAGE_COURSES, lessonPath } from '@/lib/language-courses'
import { STATIC_ROUTES } from '@/lib/seo/sitemap-sources'

/**
 * Every lesson the sitemap advertises must be reachable from the education
 * section by real `<a href>` links.
 *
 * Before 2026-11-21 the course home rendered only the selected stage, and each
 * chapter linked only its first lesson: `/education/aramaic` exposed 12 of its
 * 536 lessons, so 524 were only in the sitemap. These tests render the real
 * components and assert the whole corpus is present in the server HTML, not
 * merely reachable after a client-side expansion.
 */

function renderedLinks(html: string): string[] {
  return [...html.matchAll(/href="([^"]+)"/g)].map((match) => match[1])
}

describe('education section navigation', () => {
  it('the index advertises every course home', () => {
    const links = renderedLinks(renderToStaticMarkup(createElement(EducationIndexPage)))

    for (const course of LANGUAGE_COURSES) {
      expect(links, course.id).toContain(lessonPath(course.id))
    }
  })

  it('the sitemap advertises the education index', () => {
    expect(STATIC_ROUTES.map((route) => route.path)).toContain('/education')
  })

  it.each(LANGUAGE_COURSES)('$id: the course home links every one of its lessons', (course) => {
    const links = new Set(renderedLinks(renderToStaticMarkup(createElement(CourseHome, { course }))))

    const missing = course.lessons
      .map((lesson) => lessonPath(course.id, lesson.slug))
      .filter((href) => !links.has(href))

    expect(missing).toEqual([])
  })
})

describe('lesson passage links', () => {
  it('links a cited chapter to its passage page', () => {
    expect(chapterLinkForReference('Daniel 2:4')).toEqual({
      href: '/read/daniel/2',
      label: 'Daniel 2',
    })
    expect(chapterLinkForReference('1 John 1:1–4')).toEqual({
      href: '/read/1-john/1',
      label: '1 John 1',
    })
    expect(chapterLinkForReference('Psalms 30')).toEqual({
      href: '/read/psalms/30',
      label: 'Psalms 30',
    })
  })

  it('accepts the Song of Solomon spelling for the canon Song of Songs', () => {
    expect(chapterLinkForReference('Song of Solomon 2:1')?.href).toBe('/read/song-of-songs/2')
  })

  it('does not invent a passage for an unparseable or out-of-canon reference', () => {
    expect(chapterLinkForReference(undefined)).toBeNull()
    expect(chapterLinkForReference('the opening verses')).toBeNull()
    expect(chapterLinkForReference('Genesis 51:1')).toBeNull()
  })
})

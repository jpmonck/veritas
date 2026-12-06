import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import EducationIndexPage from '@/app/education/page'
import { CourseHome } from '@/components/language-course/course-home'
import { LessonView } from '@/components/language-course/lesson-view'
import { chapterLinkForReference } from '@/components/language-course/passage-link'
import { LANGUAGE_COURSES, lessonPath, stagePath } from '@/lib/language-courses'
import { stageElementId } from '@/lib/language-courses/stage-hash'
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

describe('education query strings', () => {
  /**
   * A stage is a section of the course page, and the reader link is a selection
   * on `/word/read`; before 2026-12-06 both were rendered as `<a href>` with a
   * query, which put 24,819 crawlable URLs in the 3,101 education pages the
   * sitemap advertises. These are the two families, asserted on the real
   * server HTML rather than on the source, because both were built by helpers.
   */
  it('stagePath addresses the course page by fragment, not by query', () => {
    expect(stagePath('greek', 'reader')).toBe('/education/greek#stage-reader')
  })

  it('a stage fragment names the stage element, not the tail of its prefix', () => {
    // `#stage-syntax` names the element id `stage-syntax`; stripping the whole
    // `#stage-` prefix asked for `syntax` and opened nothing.
    expect(stageElementId('#stage-syntax')).toBe('stage-syntax')
    expect(stageElementId('#stage-reader')).toBe('stage-reader')
    expect(stageElementId('#main-content')).toBeNull()
    expect(stageElementId('')).toBeNull()
  })

  it('the course home emits no query-bearing href', () => {
    for (const course of LANGUAGE_COURSES) {
      const hrefs = renderedLinks(renderToStaticMarkup(createElement(CourseHome, { course })))
      expect(hrefs.filter((href) => href.includes('?')), course.id).toEqual([])
    }
  })

  it('a lesson page emits no query-bearing href', () => {
    for (const course of LANGUAGE_COURSES) {
      const alphabet = course.lessons.find((lesson) => lesson.letters !== undefined)
      const withPassage = course.lessons.filter((lesson) => lesson.passage).slice(0, 3)
      const withSteps = course.lessons.filter((lesson) => lesson.steps?.length).slice(0, 2)
      const sample = [alphabet, ...withPassage, ...withSteps].filter(
        (lesson): lesson is NonNullable<typeof lesson> => lesson !== undefined,
      )
      for (const lesson of sample) {
        const html = renderToStaticMarkup(createElement(LessonView, { course, slug: lesson.slug }))
        expect(renderedLinks(html).filter((href) => href.includes('?')), `${course.id}/${lesson.slug}`).toEqual([])
      }
    }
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

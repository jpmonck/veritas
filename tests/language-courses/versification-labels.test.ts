import { describe, expect, it } from 'vitest'
import { LANGUAGE_COURSES } from '@/lib/language-courses'
import type { CourseLesson } from '@/lib/language-courses/types'
import { chapterForLesson, lessonChapters } from '@/lib/language-courses/chapters'
import { greekCourse } from '@/lib/language-courses/greek'
import { parseReference, stripParentheticals, type ReferencePart } from '../../scripts/lib/scripture-reference'
import { hebrewToEnglishVerse } from '@/lib/bible/hebrew-versification'
import { greekToEnglishVerse } from '@/lib/bible/greek-versification'

/**
 * A course reference is what the reader sees above the passage and what the
 * fidelity gate parses. Where an edition prints a passage at a different verse
 * number, the label must name the numbering rather than pick one silently:
 * a bare `Romans 16:25–27` is true in KJV/ESV/NRSV but points at a footnote in
 * WEB, the app's canonical text. The parenthetical is the disclosure, and it
 * must not disturb chapter grouping or reference parsing.
 */
describe('lesson references that name more than one versification', () => {
  const lesson = greekCourse.lessons.find((entry) => entry.slug === 'corpus-romans-glory')
  const chapters = lessonChapters(greekCourse.lessons)

  it('keeps the Romans doxology lesson addressable', () => {
    expect(lesson).toBeDefined()
    expect(lesson?.passage?.reference).toContain('Romans 16:25–27')
  })

  it('names WEB’s placement so a WEB reader is not pointed at a footnote', () => {
    expect(lesson?.passage?.reference).toContain('WEB: 14:24–26')
  })

  it('still parses as the traditional citation once the parenthetical is stripped', () => {
    const [part] = parseReference(lesson!.passage!.reference)
    expect(part.book).toBe('Romans')
    expect(part.chapter).toBe(16)
    expect(part.verses).toEqual([25, 26, 27])
  })

  it('still groups under Romans 16, where the link and the Greek text sit', () => {
    expect(chapterForLesson(chapters, 'corpus-romans-glory')?.id).toBe('romans-16')
    expect(lesson?.passage?.href).toContain('chapter=16')
  })
})

/**
 * The reader link opens a book and a chapter, not a verse
 * (`app/word/read/page.tsx`), so the chapter in `passage.href` is the whole
 * navigation decision. A lesson that labels a verse in Hebrew/MT, Aramaic,
 * LXX, or Vulgate numbering must still link to the English chapter that
 * prints it.
 *
 * `labelNumbering` reads the leading token of the parenthetical, so
 * `(MT; English 4:1)` means the label is MT and `(English; MT 3:31–33)` means
 * it is English. `(WEB: 14:24–26)` names an edition other than the link's
 * translation and so describes the alternative, not the label.
 */
type Numbering = 'source' | 'as-written'

function hrefOf(lesson: CourseLesson): { book: string; chapter: number } | null {
  const query = lesson.passage?.href?.split('?')[1]
  if (!query) return null
  const params = new URLSearchParams(query)
  const book = params.get('book')
  const chapter = params.get('chapter')
  if (!book || !chapter || !/^\d+$/.test(chapter)) return null
  return { book, chapter: Number(chapter) }
}

function labelNumbering(reference: string, courseId: string): Numbering {
  // Latin labels are Vulgate numbers and the link is a VUL chapter, so the
  // label already names the chapter the reader opens.
  if (courseId === 'latin') return 'as-written'
  const parenthetical = reference.match(/\(([^)]*)\)/)?.[1]?.trim() ?? ''
  // `(MT; …)` and `(LXX; …)` declare the label's own numbering. A bare
  // `(English 6:53)` is a placement note for a TAGNT label, and `(WEB: …)`
  // names an edition other than the link's translation; neither changes the
  // reading of the label, which stays in the source numbering.
  if (/^(MT|LXX)\b/.test(parenthetical)) return 'source'
  // `(English; MT 3:31–33)` declares that the label itself is English.
  if (/^English\s*;/.test(parenthetical)) return 'as-written'
  if (/^(WEB|KJV|NRSV|ESV|VUL)\b/i.test(parenthetical)) return 'as-written'
  // Hebrew and Aramaic lessons teach the source text, so an undisclosed label
  // is in MT numbering. Greek labels are TAGNT, which the map carries back to
  // the translation's numbering.
  return 'source'
}

/** Swete LXX Jonah: 2:1 is the fish, which English prints at 1:17. */
function lxxJonahChapter(chapter: number, verse: number): number {
  return chapter === 2 && verse === 1 ? 1 : chapter
}

function englishChapter(courseId: string, part: ReferencePart, verse: number): number {
  if (courseId === 'greek') {
    if (part.book === 'Jonah') return lxxJonahChapter(part.chapter, verse)
    return greekToEnglishVerse(part.book, part.chapter, verse).chapter
  }
  return hebrewToEnglishVerse(part.book, part.chapter, verse).chapter
}

/** Chapters a citation excuses, under the numbering its label declares. */
function acceptableChapters(courseId: string, reference: string, part: ReferencePart): number[] {
  const chapters = new Set<number>()
  if (labelNumbering(reference, courseId) === 'as-written') {
    chapters.add(part.chapter)
    if (part.through) chapters.add(part.through.chapter)
    return [...chapters]
  }
  for (const verse of part.verses ?? [1]) chapters.add(englishChapter(courseId, part, verse))
  if (part.through) {
    for (let verse = 1; verse <= part.through.verse; verse += 1) {
      chapters.add(englishChapter(courseId, { ...part, chapter: part.through.chapter }, verse))
    }
  }
  return [...chapters]
}

describe('every passage.href opens the chapter its reference names', () => {
  it.each(LANGUAGE_COURSES)('$id: references parse and the link names one of their chapters', (course) => {    const failures: string[] = []
    for (const lesson of course.lessons) {
      const href = hrefOf(lesson)
      const reference = lesson.passage?.reference
      if (!href) continue
      if (!reference) {
        failures.push(`${lesson.slug}: passage.href with no passage.reference`)
        continue
      }
      const parts = parseReference(reference)
      if (!parts.length) {
        // `Psalms 22, 50, 129 (Vulgate)` lists whole chapters and the shared
        // parser only accepts one. Accept any of the listed chapters.
        const match = stripParentheticals(reference).match(
          /^((?:[1-3]\s*)?[A-Za-z][A-Za-z. ]*?)\s+([\d,\s]+)$/,
        )
        const listed = match ? match[2].split(',').map((n) => Number(n.trim())) : []
        if (!listed.includes(href.chapter)) {
          failures.push(
            `${lesson.slug}: cannot parse '${reference}' and href chapter ${href.chapter} is not in ${listed.join(',') || '[]'}`,
          )
        }
        continue
      }
      const sameBook = parts.filter((part) => part.book === href.book)
      if (!sameBook.length) {
        failures.push(`${lesson.slug}: href book ${href.book} is not cited in '${reference}'`)
        continue
      }
      const allowed = new Set<number>()
      for (const part of sameBook) {
        for (const chapter of acceptableChapters(course.id, reference, part)) allowed.add(chapter)
      }
      if (!allowed.has(href.chapter)) {
        failures.push(
          `${lesson.slug}: '${reference}' names chapter ${sameBook.map((p) => p.chapter).join('/')}, ` +
            `which the link translation prints in chapter ${[...allowed].sort((a, b) => a - b).join('/')}, ` +
            `but href=${href.book} ${href.chapter}`,
        )
      }
    }
    expect(failures).toEqual([])
  })
})

/**
 * The two defect classes this guard exists for, pinned directly so a future
 * change to the maps cannot quietly widen the accepted chapters.
 */
describe('the wrong-chapter links this guard was written for', () => {
  const lesson = (courseId: string, slug: string) =>
    LANGUAGE_COURSES.find((course) => course.id === courseId)?.lessons.find((entry) => entry.slug === slug)

  it('reads a bare Jonah 2:1 label as MT and allows only English chapter 1', () => {
    const part = parseReference('Jonah 2:1 (MT; English 1:17)')[0]
    expect(acceptableChapters('hebrew', 'Jonah 2:1 (MT; English 1:17)', part)).toEqual([1])
    expect(lesson('hebrew', 'a-great-fish')?.passage?.href).toContain('chapter=1')
  })

  it('reads a bare Daniel 3:31 label as MT and allows only English chapter 4', () => {
    const part = parseReference('Daniel 3:31 (MT; English 4:1)')[0]
    expect(acceptableChapters('aramaic', 'Daniel 3:31 (MT; English 4:1)', part)).toEqual([4])
    expect(lesson('aramaic', 'cor-more4-daniel-3-31')?.passage?.href).toContain('chapter=4')
  })

  it('keeps English-numbered Daniel labels on the chapter that prints them', () => {
    expect(lesson('aramaic', 'exe-a-son-of-years')?.passage?.href).toContain('chapter=5')
    expect(lesson('aramaic', 'exe-more-peace-abound')?.passage?.href).toContain('chapter=4')
  })

  it('opens English Jonah 1 for the LXX fish at Jonah 2:1', () => {
    expect(lesson('greek', 'corpus-commanded-in-the-dative')?.passage?.href).toContain('chapter=1')
  })
})

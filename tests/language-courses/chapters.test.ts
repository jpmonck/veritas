import { describe, expect, it } from 'vitest'
import {
  chapterForLesson,
  firstOpenStage,
  lessonChapters,
  lessonStageId,
  lessonsForStage,
  stageHasReadyLessons,
} from '@/lib/language-courses/chapters'
import type { CourseLesson } from '@/lib/language-courses/types'

function lesson(slug: string, overrides: Partial<CourseLesson> = {}): CourseLesson {
  return {
    slug,
    title: `Lesson ${slug}`,
    aim: '',
    practices: [],
    status: 'ready',
    ...overrides,
  }
}

describe('lessonChapters', () => {
  it('groups lessons by the chapter in their passage reference', () => {
    const chapters = lessonChapters([
      lesson('a', { passage: { reference: 'John 1:1', href: '/word/read?book=John&chapter=1' } }),
      lesson('b', { passage: { reference: 'John 1:14', href: '/word/read?book=John&chapter=1' } }),
      lesson('c', { passage: { reference: 'John 2:1', href: '/word/read?book=John&chapter=2' } }),
    ])

    expect(chapters.map((chapter) => chapter.id)).toEqual(['john-1', 'john-2'])
    expect(chapters[0]?.lessons.map((entry) => entry.slug)).toEqual(['a', 'b'])
    expect(chapters[1]?.lessons.map((entry) => entry.slug)).toEqual(['c'])
    expect(chapters.map((chapter) => chapter.title)).toEqual(['John 1', 'John 2'])
  })

  it('falls back to the reader href when a lesson has no reference', () => {
    const chapters = lessonChapters([
      lesson('a', {
        passage: { reference: '', href: '/word/read?book=Romans&chapter=8&translation=ESV' },
      }),
    ])

    expect(chapters).toHaveLength(1)
    expect(chapters[0]?.id).toBe('romans-8')
    expect(chapters[0]?.title).toBe('Romans 8')
  })

  it('prefers a usable reference over the href', () => {
    const chapters = lessonChapters([
      lesson('a', {
        passage: { reference: 'John 1:1', href: '/word/read?book=Genesis&chapter=2' },
      }),
    ])

    expect(chapters[0]?.id).toBe('john-1')
  })

  it('names a leading run without a passage "Start"', () => {
    const chapters = lessonChapters([
      lesson('alphabet'),
      lesson('sounds'),
      lesson('john', { passage: { reference: 'John 1:1', href: '' } }),
    ])

    expect(chapters[0]).toMatchObject({ id: 'start', title: 'Start' })
    expect(chapters[0]?.lessons.map((entry) => entry.slug)).toEqual(['alphabet', 'sounds'])
    expect(chapters[1]?.id).toBe('john-1')
  })

  it('names a later run without a passage for its first lesson, in place', () => {
    const chapters = lessonChapters([
      lesson('intro'),
      lesson('john', { passage: { reference: 'John 1:1', href: '' } }),
      lesson('review'),
      lesson('romans', { passage: { reference: 'Romans 8:1', href: '' } }),
    ])

    expect(chapters.map((chapter) => chapter.id)).toEqual([
      'start',
      'john-1',
      'lesson-review',
      'romans-8',
    ])
    expect(chapters[2]).toMatchObject({ id: 'lesson-review', title: 'Lesson review' })
    expect(chapters[2]?.lessons.map((entry) => entry.slug)).toEqual(['review'])
  })

  it('merges non-adjacent lessons from the same chapter without reordering', () => {
    const chapters = lessonChapters([
      lesson('a', { passage: { reference: 'John 1:1', href: '' } }),
      lesson('b', { passage: { reference: 'John 2:1', href: '' } }),
      lesson('c', { passage: { reference: 'John 1:14', href: '' } }),
    ])

    expect(chapters.map((chapter) => chapter.id)).toEqual(['john-1', 'john-2'])
    expect(chapters[0]?.lessons.map((entry) => entry.slug)).toEqual(['a', 'c'])
  })

  it('rejects references with no book letters or hrefs without a numeric chapter', () => {
    const chapters = lessonChapters([
      lesson('numbers-only', { passage: { reference: '1:1', href: '' } }),
      lesson('no-chapter', { passage: { reference: 'John', href: '' } }),
      lesson('bad-href', { passage: { reference: '', href: '/word/read?book=John&chapter=one' } }),
      lesson('no-query', { passage: { reference: '', href: '/word/read' } }),
    ])

    expect(chapters).toHaveLength(1)
    expect(chapters[0]).toMatchObject({ id: 'start', title: 'Start' })
    expect(chapters[0]?.lessons).toHaveLength(4)
  })

  it('returns no chapters for no lessons', () => {
    expect(lessonChapters([])).toEqual([])
  })
})

describe('chapterForLesson', () => {
  it('finds the chapter that owns a slug', () => {
    const chapters = lessonChapters([
      lesson('a', { passage: { reference: 'John 1:1', href: '' } }),
      lesson('b', { passage: { reference: 'John 2:1', href: '' } }),
    ])

    expect(chapterForLesson(chapters, 'b')?.id).toBe('john-2')
    expect(chapterForLesson(chapters, 'missing')).toBeUndefined()
  })
})

describe('stage helpers', () => {
  it('defaults a lesson with no stage to the reader', () => {
    expect(lessonStageId(lesson('a'))).toBe('reader')
    expect(lessonStageId(lesson('a', { stageId: 'syntax' }))).toBe('syntax')
  })

  it('filters lessons for one stage', () => {
    const lessons = [lesson('a'), lesson('b', { stageId: 'syntax' }), lesson('c')]
    expect(lessonsForStage(lessons, 'reader').map((entry) => entry.slug)).toEqual(['a', 'c'])
    expect(lessonsForStage(lessons, 'syntax').map((entry) => entry.slug)).toEqual(['b'])
  })

  it('opens a stage exactly when it holds a ready lesson', () => {
    const notReady = { ...lesson('b'), status: 'outlined' } as unknown as CourseLesson
    const lessons = [lesson('a'), notReady]

    expect(stageHasReadyLessons(lessons, 'reader')).toBe(true)
    expect(stageHasReadyLessons([notReady], 'reader')).toBe(false)
    expect(stageHasReadyLessons([lesson('c', { stageId: 'syntax' })], 'reader')).toBe(false)
    expect(stageHasReadyLessons([lesson('c', { stageId: 'syntax' })], 'syntax')).toBe(true)
  })

  it('returns the first stage in ladder order that is open', () => {
    const stages = [{ id: 'reader' }, { id: 'syntax' }, { id: 'exegesis' }]
    const lessons = [
      lesson('a', { stageId: 'syntax' }),
      lesson('b', { stageId: 'exegesis' }),
    ]

    expect(firstOpenStage(stages, lessons)).toEqual({ id: 'syntax' })
    expect(firstOpenStage(stages, [])).toBeUndefined()
  })
})

export const COURSE_IDS = ['greek', 'hebrew', 'aramaic', 'latin'] as const

export type CourseId = (typeof COURSE_IDS)[number]
export type ScriptDirection = 'ltr' | 'rtl'
export type ScriptFace = 'greek' | 'hebrew' | 'latin'
export type LessonStatus = 'ready' | 'outlined'

export interface CourseLetter {
  id: string
  glyph: string
  forms: string
  name: string
  sound: string
  note?: string
  example: string
  exampleSound: string
  exampleGloss: string
}

export interface ReadingWord {
  form: string
  sound: string
  gloss: string
}

export interface CourseOpening {
  script: string
  sound: string
  gloss: string
  reference: string
  href: string
  words: ReadingWord[]
}

export interface LessonPassage {
  reference: string
  href: string
}

export interface CourseLesson {
  slug: string
  title: string
  aim: string
  practices: string[]
  passage?: LessonPassage
  status: LessonStatus
  letters?: CourseLetter[]
  notes?: { title: string; body: string }[]
}

export interface LanguageCourse {
  id: CourseId
  name: string
  description: string
  direction: ScriptDirection
  script: ScriptFace
  opening: CourseOpening
  lessons: CourseLesson[]
}

export function outlinedLesson(
  slug: string,
  title: string,
  aim: string,
  practices: string[],
  passage?: LessonPassage,
): CourseLesson {
  return { slug, title, aim, practices, passage, status: 'outlined' }
}

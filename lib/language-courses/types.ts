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

export interface LessonLine {
  form: string
  sound: string
  gloss: string
  note?: string
  href?: string
}

export interface LessonStep {
  title: string
  body: string
  lines?: LessonLine[]
}

export interface LessonCheck {
  prompt: string
  answer: string
}

/**
 * A stage of the curriculum ladder. Whether a stage is open is never stored
 * here: it is derived from the lessons (`stageHasReadyLessons`), so a stage
 * cannot claim to be available while its lessons are missing, or vice versa.
 */
export interface CourseStage {
  id: string
  title: string
  college: string
  promise: string
  corpus: string
  gate?: string
}

export interface CourseLesson {
  slug: string
  title: string
  aim: string
  practices: string[]
  passage?: LessonPassage
  status: LessonStatus
  /** Which ladder stage this lesson belongs to. Omitted lessons are Reader. */
  stageId?: string
  letters?: CourseLetter[]
  /**
   * Why this lesson argues from the lessons before it instead of citing one
   * passage. A lesson carrying this may omit `passage` and `steps[].lines`;
   * the reason is required so the exemption is always an argument, never a
   * silent skip past `npm run check:fidelity`.
   */
  synthesis?: string
  notes?: { title: string; body: string }[]
  steps?: LessonStep[]
  checks?: LessonCheck[]
}

export interface LanguageCourse {
  id: CourseId
  name: string
  description: string
  direction: ScriptDirection
  script: ScriptFace
  opening: CourseOpening
  pathNote?: string
  stages: CourseStage[]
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

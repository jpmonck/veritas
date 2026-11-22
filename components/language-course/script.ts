import type { CourseId, ScriptFace } from '@/lib/language-courses'
import { scriptProps, type OriginalLanguageProps } from '@/lib/script-language'

export function scriptClass(script: ScriptFace): string {
  if (script === 'hebrew') return 'font-[family-name:var(--font-hebrew)]'
  return 'font-[family-name:var(--font-script)]'
}

/**
 * The language tag for a lesson's original-language text.
 *
 * The face is not the language: Aramaic is written in the Hebrew square script
 * and shares its font, but a screen reader must be told `arc` rather than `he`
 * or it will read the Aramaic course's words as Hebrew. The course id is what
 * distinguishes them, so the tag comes from `course.id` and never from the
 * font face.
 */
export function scriptLang(courseId: CourseId): OriginalLanguageProps {
  return scriptProps(courseId)
}

import type { ScriptFace } from '@/lib/language-courses'

export function scriptClass(script: ScriptFace): string {
  if (script === 'hebrew') return 'font-[family-name:var(--font-hebrew)]'
  return 'font-[family-name:var(--font-script)]'
}

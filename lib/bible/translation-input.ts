/**
 * Validation for the translate surface's two entry points.
 *
 * The primary entry point is a stored reference. Free text exists so the
 * feature is useful for the MODERN languages, and it is deliberately fenced:
 *
 * - it accepts only the modern user languages (en, zh-Hant, zh-Hans, fr, es);
 * - it refuses a declared ancient source language (Hebrew, Aramaic, Greek,
 *   Latin), because "translate this Hebrew I typed" has no attested text behind
 *   it and would turn a language model into a claim about Scripture;
 * - it refuses text that is actually written in a scriptural script, even when
 *   the caller declares a modern source language. The script check is what stops
 *   `sourceLanguage: "en"` from smuggling Hebrew through.
 */
import {
  TRANSLATE_TARGET_LANGUAGES,
  normalizeTargetLanguage,
  type TranslateTargetLanguage,
} from './translation-targets'

export const FREE_TEXT_MAX_CHARS = 2000

const ANCIENT_SOURCE_NAMES = new Set([
  'hebrew',
  'hbo',
  'hbs',
  'aramaic',
  'arc',
  'greek',
  'grc',
  'koine',
  'latin',
  'la',
])

/** Hebrew/Aramaic square script, Greek and Coptic, Greek Extended. */
const ANCIENT_SCRIPTS: Array<{ name: string; pattern: RegExp }> = [
  { name: 'Hebrew or Aramaic', pattern: /[\u0590-\u05FF\uFB1D-\uFB4F]/ },
  { name: 'Greek', pattern: /[\u0370-\u03FF\u1F00-\u1FFF]/ },
]

export function ancientScriptIn(text: string): string | null {
  for (const script of ANCIENT_SCRIPTS) {
    if (script.pattern.test(text)) return script.name
  }
  return null
}

export type FreeTextRequest =
  | {
      ok: true
      text: string
      sourceLanguage: TranslateTargetLanguage
      targetLanguage: TranslateTargetLanguage
    }
  | { ok: false; status: number; reason: string }

export function validateFreeTextRequest(input: {
  text?: unknown
  sourceLanguage?: unknown
  targetLanguage?: unknown
}): FreeTextRequest {
  const text = typeof input.text === 'string' ? input.text.trim() : ''
  if (!text) {
    return { ok: false, status: 400, reason: 'Enter some text to translate.' }
  }
  if (text.length > FREE_TEXT_MAX_CHARS) {
    return {
      ok: false,
      status: 400,
      reason: `Free text is limited to ${FREE_TEXT_MAX_CHARS} characters.`,
    }
  }

  const declaredSource =
    typeof input.sourceLanguage === 'string' ? input.sourceLanguage.trim().toLowerCase() : ''
  if (declaredSource && ANCIENT_SOURCE_NAMES.has(declaredSource)) {
    return {
      ok: false,
      status: 400,
      reason:
        'Free text cannot be translated from Hebrew, Aramaic, Greek or Latin. ' +
        'Use a verse reference: the source text must be the stored, attested text, not a typed string.',
    }
  }

  const script = ancientScriptIn(text)
  if (script) {
    return {
      ok: false,
      status: 400,
      reason:
        `This text is written in ${script}. Machine output is never presented as Scripture. ` +
        'Use a verse reference so the translation is grounded in the stored text and its lexicon.',
    }
  }

  const sourceLanguage = normalizeTargetLanguage(declaredSource)
  if (!sourceLanguage) {
    return {
      ok: false,
      status: 400,
      reason: `The source language must be one of: ${TRANSLATE_TARGET_LANGUAGES.join(', ')}.`,
    }
  }

  const targetLanguage = normalizeTargetLanguage(
    typeof input.targetLanguage === 'string' ? input.targetLanguage : '',
  )
  if (!targetLanguage) {
    return {
      ok: false,
      status: 400,
      reason: `The target language must be one of: ${TRANSLATE_TARGET_LANGUAGES.join(', ')}.`,
    }
  }

  if (sourceLanguage === targetLanguage) {
    return {
      ok: false,
      status: 400,
      reason: 'The source and target languages are the same.',
    }
  }

  return { ok: true, text, sourceLanguage, targetLanguage }
}

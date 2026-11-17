/**
 * Interpretation of a raw model response for the AIV translation route.
 *
 * The route asks `deepseek-chat` for one JSON object and displays only its
 * `translation` field as Scripture. The previous interpreter returned the
 * cleaned whole response as the translation when parsing failed, so a model
 * that answered in prose had that prose cached and served as a verse. The
 * verifier's display check catches a JSON echo (`lib/verification/verify.ts`),
 * but not an English essay, so interpretation has to refuse: a translation
 * exists only when a parsed object actually carried one. Callers fail closed on
 * a missing translation; they never substitute the raw content.
 */

export class AiResponseFormatError extends Error {
  constructor(message = 'Unable to parse AI JSON response') {
    super(message)
    this.name = 'AiResponseFormatError'
  }
}

/**
 * The model stopped at its output-token limit, so the reply is incomplete.
 *
 * This is a subclass so every existing fail-closed path still treats it as a
 * non-answer, but the route can name truncation in its error envelope instead
 * of reporting the `JSON.parse` failure the missing tail causes. A truncated
 * reply is not malformed output: the same prompt with a larger budget can
 * succeed, which the route tries once before raising this.
 */
export class AiResponseTruncatedError extends AiResponseFormatError {
  constructor(maxTokens: number) {
    super(
      `AI response was truncated at the ${maxTokens}-token output limit (finish_reason: "length"); the reply is incomplete, not malformed`,
    )
    this.name = 'AiResponseTruncatedError'
  }
}

export interface AiInterpretation {
  /** The parsed object, present only when it carried a usable translation. */
  parsed: Record<string, unknown> | null
  /** The verse translation, or null when the model did not supply one. */
  translation: string | null
  rawContent: string
  error?: AiResponseFormatError
}

function nonEmptyString(value: unknown): string | null {
  return typeof value === 'string' && value.trim().length > 0 ? value.trim() : null
}

/**
 * Read the translation field. `translation` is what the prompt asks for; `text`
 * is accepted because the route's `normalizeTranslationPayload` already treats
 * it as an alias, and a JSON object carrying either is an answer in the
 * requested shape rather than prose. The nested `{ translation: { translation |
 * text } }` form is accepted for the same reason.
 */
function readTranslation(parsed: Record<string, unknown>): string | null {
  const direct = nonEmptyString(parsed.translation)
  if (direct) return direct
  const text = nonEmptyString(parsed.text)
  if (text) return text
  const nested = parsed.translation
  if (nested && typeof nested === 'object' && !Array.isArray(nested)) {
    const record = nested as Record<string, unknown>
    return nonEmptyString(record.translation) ?? nonEmptyString(record.text)
  }
  return null
}

/**
 * Parse the model's reply, in the same three shapes the route has always
 * accepted (raw JSON, a fenced JSON block, the text between fences).
 *
 * A parseable object with no non-empty `translation` is treated as unparseable,
 * not as a partial success. The old code filled the field with the raw response
 * in that case, which is the same prose hazard wearing a JSON costume: the
 * reader would see the whole reply as the verse. There is also nothing
 * truthful to synthesize, since the remaining fields are commentary about the
 * verse, not the verse. Failing closed keeps one rule: the displayed
 * translation is always a field the model actually wrote.
 */
export function interpretAiResponse(content: string): AiInterpretation {
  const attempts: string[] = [content]

  const codeBlockMatch = content.match(/```(?:json)?\s*([\s\S]*?)\s*```/i)
  if (codeBlockMatch && codeBlockMatch[1]) {
    attempts.push(codeBlockMatch[1])
  }

  const fenceStripped = content.replace(/```(?:json)?/gi, '').replace(/```/g, '').trim()
  if (fenceStripped.length > 0) {
    attempts.push(fenceStripped)
  }

  let sawObjectWithoutTranslation = false

  for (const candidate of attempts) {
    let parsed: unknown
    try {
      parsed = JSON.parse(candidate)
    } catch {
      continue
    }
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) continue
    const record = parsed as Record<string, unknown>
    const translation = readTranslation(record)
    if (!translation) {
      // Keep trying the other candidate shapes: the raw reply may be a prose
      // preamble wrapping a fenced object that does carry a translation.
      sawObjectWithoutTranslation = true
      continue
    }
    return { parsed: record, translation, rawContent: content }
  }

  const error = new AiResponseFormatError(
    sawObjectWithoutTranslation
      ? 'AI response was JSON but had no non-empty translation field'
      : 'Unable to parse AI JSON response',
  )

  return { parsed: null, translation: null, rawContent: content, error }
}

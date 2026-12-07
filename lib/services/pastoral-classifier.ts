/**
 * The pastoral classifier: one short DeepSeek completion that names the distress
 * a reader's own message expresses, or says `none`.
 *
 * Why this exists. `lib/services/pastoral-index.ts` routes a distress question
 * to a curated set of verses, but its cue list is reader language and a finite
 * list, so a paraphrase outside it falls through to lexical retrieval (or to no
 * passage at all). The embedding arm that was built to close that class cannot
 * do it: measured 2026-12-04, the whole-corpus cosine distribution is inverted
 * for the purpose (`We are singing Psalm 23` tops out at 0.8369, above 13 of 14
 * distress paraphrases; controls median 0.7765 against distress 0.7592), so its
 * gate had to be a candidate-count proxy (a mentions sweep above 1,000 rows),
 * and it moved 2 of 15 residual paraphrases. A cosine score says how much of a
 * question's vocabulary Scripture also uses, not whether the reader is in
 * distress; deciding that needs a classifier. This is one, using the provider
 * the product already pays for (`DEEPSEEK_API_KEY`), and it adds no provider,
 * key or dependency.
 *
 * What it is not. It is not on the answer path's prose: its output is never
 * shown to the reader, never stored as prose, and never logged. It picks an
 * existing curated theme; the verses are read by the same
 * `readStoredVersesByReference` → edition re-read → `packTopicPassage` chain
 * the cue arm uses, so the verifier, the voice rules and `deltas === stored`
 * are untouched.
 *
 * Fail-open by design. No key, an empty message, a provider error, a timeout, a
 * malformed reply, an unknown label or `none` all return `null`, and the caller
 * keeps today's packet exactly. The arm is an improvement on a path that already
 * works, so it has no failure mode the reader can see.
 */
import type { PastoralTheme } from '@/lib/services/pastoral-index'
import { ALL_PASTORAL_THEMES } from '@/lib/services/pastoral-index'

const DEEPSEEK_URL = 'https://api.deepseek.com/chat/completions'
const DEEPSEEK_MODEL = 'deepseek-chat'

/**
 * The one-shot classifier's ceiling.
 *
 * Measured 2026-12-04 on the shipped prompt, one question per process, cold
 * cache, 20 calls: **p50 1,146 ms, p95 1,499 ms, max 1,505 ms**, completion
 * 18–31 tokens. An earlier run the same day measured 215–485 ms, so the
 * provider's latency for one short completion varies by an order of magnitude
 * and cannot be budgeted from one sample. 3,000 ms is twice the measured max
 * and four times inside the 12 s `PACKET_BUDGET_MS`, reached only after the
 * curated read, so a slow call can lengthen a distress packet but cannot fail
 * the turn: on expiry the call is abandoned and the lexical packet stands.
 * 1,500 ms was measured first and one of twenty calls hit it.
 */
export const CLASSIFIER_TIMEOUT_MS = 3_000

/**
 * The reply is one small JSON object plus a one-line reason. Measured replies
 * are 18–31 completion tokens; 80 is headroom that also bounds a runaway
 * provider, and it is deliberately not raised to "give the model room to think"
 * — thinking is what makes a classifier expensive and non-deterministic.
 */
export const CLASSIFIER_MAX_TOKENS = 80

/**
 * The 17 label ids, in the order the prompt lists them. They are exactly the
 * ids of `ALL_PASTORAL_THEMES` (the 16 cued themes plus the comfort fallback),
 * and `tests/services/pastoral-classifier.test.ts` fails if this list and the
 * theme data diverge, so a new theme cannot be silently unclassifiable.
 */
export const PASTORAL_CLASSIFIER_LABELS = [
  'abandonment',
  'grief',
  'despair',
  'fear-of-death',
  'guilt',
  'addiction',
  'loneliness',
  'marriage',
  'collapse',
  'panic',
  'anger',
  'unforgiveness',
  'illness',
  'poverty',
  'doubt',
  'sadness',
  'comfort',
] as const

export type PastoralClassifierLabel = (typeof PASTORAL_CLASSIFIER_LABELS)[number]

/**
 * The prompt. It is exported because the audit quotes it verbatim and because
 * the tests pin its load-bearing parts: the closed label list, the `none`
 * examples, and the rule that only the writer's own present distress gets a
 * theme.
 *
 * The `none` examples are the four classes the arm must refuse: a teaching
 * question about suffering, a question about someone else, a request about a
 * text or word, and a study or writing task. Each is a real question from the
 * pinned battery, not an invented adversarial string.
 */
export const PASTORAL_CLASSIFIER_PROMPT = `You classify one message for a Bible-reading app. Reply with exactly one JSON object and nothing else: {"theme":"<id>","reason":"<one short sentence>"}.

Choose exactly one id, or "none":
- abandonment: feeling abandoned by God
- grief: grief and loss
- despair: despair and hopelessness
- fear-of-death: fear of death
- guilt: guilt and shame
- addiction: addiction or slavery to a habit
- loneliness: loneliness
- marriage: a marriage under strain
- collapse: a life that feels like it is falling apart
- panic: panic and overwhelming anxiety
- anger: anger
- unforgiveness: an unforgiving heart
- illness: illness
- poverty: poverty and want
- doubt: doubt
- sadness: sadness and discouragement
- comfort: a heavy heart with no more specific theme

Answer "none" when the message is not the writer's own present distress. "none" includes an academic or teaching question about suffering ("Why does God allow suffering in the world?"), a question about someone else ("my friend is struggling"), a request about a text, passage or word ("We are singing Psalm 23"), a study or writing task ("I am writing an essay on Job"), a positive or neutral message ("I am grateful"), and a doctrinal question ("Can I lose my salvation?"). Only the writer's own present distress gets a theme.`

const LABEL_SET = new Set<string>(PASTORAL_CLASSIFIER_LABELS)

/**
 * True when the arm may run at all. The key is the only switch, exactly as
 * `semanticArmEnabled` is for the embedding arm: an operator who removes it
 * returns the topic path to its cue list and lexical plan with no other change.
 */
export function classifierArmEnabled(): boolean {
  return Boolean(process.env.DEEPSEEK_API_KEY)
}

/**
 * The `none` decision. It is distinct from `null` inside the module because a
 * decided `none` is worth caching (a negative control asked twice is settled
 * once) while an unusable reply is not.
 */
const NONE = 'none' as const

type ClassifierDecision = PastoralClassifierLabel | typeof NONE

function parseClassifierDecision(content: unknown): ClassifierDecision | null {
  if (typeof content !== 'string' || !content.trim()) return null
  const attempts: string[] = [content]
  const fenced = content.match(/```(?:json)?\s*([\s\S]*?)\s*```/i)
  if (fenced?.[1]) attempts.push(fenced[1])
  const stripped = content.replace(/```(?:json)?/gi, '').replace(/```/g, '').trim()
  if (stripped && stripped !== content) attempts.push(stripped)

  for (const candidate of attempts) {
    let parsed: unknown
    try {
      parsed = JSON.parse(candidate)
    } catch {
      continue
    }
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) continue
    const theme = (parsed as { theme?: unknown }).theme
    if (typeof theme !== 'string') continue
    const label = theme.trim().toLowerCase()
    if (label === NONE) return NONE
    if (LABEL_SET.has(label)) return label as PastoralClassifierLabel
    // A parseable object with an unknown label is not an answer. Keep trying
    // the other candidate shapes; a wrapper around a valid object is accepted.
  }
  return null
}

/**
 * Read the label out of a model reply, or `null`.
 *
 * Defensive on purpose: the reply may be the raw object, a fenced block, or a
 * fenced block wrapped in a sentence. An unknown label, a missing field, a
 * non-string, `none`, an empty reply and a JSON array all return `null` — the
 * caller cannot tell "the model said none" from "the model was unusable", and
 * that is correct: both mean today's packet.
 */
export function parseClassifierLabel(content: unknown): PastoralClassifierLabel | null {
  const decision = parseClassifierDecision(content)
  return decision === NONE ? null : decision
}

/** The curated theme a label names, or `null`. */
export function pastoralThemeForLabel(label: string | null): PastoralTheme | null {
  if (!label) return null
  return ALL_PASTORAL_THEMES.find((theme) => theme.id === label) ?? null
}

/** A question asked twice in one process (a retry, a battery) is classified once. */
const LABEL_CACHE_LIMIT = 256
const labelCache = new Map<string, ClassifierDecision>()

/**
 * Ask the classifier for one label, or return `null`.
 *
 * One request, one JSON object, `temperature: 0`, a tight token cap and a
 * bounded clock. Nothing here is reader-visible: no log line, no note, no
 * error string reaches an answer, and the question text is never written to a
 * log.
 */
export async function classifyPastoralLabel(
  question: string,
  timeoutMs: number = CLASSIFIER_TIMEOUT_MS,
): Promise<PastoralClassifierLabel | null> {
  const key = process.env.DEEPSEEK_API_KEY
  if (!key) return null
  const text = question.trim()
  if (!text) return null
  const cached = labelCache.get(text)
  if (cached) return cached === NONE ? null : cached

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    const response = await fetch(DEEPSEEK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
      body: JSON.stringify({
        model: DEEPSEEK_MODEL,
        temperature: 0,
        max_tokens: CLASSIFIER_MAX_TOKENS,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: PASTORAL_CLASSIFIER_PROMPT },
          { role: 'user', content: text },
        ],
      }),
      signal: controller.signal,
    })
    if (!response.ok) return null
    const payload = (await response.json()) as {
      choices?: Array<{ message?: { content?: unknown } }>
    }
    const decision = parseClassifierDecision(payload?.choices?.[0]?.message?.content)
    if (!decision) return null
    if (labelCache.size >= LABEL_CACHE_LIMIT) {
      const oldest = labelCache.keys().next().value
      if (typeof oldest === 'string') labelCache.delete(oldest)
    }
    labelCache.set(text, decision)
    return decision === NONE ? null : decision
  } catch {
    return null
  } finally {
    clearTimeout(timer)
  }
}

/**
 * The classifier's theme for a question, or `null`. The caller applies the
 * gate; this function only classifies.
 */
export async function classifyPastoralTheme(
  question: string,
  timeoutMs: number = CLASSIFIER_TIMEOUT_MS,
): Promise<PastoralTheme | null> {
  return pastoralThemeForLabel(await classifyPastoralLabel(question, timeoutMs))
}

/** Test seam: clear the per-process label cache. */
export function resetClassifierCache(): void {
  labelCache.clear()
}

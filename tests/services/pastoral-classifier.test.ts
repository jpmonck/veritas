/**
 * The classifier arm's provider side: one closed question, one label, and the
 * fail-open contract.
 *
 * What is pinned here is what a later edit could quietly break:
 *
 * 1. **Dormant without the key.** `classifierArmEnabled()` is false and
 *    `classifyPastoralLabel` returns `null` without touching the network, so a
 *    keyless deployment cannot pay a request for this arm.
 * 2. **One closed question.** The request is a `temperature: 0` JSON-mode
 *    completion capped at 80 tokens, and the prompt names every one of the 16
 *    theme ids plus `none`.
 * 3. **Fail-open.** A provider error, a timeout, an unknown label, a malformed
 *    payload and a `none` all return `null`, so the caller falls through to the
 *    lexical packet instead of emptying it.
 * 4. **The label is the theme id.** Every accepted label resolves to a real
 *    curated theme, and the reader never sees the label.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  CLASSIFIER_MAX_TOKENS,
  PASTORAL_CLASSIFIER_LABELS,
  PASTORAL_CLASSIFIER_PROMPT,
  classifyPastoralLabel,
  classifyPastoralTheme,
  classifierArmEnabled,
  parseClassifierLabel,
  pastoralThemeForLabel,
  resetClassifierCache,
} from '@/lib/services/pastoral-classifier'
import { ALL_PASTORAL_THEMES } from '@/lib/services/pastoral-index'

const reply = (content: unknown) =>
  new Response(JSON.stringify({ choices: [{ message: { content } }] }), { status: 200 })

beforeEach(() => {
  resetClassifierCache()
  delete process.env.DEEPSEEK_API_KEY
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('the dormant contract', () => {
  it('is off without the key and never calls the provider', async () => {
    const fetchSpy = vi.fn()
    vi.stubGlobal('fetch', fetchSpy)

    expect(classifierArmEnabled()).toBe(false)
    await expect(classifyPastoralLabel('I am up against a wall')).resolves.toBeNull()
    await expect(classifyPastoralTheme('I am up against a wall')).resolves.toBeNull()
    expect(fetchSpy).not.toHaveBeenCalled()
  })

  it('is on when the key is present', () => {
    process.env.DEEPSEEK_API_KEY = 'test-key'
    expect(classifierArmEnabled()).toBe(true)
  })
})

describe('the label parser', () => {
  it('accepts a bare JSON label', () => {
    expect(parseClassifierLabel('{"theme":"panic","reason":"A panic attack"}')).toBe('panic')
  })

  it('accepts a fenced JSON label', () => {
    expect(parseClassifierLabel('```json\n{"theme":"grief","reason":"A bereavement"}\n```')).toBe('grief')
  })

  it('treats "none" as no label', () => {
    expect(parseClassifierLabel('{"theme":"none","reason":"An academic question"}')).toBeNull()
  })

  it('rejects an unknown label, malformed JSON and a non-string payload', () => {
    expect(parseClassifierLabel('{"theme":"theodicy","reason":"Not a theme"}')).toBeNull()
    expect(parseClassifierLabel('panic')).toBeNull()
    expect(parseClassifierLabel('{"theme":42}')).toBeNull()
    expect(parseClassifierLabel(null)).toBeNull()
    expect(parseClassifierLabel('')).toBeNull()
  })

  it('rejects an out-of-range label that differs only by case handling in the wrong direction', () => {
    // The label is lower-cased before matching, so the corpus ids are the
    // vocabulary. An id that is not in it is a refusal, not a nearest guess.
    expect(parseClassifierLabel('{"theme":"Panic"}')).toBe('panic')
    expect(parseClassifierLabel('{"theme":"feardearth"}')).toBeNull()
  })
})

describe('the theme vocabulary', () => {
  it('names exactly the 17 curated theme ids', () => {
    expect([...PASTORAL_CLASSIFIER_LABELS].sort()).toEqual(
      ALL_PASTORAL_THEMES.map((theme) => theme.id).sort(),
    )
  })

  it('resolves every label to a real theme and nothing else', () => {
    for (const label of PASTORAL_CLASSIFIER_LABELS) {
      expect(pastoralThemeForLabel(label)?.id, label).toBe(label)
    }
    expect(pastoralThemeForLabel(null)).toBeNull()
  })

  it('asks for the 17 ids and none, with the none examples in the prompt', () => {
    for (const label of PASTORAL_CLASSIFIER_LABELS) {
      expect(PASTORAL_CLASSIFIER_PROMPT, label).toContain(label)
    }
    expect(PASTORAL_CLASSIFIER_PROMPT).toContain('"none"')
    expect(PASTORAL_CLASSIFIER_PROMPT).toContain('Why does God allow suffering in the world?')
    expect(PASTORAL_CLASSIFIER_PROMPT).toContain('my friend is struggling')
  })
})

describe('the completion', () => {
  beforeEach(() => {
    process.env.DEEPSEEK_API_KEY = 'test-key'
  })

  it('sends one JSON-mode completion at temperature zero and returns the label', async () => {
    const fetchSpy = vi.fn(async () => reply('{"theme":"despair","reason":"Hopelessness"}'))
    vi.stubGlobal('fetch', fetchSpy)

    await expect(classifyPastoralLabel('I am at the end of my tether')).resolves.toBe('despair')

    expect(fetchSpy).toHaveBeenCalledTimes(1)
    const [url, init] = fetchSpy.mock.calls[0] as unknown as [string, RequestInit]
    expect(url).toBe('https://api.deepseek.com/chat/completions')
    expect((init.headers as Record<string, string>).Authorization).toBe('Bearer test-key')
    const body = JSON.parse(String(init.body))
    expect(body.model).toBe('deepseek-chat')
    expect(body.temperature).toBe(0)
    expect(body.max_tokens).toBe(CLASSIFIER_MAX_TOKENS)
    expect(body.response_format).toEqual({ type: 'json_object' })
    expect(body.messages).toHaveLength(2)
    expect(body.messages[0].role).toBe('system')
    expect(body.messages[0].content).toBe(PASTORAL_CLASSIFIER_PROMPT)
    expect(body.messages[1]).toEqual({ role: 'user', content: 'I am at the end of my tether' })
  })

  it('caches a decided question', async () => {
    const fetchSpy = vi.fn(async () => reply('{"theme":"guilt","reason":"Shame"}'))
    vi.stubGlobal('fetch', fetchSpy)

    await expect(classifyPastoralLabel('I am ashamed of what I did')).resolves.toBe('guilt')
    await expect(classifyPastoralLabel('I am ashamed of what I did')).resolves.toBe('guilt')
    expect(fetchSpy).toHaveBeenCalledTimes(1)
  })

  it('returns null on a provider error, a malformed payload and a bad reply', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('nope', { status: 500 })))
    await expect(classifyPastoralLabel('I am done')).resolves.toBeNull()

    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({}), { status: 200 })))
    await expect(classifyPastoralLabel('I am through')).resolves.toBeNull()

    vi.stubGlobal('fetch', vi.fn(async () => reply('not json')))
    await expect(classifyPastoralLabel('I am finished')).resolves.toBeNull()

    vi.stubGlobal('fetch', vi.fn(async () => reply('{"theme":"theodicy"}')))
    await expect(classifyPastoralLabel('I am exhausted')).resolves.toBeNull()
  })

  it('returns null when the request throws', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => Promise.reject(new Error('network'))))
    await expect(classifyPastoralLabel('I am out of options')).resolves.toBeNull()
  })

  it('returns null when the call outlives its ceiling', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(
        (_url: string, init: RequestInit) =>
          new Promise((_resolve, reject) => {
            init.signal?.addEventListener('abort', () => reject(new Error('aborted')))
          }),
      ),
    )
    await expect(classifyPastoralLabel('I am suffocating', 20)).resolves.toBeNull()
  })

  it('caches a none as a none', async () => {
    const fetchSpy = vi.fn(async () => reply('{"theme":"none","reason":"A study question"}'))
    vi.stubGlobal('fetch', fetchSpy)

    await expect(classifyPastoralLabel('We are singing Psalm 23')).resolves.toBeNull()
    await expect(classifyPastoralLabel('We are singing Psalm 23')).resolves.toBeNull()
    expect(fetchSpy).toHaveBeenCalledTimes(1)
  })
})

/**
 * The translate box's honesty and cost contracts, as pure functions.
 *
 * The claims under test are the ones a reader or an abuse case depends on:
 * detection never over-claims a language, the input cap is a server value, the
 * cache key covers every input that changes the answer, and a citation can
 * never survive into the output.
 */
import { describe, expect, it } from 'vitest'
import {
  boxCacheKey,
  boxCharCount,
  boxNormalizedText,
  boxSourceDigest,
  buildBoxPrompt,
  stripVerseCitations,
  validateBoxRequest,
} from '@/lib/services/translate-box'
import { detectBoxScript, hasTranslatableLetters } from '@/lib/translate-box/detect'
import { isEchoTranslation } from '@/lib/translate-box/echo'
import { BOX_MAX_CHARS, BOX_TIMEOUT_MS } from '@/lib/translate-box/limits'
import {
  BOX_TARGET_LANGUAGES,
  boxLanguage,
  boxTargetOptions,
  normalizeBoxSource,
  normalizeBoxTarget,
} from '@/lib/translate-box/languages'

const HEBREW = 'בְּרֵאשִׁית בָּרָא אֱלֹהִים'
const ARAMAIC = 'בֵּאדַיִן דָּנִיֵּאל עָנֵה וְאָמַר'
const GREEK = 'Ἐν ἀρχῇ ἦν ὁ λόγος'
const LATIN = 'Au commencement, Dieu créa les cieux et la terre.'

describe('script detection refuses to over-claim', () => {
  it('reports Hebrew AND Aramaic for the square script, never one of them', () => {
    for (const text of [HEBREW, ARAMAIC]) {
      const detection = detectBoxScript(text)
      expect(detection.family).toBe('hebrew-aramaic')
      expect(detection.candidates).toEqual(['hebrew', 'aramaic'])
      expect(detection.ambiguous).toBe(true)
      expect(detection.langTag).toBe('und-Hebr')
      expect(detection.dir).toBe('rtl')
    }
  })

  it('reports Greek without claiming Koine over modern Greek', () => {
    const detection = detectBoxScript(GREEK)
    expect(detection.family).toBe('greek')
    expect(detection.candidates).toEqual(['greek'])
    expect(detection.langTag).toBe('el')
    expect(detection.labelKey).toBe('translate.box.detected.greek')
  })

  it('reports the Latin alphabet as a family, not a confident English label', () => {
    const detection = detectBoxScript(LATIN)
    expect(detection.family).toBe('latin-script')
    expect(detection.ambiguous).toBe(true)
    expect(detection.candidates).toEqual(['en', 'fr', 'es', 'latin'])
    expect(detection.langTag).toBe('und-Latn')
  })

  it('does not pick a Chinese variant from shared characters', () => {
    const detection = detectBoxScript('天地')
    expect(detection.family).toBe('chinese-ambiguous')
    expect(detection.ambiguous).toBe(true)
    expect(detection.langTag).toBe('und-Hani')
  })

  it('names a Chinese variant only with characters exclusive to that standard', () => {
    const traditional = detectBoxScript('這是一個問題')
    expect(traditional.family).toBe('chinese-traditional')
    expect(traditional.langTag).toBe('zh-Hant')
    expect(traditional.evidence.length).toBeGreaterThan(0)

    const simplified = detectBoxScript('这是一个问题')
    expect(simplified.family).toBe('chinese-simplified')
    expect(simplified.langTag).toBe('zh-Hans')
  })

  it('treats mixed standards in one string as ambiguous', () => {
    const detection = detectBoxScript('这是這')
    expect(detection.family).toBe('chinese-ambiguous')
    expect(detection.ambiguous).toBe(true)
  })

  it('separates Japanese from Chinese by kana', () => {
    expect(detectBoxScript('これは天地です').family).toBe('japanese')
  })

  it('separates Arabic script and mixed scripts', () => {
    expect(detectBoxScript('في البدء').family).toBe('arabic')
    expect(detectBoxScript(`${HEBREW} and the Word`).family).toBe('mixed')
  })

  it('reports no script for digits and refuses them as translatable', () => {
    expect(detectBoxScript('12345').family).toBe('none')
    expect(hasTranslatableLetters('12345')).toBe(false)
    expect(hasTranslatableLetters(HEBREW)).toBe(true)
    expect(hasTranslatableLetters('中文')).toBe(true)
  })
})

describe('request validation states the limit on the server', () => {
  it('rejects an over-length paste with the limit in the message', () => {
    const result = validateBoxRequest({
      text: 'a'.repeat(BOX_MAX_CHARS + 1),
      sourceLanguage: 'auto',
      targetLanguage: 'en',
    })
    expect(result.ok).toBe(false)
    if (result.ok) return
    expect(result.status).toBe(400)
    expect(result.code).toBe('too-long')
    expect(result.message).toContain('1,200')
    expect(result.extra).toMatchObject({ limit: BOX_MAX_CHARS, length: BOX_MAX_CHARS + 1 })
  })

  it('accepts exactly the limit and counts code points, not UTF-16 units', () => {
    const exact = validateBoxRequest({
      text: 'a'.repeat(BOX_MAX_CHARS),
      sourceLanguage: 'auto',
      targetLanguage: 'en',
    })
    expect(exact.ok).toBe(true)
    // 600 astral characters are 1,200 UTF-16 units but 600 code points.
    expect(boxCharCount('😀'.repeat(600))).toBe(600)
  })

  it('rejects empty and letterless input', () => {
    const empty = validateBoxRequest({ text: '   ', targetLanguage: 'en' })
    expect(empty.ok).toBe(false)
    if (!empty.ok) expect(empty.code).toBe('empty')

    const digits = validateBoxRequest({ text: '12345', targetLanguage: 'en' })
    expect(digits.ok).toBe(false)
    if (!digits.ok) expect(digits.code).toBe('no-letters')
  })

  it('refuses an unknown source and an unknown target', () => {
    const source = validateBoxRequest({ text: 'hello', sourceLanguage: 'klingon', targetLanguage: 'en' })
    expect(source.ok).toBe(false)
    if (!source.ok) expect(source.code).toBe('unknown-source')

    const target = validateBoxRequest({ text: 'hello', sourceLanguage: 'en', targetLanguage: 'klingon' })
    expect(target.ok).toBe(false)
    if (!target.ok) expect(target.code).toBe('unknown-target')
  })

  it('says translating INTO an ancient language is out of scope', () => {
    const result = validateBoxRequest({ text: 'hello', sourceLanguage: 'en', targetLanguage: 'hebrew' })
    expect(result.ok).toBe(false)
    if (result.ok) return
    expect(result.code).toBe('ancient-target')
    expect(result.message).toContain('out of scope')
  })

  it('refuses source === target', () => {
    const result = validateBoxRequest({ text: 'hello', sourceLanguage: 'en', targetLanguage: 'en' })
    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.code).toBe('same-language')
  })

  it('allows ancient sources, the reversal this box exists for', () => {
    const hebrew = validateBoxRequest({ text: HEBREW, sourceLanguage: 'hebrew', targetLanguage: 'en' })
    expect(hebrew.ok).toBe(true)
    if (hebrew.ok) expect(hebrew.sourceLanguage).toBe('hebrew')

    const greek = validateBoxRequest({ text: GREEK, sourceLanguage: 'greek', targetLanguage: 'zh-Hant' })
    expect(greek.ok).toBe(true)

    const latin = validateBoxRequest({ text: LATIN, sourceLanguage: 'latin', targetLanguage: 'fr' })
    expect(latin.ok).toBe(true)
  })

  it('defaults a missing source to auto rather than English', () => {
    const result = validateBoxRequest({ text: LATIN, targetLanguage: 'fr' })
    expect(result.ok).toBe(true)
    if (result.ok) expect(result.sourceLanguage).toBe('auto')
  })
})

describe('the cache key covers every input that changes the answer', () => {
  const base = {
    text: 'The Lord is my shepherd.',
    sourceLanguage: 'en' as const,
    targetLanguage: 'fr' as const,
  }

  it('is stable across whitespace and line wrapping', () => {
    const wrapped = { ...base, text: '  The Lord\nis  my\tshepherd.  ' }
    expect(boxCacheKey(wrapped)).toBe(boxCacheKey(base))
    expect(boxNormalizedText(wrapped.text)).toBe(base.text)
  })

  it('changes with the text, the source, and the target', () => {
    const key = boxCacheKey(base)
    expect(boxCacheKey({ ...base, text: 'The Lord is my shepherd!' })).not.toBe(key)
    expect(boxCacheKey({ ...base, sourceLanguage: 'auto' })).not.toBe(key)
    expect(boxCacheKey({ ...base, targetLanguage: 'es' })).not.toBe(key)
    expect(key).toMatch(/^box:[0-9a-f]{40}$/)
  })

  it('exposes a 32-hex digest of the source text for the row check', () => {
    expect(boxSourceDigest(base.text)).toMatch(/^[0-9a-f]{32}$/)
  })
})

describe('an echo is never presented as a translation', () => {
  it('recognises the reported case: the input handed back unchanged', () => {
    expect(isEchoTranslation('shedar mor', 'shedar mor')).toBe(true)
    expect(isEchoTranslation('mor', 'mor')).toBe(true)
  })

  it('treats case, pointing, punctuation and spacing as the same text', () => {
    expect(isEchoTranslation('shedar mor', 'Shedar  Mor.')).toBe(true)
    expect(isEchoTranslation('shedar mor', 'Shedar, mor')).toBe(true)
    expect(isEchoTranslation('בְּרֵאשִׁית בָּרָא', 'בראשית ברא')).toBe(true)
  })

  it('does not call a real translation an echo', () => {
    expect(isEchoTranslation('elohim shaddai', 'God Almighty')).toBe(false)
    expect(isEchoTranslation('shedar mor', 'shedar myrrh')).toBe(false)
    expect(isEchoTranslation('The Lord is my shepherd.', 'Le Seigneur est mon berger.')).toBe(
      false,
    )
    // A proper name may survive a translation without the text being unchanged.
    expect(isEchoTranslation('David', 'David, le roi')).toBe(false)
  })

  it('refuses to call an empty reply an echo', () => {
    expect(isEchoTranslation('mor', '')).toBe(false)
    expect(isEchoTranslation('', '')).toBe(false)
  })
})

describe('a citation can never survive into the output', () => {
  it('removes a book citation and counts it', () => {
    const result = stripVerseCitations('For God so loved the world. John 3:16')
    expect(result.removed).toBe(1)
    expect(result.text).toBe('For God so loved the world.')
    expect(result.text).not.toMatch(/\d{1,3}:\d{1,3}/)
  })

  it('removes a bare chapter:verse and a range', () => {
    const result = stripVerseCitations('In the beginning (Gen 1:1-2) the Word was.')
    expect(result.removed).toBeGreaterThanOrEqual(1)
    expect(result.text).not.toMatch(/\d{1,3}:\d{1,3}/)
  })

  it('leaves ordinary prose untouched and is idempotent', () => {
    const clean = 'Dominus regit me, et nihil mihi deerit.'
    expect(stripVerseCitations(clean)).toEqual({ text: clean, removed: 0 })
    const once = stripVerseCitations('See Revelation 21:4 for the promise.').text
    expect(stripVerseCitations(once)).toEqual({ text: once, removed: 0 })
  })
})

describe('the prompt is a plain translator, not a Scripture renderer', () => {
  it('forbids citations and editions, and asks for JSON only', () => {
    const prompt = buildBoxPrompt({
      text: LATIN,
      sourceLanguage: 'latin',
      targetLanguage: 'fr',
    })
    expect(prompt).toContain('Never add a chapter or verse reference')
    expect(prompt).toContain('Bible edition')
    expect(prompt).toContain('French')
    expect(prompt).toContain(LATIN)
    expect(prompt).toContain('{"translation": "..."}')
    expect(prompt).not.toContain('Strong')
    expect(prompt).not.toContain('gloss')
  })

  it('tells the model to identify an undeclared source itself', () => {
    const prompt = buildBoxPrompt({ text: LATIN, sourceLanguage: 'auto', targetLanguage: 'es' })
    expect(prompt).toContain('identify it yourself')
  })
})

describe('language catalogue', () => {
  it('keeps the five targets in step with a separate list of endonyms', () => {
    expect(boxTargetOptions().map((option) => option.code)).toEqual([...BOX_TARGET_LANGUAGES])
    expect(boxTargetOptions().map((option) => option.endonym)).toEqual([
      'English',
      '中文（繁體）',
      '中文（简体）',
      'Français',
      'Español',
    ])
    expect(boxLanguage('greek')?.endonym).toBe('Ἑλληνικά')
    expect(boxLanguage('hebrew')?.endonym).toBe('עברית')
    expect(boxLanguage('aramaic')?.endonym).toBe('ארמית')
    expect(boxLanguage('latin')?.endonym).toBe('Latīna')
  })

  it('normalises aliases without silently mapping an ancient language away', () => {
    expect(normalizeBoxSource('hbo')).toBe('hebrew')
    expect(normalizeBoxSource('grc')).toBe('greek')
    expect(normalizeBoxSource('zh-TW')).toBe('zh-Hant')
    expect(normalizeBoxSource('zh-CN')).toBe('zh-Hans')
    expect(normalizeBoxSource('auto')).toBe('auto')
    expect(normalizeBoxSource('klingon')).toBeNull()
    expect(normalizeBoxTarget('hebrew')).toBeNull()
    expect(normalizeBoxTarget('fr-CA')).toBe('fr')
  })

  it('keeps the provider timeout below the route maxDuration', () => {
    expect(BOX_TIMEOUT_MS).toBeLessThanOrEqual(30_000)
    expect(BOX_TIMEOUT_MS).toBeGreaterThanOrEqual(10_000)
  })
})

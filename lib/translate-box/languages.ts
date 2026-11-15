/**
 * The plain translate box's language catalogue.
 *
 * This is deliberately separate from `lib/bible/translation-targets.ts`. That
 * module describes the REFERENCE-BASED translate surface, where every target
 * must have a published edition. The box has no editions: its output is always
 * a machine translation. Sharing the list would invite exactly the confusion
 * the two surfaces are meant to avoid — a box rendering being read as an
 * edition.
 *
 * The five target languages are the same five user languages, so a test pins
 * that they stay in step.
 *
 * Endonyms, not English names, are the picker labels: a reader looking for
 * their own language scans for the name they call it, even when the rest of the
 * chrome is in English. `中文（简体）` and `中文（繁體）` are named separately
 * because they are separate written standards, never one `zh`.
 */

export const BOX_TARGET_LANGUAGES = ['en', 'zh-Hant', 'zh-Hans', 'fr', 'es'] as const
export type BoxTargetLanguage = (typeof BOX_TARGET_LANGUAGES)[number]

/**
 * Ancient sources are SOURCE-only. Translating *into* Hebrew, Aramaic, Greek or
 * Latin is out of scope: the box would be inventing a modern composition in a
 * language whose value here is that it is the attested source. The route says
 * so rather than failing silently.
 */
export const BOX_ANCIENT_SOURCES = ['hebrew', 'aramaic', 'greek', 'latin'] as const
export type BoxAncientSource = (typeof BOX_ANCIENT_SOURCES)[number]

export const BOX_SOURCE_LANGUAGES = [
  'auto',
  ...BOX_ANCIENT_SOURCES,
  ...BOX_TARGET_LANGUAGES,
] as const
export type BoxSourceLanguage = (typeof BOX_SOURCE_LANGUAGES)[number]
export type BoxConcreteSource = Exclude<BoxSourceLanguage, 'auto'>

export interface BoxLanguage {
  code: BoxConcreteSource
  /** The language's own name, as a reader expects to see it in a picker. */
  endonym: string
  /** BCP-47 tag put on the text node so assistive technology switches voice. */
  langTag: string
  dir: 'ltr' | 'rtl'
  ancient: boolean
  /** The name the model is given. Never a variety we cannot verify. */
  promptName: string
}

const ANCIENT: readonly BoxLanguage[] = [
  { code: 'hebrew', endonym: 'עברית', langTag: 'he', dir: 'rtl', ancient: true, promptName: 'Hebrew' },
  { code: 'aramaic', endonym: 'ארמית', langTag: 'arc', dir: 'rtl', ancient: true, promptName: 'Aramaic' },
  { code: 'greek', endonym: 'Ἑλληνικά', langTag: 'el', dir: 'ltr', ancient: true, promptName: 'Greek' },
  { code: 'latin', endonym: 'Latīna', langTag: 'la', dir: 'ltr', ancient: true, promptName: 'Latin' },
]

const MODERN: readonly BoxLanguage[] = [
  { code: 'en', endonym: 'English', langTag: 'en', dir: 'ltr', ancient: false, promptName: 'English' },
  { code: 'zh-Hans', endonym: '中文（简体）', langTag: 'zh-Hans', dir: 'ltr', ancient: false, promptName: 'Simplified Chinese (简体中文)' },
  { code: 'zh-Hant', endonym: '中文（繁體）', langTag: 'zh-Hant', dir: 'ltr', ancient: false, promptName: 'Traditional Chinese (繁體中文)' },
  { code: 'fr', endonym: 'Français', langTag: 'fr', dir: 'ltr', ancient: false, promptName: 'French' },
  { code: 'es', endonym: 'Español', langTag: 'es', dir: 'ltr', ancient: false, promptName: 'Spanish' },
]

export const BOX_LANGUAGES: readonly BoxLanguage[] = [...ANCIENT, ...MODERN]

const BY_CODE = new Map<string, BoxLanguage>(BOX_LANGUAGES.map((language) => [language.code, language]))

/**
 * Aliases accepted from an HTTP caller.
 *
 * A caller may send a tag it already has. Anything outside this list is refused
 * rather than guessed: an unknown source would otherwise become a silent
 * English assumption, which is the one fallback this feature must never make.
 */
const SOURCE_ALIASES: Record<string, BoxConcreteSource> = {
  he: 'hebrew',
  heb: 'hebrew',
  hbo: 'hebrew',
  hbs: 'hebrew',
  iw: 'hebrew',
  arc: 'aramaic',
  amw: 'aramaic',
  tmr: 'aramaic',
  el: 'greek',
  gre: 'greek',
  grc: 'greek',
  koine: 'greek',
  la: 'latin',
  lat: 'latin',
  en: 'en',
  eng: 'en',
  fr: 'fr',
  fra: 'fr',
  fre: 'fr',
  es: 'es',
  spa: 'es',
  'zh-hant': 'zh-Hant',
  'zh-tw': 'zh-Hant',
  'zh-hk': 'zh-Hant',
  zh: 'zh-Hans',
  'zh-hans': 'zh-Hans',
  'zh-cn': 'zh-Hans',
  'zh-sg': 'zh-Hans',
}

export function boxLanguage(code: string | null | undefined): BoxLanguage | null {
  if (!code) return null
  const raw = code.trim()
  if (!raw) return null
  const direct = BY_CODE.get(raw) ?? BY_CODE.get(SOURCE_ALIASES[raw.toLowerCase()] ?? '')
  if (direct) return direct

  // A caller may send a regional/script tag. Fold it the same way the UI locale
  // list does; deliberately check zh-Hant before the generic `zh` prefix.
  const lower = raw.toLowerCase()
  if (/^zh-(hant|tw|hk|mo)\b/.test(lower)) return BY_CODE.get('zh-Hant') ?? null
  if (lower === 'zh' || /^zh-(hans|cn|sg)\b/.test(lower)) return BY_CODE.get('zh-Hans') ?? null
  const base = SOURCE_ALIASES[lower.split('-')[0] ?? '']
  return base ? BY_CODE.get(base) ?? null : null
}

/** `auto` is a real source choice; it is not a language and has no text node. */
export function normalizeBoxSource(value: string | null | undefined): BoxSourceLanguage | null {
  const raw = (value ?? '').trim()
  if (!raw) return null
  if (raw.toLowerCase() === 'auto' || raw.toLowerCase() === 'detect') return 'auto'
  return boxLanguage(raw)?.code ?? null
}

export function normalizeBoxTarget(value: string | null | undefined): BoxTargetLanguage | null {
  const code = boxLanguage(value)?.code
  if (!code) return null
  return (BOX_TARGET_LANGUAGES as readonly string[]).includes(code)
    ? (code as BoxTargetLanguage)
    : null
}

export function boxTargetOptions(): BoxLanguage[] {
  return BOX_TARGET_LANGUAGES.map((code) => BY_CODE.get(code)!)
}

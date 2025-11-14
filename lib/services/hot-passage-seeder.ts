import { HOT_PASSAGES, HotPassage, SourceLanguage } from '@/lib/constants/hot-passages'

export type TranslationMode = 'auto' | 'lexicon'

interface SeedResult {
  passage: string
  sourceLanguage: SourceLanguage
  uiLanguage: string
  translationStyle: string
  ok: boolean
  cached: boolean
  status?: number
  error?: string
}

interface SeedHotPassagesOptions {
  apiUrl: string
  passages?: HotPassage[]
  uiLanguages?: string[]
  translationStyles?: string[]
  mode?: TranslationMode
  headers?: Record<string, string>
  signal?: AbortSignal
}

const DEFAULT_UI_LANGUAGES = ['en', 'es', 'fr', 'zh']
const DEFAULT_TRANSLATION_STYLES = ['theological']

const HOT_PASSAGE_WARM_HEADER = 'x-hot-passage-warm'

export async function seedHotPassages(options: SeedHotPassagesOptions): Promise<{
  results: SeedResult[]
}> {
  const {
    apiUrl,
    passages = HOT_PASSAGES,
    uiLanguages = DEFAULT_UI_LANGUAGES,
    translationStyles = DEFAULT_TRANSLATION_STYLES,
    mode = 'auto',
    headers = {},
    signal,
  } = options

  const payloadHeaders = {
    'Content-Type': 'application/json',
    [HOT_PASSAGE_WARM_HEADER]: '1',
    ...headers,
  }

  const results: SeedResult[] = []

  for (const task of passages) {
    for (const uiLanguage of uiLanguages) {
      for (const translationStyle of translationStyles) {
        const payload = {
          passage: task.passage,
          sourceLanguage: task.sourceLanguage,
          translationStyle,
          mode,
          context: {
            uiLanguage,
          },
        }

        try {
          const response = await fetch(apiUrl, {
            method: 'POST',
            headers: payloadHeaders,
            body: JSON.stringify(payload),
            signal,
          })

          if (!response.ok) {
            const errorText = await response.text().catch(() => response.statusText)
            results.push({
              passage: task.passage,
              sourceLanguage: task.sourceLanguage,
              uiLanguage,
              translationStyle,
              ok: false,
              cached: false,
              status: response.status,
              error: errorText,
            })
            continue
          }

          const data = await response.json().catch(() => ({}))
          const cached = Boolean(data?.cached)

          results.push({
            passage: task.passage,
            sourceLanguage: task.sourceLanguage,
            uiLanguage,
            translationStyle,
            ok: true,
            cached,
          })
        } catch (error) {
          const message =
            error instanceof Error ? error.message : 'Unknown error during seeding.'
          results.push({
            passage: task.passage,
            sourceLanguage: task.sourceLanguage,
            uiLanguage,
            translationStyle,
            ok: false,
            cached: false,
            error: message,
          })
        }
      }
    }
  }

  return { results }
}


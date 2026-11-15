/**
 * Machine translation, as the LAST layer of the translate surface.
 *
 * Provider: DeepSeek (`DEEPSEEK_API_KEY`), the same provider AIV already uses.
 * No second provider is introduced, and no provider is invented when the key is
 * absent: `translateWithProvider` returns `{ ok: false, reason: 'missing-key' }`
 * and the route renders the honest unavailable state next to the layers that do
 * exist. Nothing falls back to English, and nothing throws.
 *
 * Cache: `cached_translations`, the table AIV already writes. Its unique key is
 * (reference, source_language, ui_language, translation_style, generation_mode),
 * which fits this feature exactly:
 *
 *   reference          the verse reference, or `text:<sha256 prefix>` for free text
 *   source_language    hebrew | aramaic | greek | latin | en | zh-Hant | ...
 *   ui_language        the target language (en | zh-Hant | zh-Hans | fr | es)
 *   translation_style  `translate-v1` — versioned, so a prompt change can never
 *                      serve a stale rendering under the new contract
 *   generation_mode    `machine-verse` | `machine-text`
 *
 * A dedicated table would duplicate the RLS, the unique index and the admin
 * surface for no gain, so none was added. The row's `metadata` records the
 * provider, model and the exact source digest the rendering was made from, so a
 * cache hit can be checked rather than trusted.
 *
 * Reads use the anon client (the table has a public SELECT policy); writes use
 * the service key because the table has no write policy. With no service key the
 * translation is still returned and the cache write is skipped with a log — the
 * same degradation AIV documents.
 */
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { createHash } from 'crypto'
import { logger } from '@/lib/logger'
import {
  AiResponseFormatError,
  interpretAiResponse,
} from '@/lib/services/ai-response-interpretation'
import type { TranslateTargetLanguage } from '@/lib/bible/translation-targets'

export const MACHINE_TRANSLATION_STYLE = 'translate-v1'
export const MACHINE_PROVIDER = 'deepseek'
export const MACHINE_MODEL = 'deepseek-chat'

const DEEPSEEK_URL = 'https://api.deepseek.com/v1/chat/completions'

const LANGUAGE_NAMES: Record<TranslateTargetLanguage, string> = {
  en: 'English',
  'zh-Hant': 'Traditional Chinese (繁體中文, Taiwan/Hong Kong usage)',
  'zh-Hans': 'Simplified Chinese (简体中文)',
  fr: 'French',
  es: 'Spanish',
}

const SOURCE_NAMES: Record<string, string> = {
  hebrew: 'Biblical Hebrew',
  aramaic: 'Biblical Aramaic',
  greek: 'Koine Greek',
  latin: 'Latin (Clementine Vulgate)',
  ...LANGUAGE_NAMES,
}

export interface MachineTranslationInput {
  /** Verse reference, or a caller-built `text:<digest>` key. */
  cacheKey: string
  sourceLanguage: string
  target: TranslateTargetLanguage
  sourceText: string
  /** Attested lexicon glosses, used to ground the rendering when present. */
  glosses?: Array<{ form: string; gloss: string; strongs?: string }>
  generationMode: 'machine-verse' | 'machine-text'
}

export type MachineTranslationResult =
  | {
      ok: true
      text: string
      provider: typeof MACHINE_PROVIDER
      model: typeof MACHINE_MODEL
      cached: boolean
      latencyMs: number
    }
  | {
      ok: false
      reason: 'missing-key' | 'empty-source' | 'provider-error'
      message: string
      latencyMs: number
    }

let readClient: SupabaseClient | null | undefined
let writeClient: SupabaseClient | null | undefined

function supabaseUrl(): string | undefined {
  return process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL
}

function readableClient(): SupabaseClient | null {
  if (readClient !== undefined) return readClient
  const url = supabaseUrl()
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY
  readClient = url && key ? createClient(url, key, { auth: { persistSession: false } }) : null
  return readClient
}

function writableClient(): SupabaseClient | null {
  if (writeClient !== undefined) return writeClient
  const url = supabaseUrl()
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || ''
  writeClient = url && key ? createClient(url, key, { auth: { persistSession: false } }) : null
  return writeClient
}

/** A stable digest of the exact source string a rendering was made from. */
export function sourceDigest(text: string): string {
  return createHash('sha256').update(text, 'utf8').digest('hex').slice(0, 32)
}

export function freeTextCacheKey(text: string, sourceLanguage: string): string {
  return `text:${sourceLanguage}:${sourceDigest(text)}`
}

interface CachedRow {
  translation: string
  metadata: Record<string, unknown> | null
}

async function readCache(
  input: MachineTranslationInput,
  digest: string,
): Promise<{ text: string; cached: boolean } | null> {
  const client = readableClient()
  if (!client) return null
  try {
    const { data, error } = await client
      .from('cached_translations')
      .select('translation, metadata')
      .eq('reference', input.cacheKey)
      .eq('source_language', input.sourceLanguage)
      .eq('ui_language', input.target)
      .eq('translation_style', MACHINE_TRANSLATION_STYLE)
      .eq('generation_mode', input.generationMode)
      .limit(1)
      .maybeSingle<CachedRow>()
    if (error || !data) return null
    const text = typeof data.translation === 'string' ? data.translation.trim() : ''
    if (!text) return null
    // A row is only a hit for the text it was produced from. Without this the
    // free-text key could serve a rendering of a different input after a hash
    // collision (or an interrupted write).
    const storedDigest = data.metadata?.['sourceDigest']
    if (typeof storedDigest === 'string' && storedDigest !== digest) return null
    return { text, cached: true }
  } catch (error) {
    logger.warn('Machine translation cache read failed; generating instead', error)
    return null
  }
}

async function writeCache(
  input: MachineTranslationInput,
  digest: string,
  text: string,
): Promise<void> {
  const client = writableClient()
  if (!client) {
    logger.warn(
      'Machine translation was not cached: SUPABASE_SERVICE_ROLE_KEY is not configured and cached_translations has no write policy',
    )
    return
  }
  const now = new Date().toISOString()
  try {
    const { error } = await client.from('cached_translations').upsert(
      {
        reference: input.cacheKey,
        source_language: input.sourceLanguage,
        ui_language: input.target,
        translation_style: MACHINE_TRANSLATION_STYLE,
        generation_mode: input.generationMode,
        original_text: input.sourceText,
        translation: text,
        insights: [],
        word_studies: [],
        metadata: {
          provider: MACHINE_PROVIDER,
          model: MACHINE_MODEL,
          sourceDigest: digest,
          machineGenerated: true,
          // The label is stored with the text so an older row can never be
          // mistaken for a published edition by a newer reader.
          label: 'machine-generated',
        },
        usage_count: 1,
        last_accessed: now,
        updated_at: now,
      },
      { onConflict: 'reference,source_language,ui_language,translation_style,generation_mode' },
    )
    if (error) logger.warn('Machine translation cache write failed', error)
  } catch (error) {
    logger.warn('Machine translation cache write failed', error)
  }
}

function buildPrompt(input: MachineTranslationInput): string {
  const sourceName = SOURCE_NAMES[input.sourceLanguage] ?? input.sourceLanguage
  const targetName = LANGUAGE_NAMES[input.target]
  const glosses = (input.glosses ?? [])
    .filter((entry) => entry.gloss.trim().length > 0)
    .slice(0, 24)
    .map((entry) => `- ${entry.form}${entry.strongs ? ` (${entry.strongs})` : ''}: ${entry.gloss}`)
    .join('\n')

  return `You are a translator of ancient Scripture into ${targetName}.
Translate the ${sourceName} text below into ${targetName}.

Rules:
1. Translate only what is in the source text. Do not add verses, commentary, doctrine, or explanation.
2. Use the attested lexicon glosses below to choose senses; they come from BDB/TBESH/TBESG and outrank your own preference.
3. If the source is ambiguous, choose the plain sense and keep it short. No paraphrase of ideas that are not in the text.
4. Output valid JSON only: {"translation": "..."}.
5. The translation will be displayed with a label saying it is machine-generated. Never write as if you were a published edition.

${glosses ? `Attested glosses:\n${glosses}\n\n` : ''}Source text (${sourceName}):
${input.sourceText}`
}

async function callDeepSeek(input: MachineTranslationInput): Promise<string> {
  const key = process.env.DEEPSEEK_API_KEY
  const response = await fetch(DEEPSEEK_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${key}`,
    },
    body: JSON.stringify({
      model: MACHINE_MODEL,
      messages: [
        {
          role: 'system',
          content:
            'You translate ancient Scripture faithfully. You always respond with a single valid JSON object.',
        },
        { role: 'user', content: buildPrompt(input) },
      ],
      temperature: 0.2,
      max_tokens: 1200,
      response_format: { type: 'json_object' },
    }),
    signal: AbortSignal.timeout(45_000),
  })

  if (!response.ok) {
    throw new Error(`DeepSeek answered ${response.status}`)
  }
  const payload = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>
  }
  const content = payload.choices?.[0]?.message?.content
  if (!content) throw new Error('DeepSeek returned no content')

  const interpretation = interpretAiResponse(content)
  const text = interpretation.translation?.trim() ?? ''
  if (!text) throw interpretation.error ?? new AiResponseFormatError()
  return text
}

export async function translateWithProvider(
  input: MachineTranslationInput,
): Promise<MachineTranslationResult> {
  const started = Date.now()
  const sourceText = input.sourceText.trim()
  if (!sourceText) {
    return {
      ok: false,
      reason: 'empty-source',
      message: 'There is no source text to translate.',
      latencyMs: 0,
    }
  }
  if (!process.env.DEEPSEEK_API_KEY) {
    return {
      ok: false,
      reason: 'missing-key',
      message:
        'Machine translation needs DEEPSEEK_API_KEY on this deployment. ' +
        'Published editions are unaffected; only this fallback layer is unavailable.',
      latencyMs: 0,
    }
  }

  const digest = sourceDigest(sourceText)
  const hit = await readCache(input, digest)
  if (hit) {
    return {
      ok: true,
      text: hit.text,
      provider: MACHINE_PROVIDER,
      model: MACHINE_MODEL,
      cached: true,
      latencyMs: Date.now() - started,
    }
  }

  try {
    const text = await callDeepSeek(input)
    await writeCache(input, digest, text)
    return {
      ok: true,
      text,
      provider: MACHINE_PROVIDER,
      model: MACHINE_MODEL,
      cached: false,
      latencyMs: Date.now() - started,
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'unknown provider error'
    logger.warn(`Machine translation failed (${input.generationMode}) for ${input.cacheKey}: ${message}`)
    return {
      ok: false,
      reason: 'provider-error',
      message: 'The machine translation provider did not return a usable rendering.',
      latencyMs: Date.now() - started,
    }
  }
}

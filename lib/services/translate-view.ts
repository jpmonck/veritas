/**
 * One verse, translated as layers.
 *
 * This is the orchestration the API route and the `/translate` page share. It
 * lives here rather than in the route so the page can render server-side
 * without an HTTP round-trip to itself, and so the honesty rules are exercised
 * by tests without a server.
 *
 * The order is deliberate and is the feature's argument:
 *
 *   1. the stored source text (tokens, Strong's numbers, attested glosses);
 *   2. the PUBLISHED edition in the target language, when one exists;
 *   3. a machine rendering, only when 2 does not, always labelled.
 *
 * A machine rendering is never produced when a published edition serves the
 * verse, and never from an empty source: `buildTranslateLayers` enforces both.
 */
import { editionForCode, type BibleEdition } from '@/lib/bible/versions'
import {
  vulgatePsalmDisclosure,
  vulgatePsalmPlan,
  type VulgatePsalmDisclosure,
} from '@/lib/bible/vulgate-versification'
import {
  detectSourceLanguage,
  translationTarget,
  type TranslateSourceLanguage,
} from '@/lib/bible/translation-targets'
import {
  buildTranslateLayers,
  machineLayerAllowed,
  type PublishedLine,
  type TranslateLayers,
} from '@/lib/bible/translate-layers'
import {
  MACHINE_MODEL,
  MACHINE_PROVIDER,
  translateWithProvider,
} from '@/lib/services/machine-translation'
import {
  getVerseUnit,
  resolveBookRecord,
  resolveVerseReference,
} from '@/lib/services/verse-unit'
import type { VerseUnit } from '@/lib/bible/verse-unit'
import { analyseLatin, latinHoverEnabled } from '@/lib/latin/lemmas'

export type TranslateSourceMode = 'auto' | 'latin'

export interface TranslateViewPayload {
  reference: string
  target: {
    language: string
    nativeLabel: string
    englishLabel: string
    editionCode: string | null
  }
  layers: TranslateLayers
  /**
   * The Vulgate's own citation for the requested psalm, when the Latin source
   * is being translated. The page shows both numbers so a reader is not told
   * "Psalms 23" while reading Vulgate 22 without being told.
   */
  versification: VulgatePsalmDisclosure | null
  diagnostics: {
    readVersion: string
    machineLatencyMs: number | null
    machineModel: string
    machineProvider: string
    /** True when no machine layer was attempted because none was needed. */
    publishedServed: boolean
  }
}

export type TranslateViewResult =
  | { ok: true; payload: TranslateViewPayload }
  | { ok: false; status: number; error: string }

export interface TranslateViewInput {
  reference: string
  target: string
  source?: string
}

export async function translateVerse(input: TranslateViewInput): Promise<TranslateViewResult> {
  const target = translationTarget(input.target)
  if (!target) {
    return {
      ok: false,
      status: 400,
      error: 'That target language is not one this surface translates into.',
    }
  }

  const sourceMode = (input.source ?? 'auto').trim().toLowerCase()
  if (sourceMode !== 'auto' && sourceMode !== 'latin') {
    return {
      ok: false,
      status: 400,
      error: '`source` is either "auto" (the stored text) or "latin" (the Vulgate).',
    }
  }

  const reference = input.reference.trim()
  const shape = reference.match(/^(.+?)\s+(\d+):(\d+)$/)
  if (!shape) {
    return { ok: false, status: 400, error: 'Name one verse, for example "John 1:1".' }
  }
  const book = resolveBookRecord(shape[1] ?? '')
  if (!book) {
    return { ok: false, status: 404, error: 'That book is not in the Bible list.' }
  }
  const resolved = resolveVerseReference(reference)
  if (!resolved) {
    return {
      ok: false,
      status: 400,
      error: `That chapter or verse is outside ${book.name}.`,
    }
  }

  const latin = sourceMode === 'latin'
  // What the primary read carries:
  // - Latin mode reads the Douay-Rheims when the target has one, because it is
  //   the PUBLISHED rendering of the Vulgate; otherwise the Vulgate itself;
  // - every other mode reads the target's own edition, so the published line
  //   travels through the same reader path as everywhere else.
  const publishedEdition: BibleEdition | null = latin
    ? editionForCode(target.vulgateEditionCode ?? '')
    : editionForCode(target.editionCode ?? '')
  const readVersion = latin ? (publishedEdition?.code ?? 'VUL') : publishedEdition?.code ?? 'ESV'

  try {
    const unit = await getVerseUnit(resolved, readVersion)
    const displayReference = `${book.name} ${resolved.chapter}:${resolved.verse}`

    // The Vulgate's own text is the Latin source. When the published edition is
    // itself Vulgate-based the read above already fetched it; every other Latin
    // target needs a second read, and only then is a published DRA line allowed.
    let latinText = ''
    if (latin) {
      const vulgateUnit = readVersion === 'VUL' ? unit : await getVerseUnit(resolved, 'VUL')
      latinText = (
        vulgateUnit.translations.find((line) => line.servedCode === 'VUL')?.text ?? ''
      ).trim()
    }

    const sourceLanguage: TranslateSourceLanguage = detectSourceLanguage(unit.source.language, {
      latin,
    })

    // A published edition only counts as a published rendering OF THIS SOURCE
    // when it is translated from the same language. For Latin that means the
    // Douay-Rheims (`vulgateBased`). Nothing else is presented as a translation
    // of the Vulgate.
    const published =
      publishedEdition && (!latin || publishedEdition.vulgateBased)
        ? publishedLineFor(publishedEdition, unit)
        : null

    const sourceText = latin
      ? latinText
      : unit.source.coverage.complete
        ? unit.source.runningText
        : null

    const allowed = machineLayerAllowed({
      hasPublishedEdition: Boolean(published),
      sourceLanguage,
      sourceTokenCount: unit.source.tokens.length,
      sourceText: sourceText ?? null,
    })

    let machine: {
      text: string
      provider: string
      model: string
      cached: boolean
    } | null = null
    let machineReason: string | undefined
    let machineLatencyMs: number | null = null

    if (allowed.allowed) {
      if (!sourceText) {
        machineReason =
          'The stored source text is incomplete for this verse, so it is not machine-translated.'
      } else {
        const result = await translateWithProvider({
          cacheKey: displayReference,
          sourceLanguage,
          target: target.language,
          sourceText,
          glosses: unit.source.tokens
            .filter((token) => token.gloss)
            .map((token) => ({
              form: token.form,
              gloss: token.gloss as string,
              ...(token.strongs ? { strongs: token.strongs } : {}),
            })),
          generationMode: 'machine-verse',
        })
        machineLatencyMs = result.latencyMs
        if (result.ok) {
          machine = {
            text: result.text,
            provider: result.provider,
            model: result.model,
            cached: result.cached,
          }
        } else {
          machineReason = result.message
        }
      }
    } else {
      machineReason = allowed.reason
    }

    const layers = buildTranslateLayers({
      reference: displayReference,
      sourceLanguage,
      unit,
      latinText,
      latinHover:
        latin && latinText && latinHoverEnabled() ? analyseLatin(latinText) : null,
      published,
      machine,
      machineReason,
    })

    const psalmPlan =
      latin && book.name === 'Psalms' ? vulgatePsalmPlan(resolved.chapter, 'VUL') : null
    const versification = psalmPlan ? vulgatePsalmDisclosure(psalmPlan) : null

    return {
      ok: true,
      payload: {
        reference: displayReference,
        target: {
          language: target.language,
          nativeLabel: target.nativeLabel,
          englishLabel: target.englishLabel,
          editionCode: publishedEdition?.code ?? null,
        },
        layers,
        versification,
        diagnostics: {
          readVersion,
          machineLatencyMs,
          machineModel: MACHINE_MODEL,
          machineProvider: MACHINE_PROVIDER,
          publishedServed: Boolean(published),
        },
      },
    }
  } catch {
    return {
      ok: false,
      status: 503,
      error: 'The source text could not be read right now.',
    }
  }
}

function publishedLineFor(edition: BibleEdition, unit: VerseUnit): PublishedLine | null {
  const line = unit.translations[0]
  const text = (line?.text ?? '').trim()
  if (!text) return null
  return {
    code: edition.code,
    name: edition.name,
    language: edition.language,
    text,
    attribution: edition.attribution,
    notice: line?.notice ?? null,
    servedCode: line?.servedCode ?? edition.code,
    vulgateBased: Boolean(edition.vulgateBased),
  }
}

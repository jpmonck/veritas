import { NextRequest, NextResponse } from 'next/server'
import { getLexiconEntry, type LexiconGlossLayer } from '@/lib/services/lexicon-catalog'
import { getLexiconCorpusStats, getLexiconReferenceGroups, getLexiconWordAnalyses } from '@/lib/services/lexicon-reference'
import {
  resolvePersonalEntryOverlay,
  resolvePersonalLexiconViewer,
} from '@/lib/services/personal-lexicon-viewer'
import type { ResolvedLexiconField, ResolvedLexiconSense } from '@/lib/services/personal-lexicon'
import { normalizeStrongsId } from '@/lib/services/strongs'

export const dynamic = 'force-dynamic'

type RouteContext = { params: Promise<{ strongs: string }> }

/**
 * The viewer's phase-2 detail, on top of what the catalog already applied.
 *
 * `fields` is the per-field provenance of a sparse override ("gloss is yours,
 * transliteration is core"), and `senses` is the ordered split, each sense
 * citing the core sense it derives from. Both keys are present only when they
 * carry something, and only for a request that already has a personal layer —
 * so an anonymous read is byte-identical to the payload before this feature.
 */
type PersonalDetailLayer = LexiconGlossLayer & {
  fields?: ResolvedLexiconField[]
  senses?: ResolvedLexiconSense[]
}

export async function GET(req: NextRequest, context: RouteContext) {
  const { strongs } = await context.params
  const viewer = await resolvePersonalLexiconViewer()
  const entry = await getLexiconEntry(
    normalizeStrongsId(decodeURIComponent(strongs)),
    req.nextUrl.searchParams.get('language'),
    viewer,
  )
  if (!entry) {
    return NextResponse.json({ success: false, error: 'That word is not in the lexicon.' }, { status: 404 })
  }

  // Reference entries are attested text; the corpus summary is arithmetic over
  // our own tokens. Both loaders fail soft, so a missing import table or a
  // failed count leaves the existing entry intact rather than 500-ing it.
  const [references, corpus] = await Promise.all([
    getLexiconReferenceGroups(entry.strongsNumber),
    getLexiconCorpusStats(entry.strongsNumber),
  ])
  // Collocation and concentration are per corpus language, so this runs once
  // per language the census actually found tokens in — never blended across
  // Hebrew and Aramaic. Every set carries its minimum support and its query.
  const analysis = await getLexiconWordAnalyses(entry.strongsNumber, corpus)
  const enriched = { ...entry, references, corpus, analysis }

  // No personal layer on the entry means nothing to enrich: the catalog only
  // adds `personal` when this user's rows actually answered, so this branch is
  // exactly the pre-phase-2 payload for everyone else.
  const personal = entry.personal
  if (!personal) {
    return NextResponse.json({ success: true, entry: enriched })
  }

  let detail: PersonalDetailLayer = personal
  try {
    const overlay = await resolvePersonalEntryOverlay(viewer, {
      strongsNumber: entry.strongsNumber,
      lemma: entry.lemma,
      language: entry.language,
      coreDefinition: personal.coreDefinition,
      transliteration: entry.transliteration,
      partOfSpeech: entry.partOfSpeech,
    })
    if (overlay) {
      detail = {
        ...personal,
        ...(overlay.fields.length > 0 ? { fields: overlay.fields } : {}),
        ...(overlay.senses.length > 0 ? { senses: overlay.senses } : {}),
      }
    }
  } catch (error) {
    // Provenance is an enhancement on top of an enhancement. The entry and its
    // definition are already resolved; a failure here must not turn a lexicon
    // read into a 500.
    console.warn(
      'Personal lexicon field provenance skipped:',
      error instanceof Error ? error.message : error,
    )
  }

  return NextResponse.json({ success: true, entry: { ...enriched, personal: detail } })
}

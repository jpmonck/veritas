import {
  loadPersonalLexiconEntries,
  resolvePersonalLexicon,
  splitCoreGlosses,
  type CoreLexiconCandidate,
  type PersonalLexiconLayer,
  type PersonalLexiconViewer,
  type ResolvedLexiconField,
  type ResolvedLexiconSense,
} from '@/lib/services/personal-lexicon'
import { createServerSupabaseClient } from '@/lib/supabase/server'

/**
 * The signed-in reader, or null.
 *
 * Shared by every route that wants to offer the personal lexicon overlay. A
 * caller without a session, without Supabase configured, or with an unreadable
 * cookie gets `null` and therefore the core lexicon only — never an error. The
 * personal layer is an enhancement; an anonymous reader must be able to open
 * any entry or chapter.
 *
 * The client is the cookie-scoped anon client, so row-level security is the
 * boundary; the resolver additionally filters every personal query by this id.
 */
export async function resolvePersonalLexiconViewer(): Promise<PersonalLexiconViewer | null> {
  try {
    const supabase = await createServerSupabaseClient()
    if (!supabase) return null
    const { data, error } = await supabase.auth.getUser()
    if (error || !data.user) return null
    return { client: supabase, userId: data.user.id }
  } catch {
    // A broken cookie must not fail a public read.
    return null
  }
}

/** One core entry as the detail route already has it, before any overlay. */
export interface PersonalEntryCoreFields {
  strongsNumber: string
  lemma: string
  language: string | null
  /** The authoritative definition, never the overlaid one. */
  coreDefinition: string
  transliteration?: string | null
  partOfSpeech?: string | null
}

/**
 * What a phase-2 row contributes to one lexicon entry beyond the definition:
 * field-level provenance for a sparse override, and the ordered senses of a
 * split.
 *
 * Returns `null` when no personal row affects this entry, so a caller can leave
 * the payload exactly as it was.
 */
export interface PersonalEntryOverlay {
  layer: PersonalLexiconLayer
  fields: ResolvedLexiconField[]
  senses: ResolvedLexiconSense[]
  suppressedSenses: string[]
  personalEntryIds: string[]
  suppressionEntryIds: string[]
}

/**
 * Resolve the phase-2 detail overlay for one entry.
 *
 * `lib/services/lexicon-catalog.ts` already applies the *definition* half of the
 * overlay (and is not part of this change), so this reads the viewer's rows once
 * more for the part it does not expose: which fields are the user's and which
 * are core, and the split senses that replaced the core list. Both halves go
 * through `resolvePersonalLexicon`, so there is one precedence rule, not two.
 * A detail view is one entry, so the extra small read is bounded; the chapter
 * reader never takes this path (it resolves from rows it already loaded).
 */
export async function resolvePersonalEntryOverlay(
  viewer: PersonalLexiconViewer | null | undefined,
  entry: PersonalEntryCoreFields,
): Promise<PersonalEntryOverlay | null> {
  if (!viewer) return null

  const entries = await loadPersonalLexiconEntries(viewer)
  if (!entries || entries.length === 0) return null

  const candidate: CoreLexiconCandidate = {
    strongsNumber: entry.strongsNumber,
    lemma: entry.lemma,
    language: entry.language as CoreLexiconCandidate['language'],
    senses: splitCoreGlosses(entry.coreDefinition),
    transliteration: entry.transliteration ?? null,
    partOfSpeech: entry.partOfSpeech ?? null,
  }

  const resolution = resolvePersonalLexicon({
    core: [candidate],
    personal: entries,
    lookup: {
      form: entry.lemma,
      strongsNumber: entry.strongsNumber,
      lemma: entry.lemma,
      language: entry.language as CoreLexiconCandidate['language'],
    },
  })

  if (
    resolution.personalEntryIds.length === 0 &&
    resolution.suppressionEntryIds.length === 0
  ) {
    return null
  }

  return {
    layer: resolution.layer,
    fields: resolution.fields,
    senses: resolution.senses,
    suppressedSenses: resolution.suppressedCoreSenses.map((sense) => sense.text),
    personalEntryIds: resolution.personalEntryIds,
    suppressionEntryIds: resolution.suppressionEntryIds,
  }
}

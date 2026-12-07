import { z } from 'zod';
import type { SupabaseClient } from '@supabase/supabase-js';
import { BiblicalTextSchema, CrossReferenceSchema, LexicalWordSchema, OriginalLanguageWordSchema } from '@/lib/schemas/theological';
import type { OriginalLanguageWord } from '@/lib/schemas/theological';
import { logger } from '@/lib/logger';
import { fastGreekTranslation } from '@/lib/services/fast-greek-translation';
import { englishToHebrewVerse } from '@/lib/bible/hebrew-versification';
import { englishToGreekVerse } from '@/lib/bible/greek-versification';
import { normalizeBookName } from '@/utils/book-helpers';
import { matchOriginalLanguageWord } from '@/lib/services/lexical-word-match';
import { canonicalBookKey, referenceMatchesCanonical } from '@/lib/bible/verse-text';
import { editionForCode } from '@/lib/bible/versions';
import { cachedEditionVerses, rememberEditionVerses } from '@/lib/services/edition-verse-cache';
import { expectedVerseCount } from '@/lib/bible/chapter-verse-counts';
import { mergeAramaicVerseRows } from '@/lib/services/occurrence-merge';
import { fetchMorphemesForOccurrences } from '@/lib/services/hebrew-morphemes';
import { withMorphemeGloss } from '@/lib/services/chapter-lexicon';
import type { HebrewMorphemeReading } from '@/lib/schemas/theological';
import {
  availableTextBases,
  blockedTextBaseNotice,
  isMissingTextBaseColumn,
  selectTextBase,
  textBaseNotice,
  type TextBase,
  type TextBaseRequest,
} from '@/lib/bible/text-base';
import {
  loadPersonalLexiconEntries,
  resolveLexicalGloss,
  type LexicalGlossResolution,
  type PersonalLexiconEntry,
  type PersonalLexiconViewer,
} from '@/lib/services/personal-lexicon';
import {
  orderCrossReferences,
  type CrossReferenceProvenance,
} from '@/lib/bible/cross-reference-context';

// The ranking and prompt rendering live in a client-safe module so a client
// component can use them without importing this file. Re-exported here because
// this is where server callers already look for them.
export {
  CROSS_REFERENCE_STRENGTH_RANK,
  UNVERIFIED_CROSS_REFERENCE_INSTRUCTION,
  crossReferenceMapEntries,
  formatCrossReferenceContext,
  orderCrossReferences,
  splitCrossReferences,
} from '@/lib/bible/cross-reference-context';
export type {
  CrossReferenceContextItem,
  CrossReferenceMapEntry,
  CrossReferenceProvenance,
} from '@/lib/bible/cross-reference-context';

/**
 * The one Supabase client this module reads and writes the corpus through.
 *
 * Each method used to build its own client inside the call, and nothing
 * disposed any of them. One lazily-created client is shared instead: created on
 * the first call that needs it, never at import time, so tests and scripts that
 * import this module without credentials still load it.
 *
 * The cross-reference reader and writer no longer share a client use: a read
 * goes through `getCrossReferences` (which never writes), and the explicit
 * operator action goes through `persistGeneratedCrossReferences`. See the
 * method comments for why the write is not an option on the read.
 *
 * Measured caveat, so nobody inherits a wrong priority: `buildStudyPacket` is
 * *not* one of those callers. The study packet reads `cross_references`
 * directly in `lib/services/study-context.ts`, so this module builds nothing on
 * a chat turn — `study-context`'s own client was the chat-path cost.
 *
 * The service-role key wins; the anon key is the fallback. When neither a URL
 * nor a key is configured this returns `null` and the caller keeps its own
 * early return (and its own log line), exactly as before.
 */
let cachedBibleDataSupabase: SupabaseClient | null = null;

async function getBibleDataSupabase(): Promise<SupabaseClient | null> {
  if (cachedBibleDataSupabase) return cachedBibleDataSupabase;

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!supabaseUrl || !supabaseKey) return null;

  const { createClient } = await import('@supabase/supabase-js');
  cachedBibleDataSupabase = createClient(supabaseUrl, supabaseKey);
  return cachedBibleDataSupabase;
}

export type VerseFetchFailureReason = 'absent' | 'transient'

/**
 * Which Greek tradition a caller will read. `na` (the default) never receives
 * Textus Receptus text; `na-or-tr` is the KJV/traditional opt-in and still
 * prefers the critical text wherever it exists.
 */
export interface OriginalLanguageReadOptions {
  textBase?: TextBaseRequest
  /**
   * The signed-in reader, when a request has one. The personal lexicon is
   * consulted after the authoritative read is assembled, so omitting this
   * (anonymous callers, cron jobs, research packets) is unchanged behaviour.
   * Passed per read rather than stored on the service: a service instance is
   * long-lived, and one user's glosses must never answer another's request.
   */
  personalLexicon?: PersonalLexiconViewer | null
  /**
   * The same viewer's rows, when the caller has already loaded them.
   *
   * A chapter render reads one verse at a time, so without this every verse
   * repeats the same `personal_lexicon_entries` query — a thirty-verse chapter
   * issued thirty-one identical reads of one user's rows. `undefined` means
   * "not loaded, fetch it"; `null` or `[]` means "loaded, and the layer is
   * empty", which correctly skips the overlay with no further query. It is the
   * caller's job to pass the rows belonging to `personalLexicon`; this is only
   * an optimisation of the same answer, never an extra source of truth.
   */
  personalLexiconEntries?: readonly PersonalLexiconEntry[] | null
  /**
   * Read only the stored corpus, never the external providers.
   *
   * Set by callers that annotate a verse they already have (the reader's
   * personal-gloss overlay). Without it, a verse with no rows in
   * `greek_occurrences`/`hebrew_occurrences` falls through to UnfoldingWord,
   * STEP and Bible SuperSearch — which is right for a research read and wrong
   * for a chapter render, where it would add seconds of latency and external
   * quota per verse to decorate text that is already on screen.
   */
  databaseOnly?: boolean
}

/** The database half of a reading, before external fallbacks. */
export interface OriginalLanguageDatabaseReading {
  words: OriginalLanguageWord[]
  language: 'greek' | 'hebrew' | 'aramaic'
  availableBases: TextBase[]
  servedBase: TextBase | null
}

/**
 * One original-language read with its provenance. `blocked` means the verse has
 * rows, but none in the requested tradition: `words` is empty on purpose, and
 * no fallback provider may fill it.
 */
export interface OriginalLanguageReading extends OriginalLanguageDatabaseReading {
  reference: string
  requested: TextBaseRequest
  blocked: boolean
  notice: string | null
  /**
   * Present only when this read was given a viewer and that user has a personal
   * row affecting these words. `words[n].definition` is then the layer that
   * answered; this records which, by index, so a caller can label it instead of
   * presenting a personal gloss as if it were the core lexicon's.
   *
   * The reader's chapter route (`app/api/bible/verse`) supplies the viewer and
   * forwards this to `components/bible-reader.tsx`, which renders the badge.
   */
  personalGlosses?: OriginalLanguageWordGloss[]
}

/** One overlaid word: its index in `words`, and the layer that answered it. */
export interface OriginalLanguageWordGloss {
  index: number
  resolution: LexicalGlossResolution
}

export type CrossReferenceEvidence = z.infer<typeof CrossReferenceSchema> & CrossReferenceProvenance

/**
 * Convert database rows into evidence. The database names the target column
 * `target_reference`; callers use `reference`. Anything that is not exactly
 * `true` becomes unverified, so a NULL from an older row cannot become evidence.
 */
export interface CrossReferenceRowLike {
  target_reference?: unknown
  target_text?: unknown
  connection_type?: unknown
  strength?: unknown
  source?: unknown
  verified?: unknown
}

export function crossReferencesFromRows(
  rows: readonly CrossReferenceRowLike[],
): CrossReferenceEvidence[] {
  const mapped: CrossReferenceEvidence[] = rows.map((row) => ({
    reference: String(row.target_reference ?? ''),
    text: String(row.target_text ?? ''),
    connectionType: String(row.connection_type ?? 'thematic') as CrossReferenceEvidence['connectionType'],
    strength: String(row.strength ?? 'moderate') as CrossReferenceEvidence['strength'],
    verified: row.verified === true,
    source: typeof row.source === 'string' ? row.source : null,
  }))
  return orderCrossReferences(mapped)
}

/**
 * Does `reference` name a verse, or a contiguous verse range, inside one
 * chapter of the Protestant canon? This is an existence check only: it says
 * the target can be read, not that the claimed connection is true, so it must
 * never be used to set `verified = true`. Free text ("My Lord") and
 * out-of-range chapters or verses are rejected.
 */
export function isResolvableVerseReference(reference: unknown): boolean {
  if (typeof reference !== 'string') return false
  // "Book 3:16" or "Book 3:16-21"; en/em dashes appear in generated output.
  const match = reference.trim().match(/^(.+?)\s+(\d+):(\d+)(?:\s*[-\u2013\u2014]\s*(\d+))?$/)
  if (!match) return false

  const book = canonicalBookKey(match[1] ?? '')
  const chapter = Number(match[2])
  const verse = Number(match[3])
  const endVerse = match[4] === undefined ? verse : Number(match[4])
  if (!Number.isInteger(chapter) || chapter < 1) return false
  if (!Number.isInteger(verse) || verse < 1) return false
  if (!Number.isInteger(endVerse) || endVerse < verse) return false

  const count = expectedVerseCount(book, chapter)
  return count !== null && endVerse <= count
}

/**
 * One chapter's stored AIV text, with the verses that chapter cannot print.
 *
 * `missing` and `duplicates` are the reader page's own concepts, carried here
 * rather than recomputed: `missing` is a display verse with no servable stored
 * row, `duplicates` is a verse whose stored row repeats another verse's
 * rendering (the corpus holds one rendering for a pair the source prints as
 * one verse). A caller that can say what is absent uses this; `getChapter`
 * keeps its bare array.
 */
export interface ChapterRead {
  /** The verses this chapter can print, in ascending display order. */
  verses: Array<{ verse: number; text: string }>
  /** Display verses with no servable stored text. */
  missing: number[]
  /** Display verses whose stored rendering repeats an earlier verse's. */
  duplicates: Array<{ verse: number; sameAs: number }>
}

/* -------------------------------------------------------------------------- */
/* Cross-reference persistence                                                */
/* -------------------------------------------------------------------------- */

/**
 * The columns of the UNIQUE constraint on `cross_references`, verified against
 * the live project on 2026-11-28:
 * `UNIQUE (source_reference, target_reference, connection_type)`.
 *
 * PostgreSQL rejects a single statement that proposes two rows with the same
 * constrained key (`21000: ON CONFLICT DO UPDATE command cannot affect row a
 * second time`), and rejects the whole statement — not just the offending row.
 * A caller must collapse those rows before batching them.
 */
export const CROSS_REFERENCE_CONFLICT_COLUMNS = 'source_reference,target_reference,connection_type';

export const CROSS_REFERENCE_INSERT_BATCH_SIZE = 10;

/** One row exactly as the save path writes it. */
export interface CrossReferenceInsert {
  source_reference: string;
  target_reference: string;
  connection_type: string;
  strength: string;
  source: string;
  source_text: string;
  target_text: string;
  verified: boolean;
  /**
   * Operator-facing note. Only a demoted connection type sets it, so the
   * upsert of an ordinary generated row does not touch the column (and cannot
   * overwrite the imported dataset's vote note).
   */
  notes?: string;
}

/**
 * The in-memory form of the constrained key. `\u0000` cannot occur in these
 * text columns, so two different tuples cannot produce the same key.
 */
export function crossReferenceConflictKey(row: {
  source_reference: string;
  target_reference: string;
  connection_type: string;
}): string {
  return `${row.source_reference}\u0000${row.target_reference}\u0000${row.connection_type}`;
}

function crossReferenceErrorDetail(error: unknown): { code: string | null; message: string } {
  if (error && typeof error === 'object') {
    const record = error as Record<string, unknown>;
    const code = typeof record.code === 'string' ? record.code : null;
    const message =
      typeof record.message === 'string'
        ? record.message
        : error instanceof Error
          ? error.message
          : String(error);
    return { code, message };
  }
  return { code: null, message: error instanceof Error ? error.message : String(error) };
}

/**
 * Collapse rows that share the constrained key, keeping the strongest one.
 *
 * "Strongest" is the module's existing ranking, not a new rule: verified beats
 * unverified, then strong > moderate > weak, then the stable reference
 * tie-break (`orderCrossReferences`). On a genuine tie the earlier proposal
 * wins, so the result does not depend on Map iteration order. Everything the
 * save path writes is `verified: false`, so in practice this is the strength
 * order the reader already sees elsewhere.
 *
 * Rows with the same target but different `connection_type` are different
 * keys, so they are all kept: the constraint permits them.
 */
export function dedupeCrossReferenceBatch<
  T extends {
    source_reference: string;
    target_reference: string;
    connection_type: string;
    strength?: string | null;
    verified?: boolean | null;
  },
>(rows: readonly T[]): { rows: T[]; collapsed: number } {
  const byKey = new Map<string, T>();
  const keyOrder: string[] = [];

  for (const row of rows) {
    const key = crossReferenceConflictKey(row);
    const existing = byKey.get(key);
    if (!existing) {
      byKey.set(key, row);
      keyOrder.push(key);
      continue;
    }
    byKey.set(key, orderCrossReferences([existing, row])[0] ?? existing);
  }

  return {
    rows: keyOrder.map((key) => byKey.get(key)!),
    collapsed: rows.length - keyOrder.length,
  };
}

/** The slice of the Supabase client the save path needs. */
export interface CrossReferenceSaveClient {
  from(table: string): {
    upsert(
      rows: readonly CrossReferenceInsert[],
      options: { onConflict: string; ignoreDuplicates: boolean },
    ): PromiseLike<{ error: unknown }>;
  };
}

export interface CrossReferenceSaveFailure {
  /** 1-based index of the batch that failed. */
  batch: number;
  batches: number;
  code: string | null;
  message: string;
}

export interface CrossReferenceUpsertOutcome {
  /** Rows offered to PostgreSQL after deduplication. */
  attempted: number;
  /** Rows in batches PostgreSQL accepted. */
  saved: number;
  batches: number;
  failedBatches: number;
  failures: CrossReferenceSaveFailure[];
}

/**
 * Upsert rows in small batches. A failed batch is recorded and the loop
 * continues, so one rejected statement cannot discard batches after it. The
 * caller must report `failedBatches`; this function never throws for a
 * database error.
 */
export async function upsertCrossReferenceBatches(
  client: CrossReferenceSaveClient,
  rows: readonly CrossReferenceInsert[],
  batchSize: number = CROSS_REFERENCE_INSERT_BATCH_SIZE,
): Promise<CrossReferenceUpsertOutcome> {
  const size = Math.max(1, Math.trunc(batchSize));
  const batches = Math.ceil(rows.length / size);
  const outcome: CrossReferenceUpsertOutcome = {
    attempted: rows.length,
    saved: 0,
    batches,
    failedBatches: 0,
    failures: [],
  };

  for (let i = 0; i < rows.length; i += size) {
    const batch = rows.slice(i, i + size);
    const batchNumber = Math.floor(i / size) + 1;
    const { error } = await client.from('cross_references').upsert(batch, {
      onConflict: CROSS_REFERENCE_CONFLICT_COLUMNS,
      ignoreDuplicates: false,
    });

    if (error) {
      outcome.failedBatches += 1;
      outcome.failures.push({ batch: batchNumber, batches, ...crossReferenceErrorDetail(error) });
      continue;
    }
    outcome.saved += batch.length;
  }

  return outcome;
}

/**
 * - `saved`        every row that reached PostgreSQL was written, nothing collapsed.
 * - `deduplicated` everything was written, some proposals shared a constrained key.
 * - `partial`      at least one batch was written, at least one was rejected.
 * - `failed`       every batch was rejected; no row was written.
 * - `skipped`      there was nothing to write.
 */
export type CrossReferenceSaveStatus = 'saved' | 'deduplicated' | 'partial' | 'failed' | 'skipped';

export interface CrossReferenceSaveOutcome extends CrossReferenceUpsertOutcome {
  sourceReference: string;
  status: CrossReferenceSaveStatus;
  /** Proposals received, before any filter or collapse. */
  proposed: number;
  /** Proposals dropped because the target is not a resolvable verse. */
  droppedUnresolvable: number;
  /** Proposals removed because they shared the constrained key with a stronger row. */
  collapsed: number;
  /**
   * Proposals an AI reply named but could not deliver because the reply was
   * truncated or malformed. They are not stored, and none of them is given a
   * strength or connection type the model did not emit.
   */
  lostToTruncation: number;
  /** Why that reply was unusable, or null when it parsed. */
  truncationReason: CrossReferenceGenerationLoss['reason'] | null;
}

/**
 * The whole save: filter, collapse on the constrained key, then upsert.
 *
 * Kept free of logging so a test can assert the outcome directly; the service
 * method logs it through `describeCrossReferenceSave`.
 */
export async function saveCrossReferenceRows(
  client: CrossReferenceSaveClient,
  sourceReference: string,
  crossRefs: readonly z.infer<typeof CrossReferenceSchema>[],
  options: {
    sourceText?: string;
    batchSize?: number;
    lostToTruncation?: number;
    truncationReason?: CrossReferenceGenerationLoss['reason'] | null;
  } = {},
): Promise<CrossReferenceSaveOutcome> {
  const resolvable = crossRefs.filter((ref) => isResolvableVerseReference(ref.reference));
  const inserts: CrossReferenceInsert[] = resolvable.map((ref) => {
    const row: CrossReferenceInsert = {
      source_reference: sourceReference,
      target_reference: ref.reference,
      connection_type: ref.connectionType,
      strength: ref.strength,
      // A curated row is a person's text, not model output. The comment on
      // `cross_references.source` already names `curated`; this is the path
      // that writes it.
      source: ref.curated === true ? 'curated' : 'api_generated',
      source_text: options.sourceText ?? '',
      target_text: ref.text || '',
      verified: false,
    };
    // Only a demoted type carries a note, so an ordinary upsert leaves the
    // column alone instead of clearing an imported row's provenance note.
    if (ref.demotionNote) row.notes = ref.demotionNote;
    return row;
  });

  const deduped = dedupeCrossReferenceBatch(inserts);
  const upsert = await upsertCrossReferenceBatches(client, deduped.rows, options.batchSize);

  const status: CrossReferenceSaveStatus =
    upsert.attempted === 0
      ? 'skipped'
      : upsert.failedBatches === 0
        ? deduped.collapsed > 0
          ? 'deduplicated'
          : 'saved'
        : upsert.saved > 0
          ? 'partial'
          : 'failed';

  return {
    ...upsert,
    sourceReference,
    status,
    proposed: crossRefs.length,
    droppedUnresolvable: crossRefs.length - resolvable.length,
    collapsed: deduped.collapsed,
    lostToTruncation: Math.max(0, Math.trunc(options.lostToTruncation ?? 0)),
    truncationReason: options.truncationReason ?? null,
  };
}

/**
 * The one place the outcome becomes a log line. A rejected batch is a `warn`
 * and never borrows the word "Saved" for rows it did not write.
 */
export function describeCrossReferenceSave(outcome: CrossReferenceSaveOutcome): {
  level: 'info' | 'warn';
  message: string;
} {
  const dropNote =
    outcome.droppedUnresolvable > 0
      ? ` Dropped ${outcome.droppedUnresolvable} target(s) that are not resolvable verses.`
      : '';
  const collapseNote =
    outcome.collapsed > 0
      ? ` Collapsed ${outcome.collapsed} duplicate-key row(s) before upsert, keeping the strongest.`
      : '';
  // A model reply that could not be parsed contributes no rows at all, so the
  // loss has to be reported here or it is invisible: the old code silently
  // kept at most twenty regexed references and stamped them with metadata the
  // model never emitted.
  const lossNote =
    outcome.lostToTruncation > 0
      ? ` Discarded ${outcome.lostToTruncation} proposal(s) from an unusable ${outcome.truncationReason === 'length' ? 'truncated' : 'malformed'} model reply; none were stored and no strength or connection type was invented.`
      : '';

  if (outcome.status === 'skipped') {
    return {
      level: 'info',
      message: `No cross-references to save for ${outcome.sourceReference}.${dropNote}${lossNote}`,
    };
  }

  const first = outcome.failures[0];
  const firstError = first ? ` (${first.code ?? 'no code'}: ${first.message})` : '';

  if (outcome.status === 'failed') {
    return {
      level: 'warn',
      message: `Failed to save cross-references for ${outcome.sourceReference}: ${outcome.failedBatches} of ${outcome.batches} batch(es) rejected, 0 of ${outcome.attempted} row(s) written${firstError}.${collapseNote}${dropNote}${lossNote}`,
    };
  }

  if (outcome.status === 'partial') {
    return {
      level: 'warn',
      message: `Saved ${outcome.saved} of ${outcome.attempted} cross-reference row(s) for ${outcome.sourceReference}; ${outcome.failedBatches} of ${outcome.batches} batch(es) failed${firstError}.${collapseNote}${dropNote}${lossNote}`,
    };
  }

  return {
    level: 'info',
    message: `Saved ${outcome.saved} cross-reference(s) for ${outcome.sourceReference} to database.${collapseNote}${dropNote}${lossNote}`,
  };
}

/* -------------------------------------------------------------------------- */
/* AI cross-reference reply parsing                                           */
/* -------------------------------------------------------------------------- */

/** Why an AI cross-reference reply could not be used, and what it named. */
export interface CrossReferenceGenerationLoss {
  /**
   * `length` means the provider hit the output cap (`finish_reason: 'length'`);
   * `malformed-json` means the reply stopped for another reason but did not
   * parse. They are different failures and the log says which happened.
   */
  reason: 'length' | 'malformed-json';
  /** Proposals the partial reply named. None of them are stored. */
  proposals: number;
  /** The provider's raw `finish_reason`, for the log line. */
  finishReason: string | null;
}

export interface CrossReferenceReplyParseResult {
  /** Model-asserted proposals, or `[]` when the reply was unusable. */
  rows: unknown[];
  loss: CrossReferenceGenerationLoss | null;
}

/**
 * Parse one AI cross-reference reply and, when it is unusable, count what it
 * named without keeping any of it.
 *
 * A truncated reply used to be regexed for `"reference"` values and every
 * recovered row was stamped `thematic`/`moderate` — metadata the model never
 * emitted, saved as `api_generated` and ranked as if the model had asserted a
 * moderate strength. Nothing is recovered now: an unusable reply contributes
 * no rows, and the caller reports `loss.proposals` through the save path.
 */
export function parseCrossReferenceReply(
  content: string,
  finishReason: string | null,
): CrossReferenceReplyParseResult {
  let jsonStr = content.trim();
  if (jsonStr.startsWith('```')) {
    jsonStr = jsonStr.replace(/```json\n?/g, '').replace(/```\n?/g, '');
  }

  // The array may be embedded in prose. On a truncated reply there is no
  // closing `]`, so this leaves the whole content in place and `JSON.parse`
  // fails below instead of matching a shorter inner array.
  const arrayMatch = jsonStr.match(/\[[\s\S]*\]/);
  if (arrayMatch) {
    jsonStr = arrayMatch[0];
  }

  try {
    const parsed: unknown = JSON.parse(jsonStr);
    if (Array.isArray(parsed)) {
      return { rows: parsed, loss: null };
    }
  } catch {
    // Falls through to the loss report.
  }

  const proposals = (content.match(/"reference"\s*:\s*"/g) ?? []).length;
  return {
    rows: [],
    loss: {
      reason: finishReason === 'length' ? 'length' : 'malformed-json',
      proposals,
      finishReason,
    },
  };
}

/**
 * The verse payload every provider path returns. It deliberately carries no
 * `language` field: the language is implied by the requested version, and
 * callers must not have to invent one to satisfy `BiblicalText`.
 */
/* -------------------------------------------------------------------------- */
/* Generated connection types                                                 */
/* -------------------------------------------------------------------------- */

/**
 * The connection types a machine may emit.
 *
 * `fulfillment` is deliberately absent. A fulfilment row asserts that one
 * passage predicts an event and another reports the prediction coming true,
 * and that is not checkable from the two references: the first has to be read
 * as a prediction, which needs the author's intent rather than the text. The
 * model cannot do it either. Measured against the live corpus on 2026-12-06,
 * the six `fulfillment` rows it had written that day were all shared imagery:
 * "The LORD is my shepherd" (Psalms 23:1) was promoted to the fulfilment of
 * John 10:11, John 10:14, Hebrews 13:20, 1 Peter 2:25 and Revelation 7:17, and
 * John 3:16 to Revelation 21:4. An "Old Testament source, New Testament target"
 * test would have blessed every one of them, so there is no structural check
 * standing behind the label.
 *
 * The type stays valid in `cross_references` and in `CrossReferenceSchema`: the
 * curated block in `findCuratedCrossReferences` holds real pairs (Isaiah 53:5
 * to 1 Peter 2:24 and Matthew 8:17; Revelation 21:4 to Isaiah 25:8), and a
 * person wrote them. What this list removes is the machine's ability to add to
 * them.
 */
export const GENERATED_CONNECTION_TYPES = [
  'direct-quote',
  'allusion',
  'thematic',
  'parallel',
] as const;

export type GeneratedConnectionType = (typeof GENERATED_CONNECTION_TYPES)[number];

/**
 * The prompt's `connectionType` union, rendered from the list above so the
 * instruction the model reads cannot drift from the vocabulary the mapper and
 * the schema accept.
 */
export const GENERATED_CONNECTION_TYPE_PROMPT = GENERATED_CONNECTION_TYPES.map(
  (type) => `"${type}"`,
).join(' | ');

/** One model-emitted type, and the type the generator is allowed to store. */
export interface GeneratedConnectionTypeMapping {
  connectionType: GeneratedConnectionType;
  /**
   * Set when the model named a type the generator does not emit. The caller
   * keeps the claim (and the model's reason) on the row instead of dropping
   * it, so a demotion is visible to a reader rather than silent.
   */
  demotedFrom: 'fulfillment' | null;
}

/**
 * Map one model-emitted `connectionType` onto the generated vocabulary.
 *
 * The first four rules are the mapping that has always run. The `fulfill*` /
 * `prophecy` branch used to return `fulfillment`; it now returns `thematic` and
 * records the demotion, because shared imagery is what the model actually
 * emits for that word.
 */
export function mapGeneratedConnectionType(type: string): GeneratedConnectionTypeMapping {
  const normalized = String(type ?? '').toLowerCase();
  // `quot` matches quote/quotation/quoted; the old `quote` test silently sent
  // "quotation" to the thematic fallback. `fulfil` matches both spellings
  // (fulfilment and fulfillment) so the demotion cannot be dodged by an `l`.
  if (normalized.includes('quot') || normalized.includes('citation')) {
    return { connectionType: 'direct-quote', demotedFrom: null };
  }
  if (normalized.includes('allusion') || normalized.includes('echo')) {
    return { connectionType: 'allusion', demotedFrom: null };
  }
  if (normalized.includes('parallel') || normalized.includes('synoptic')) {
    return { connectionType: 'parallel', demotedFrom: null };
  }
  if (normalized.includes('fulfil') || normalized.includes('prophecy')) {
    return { connectionType: 'thematic', demotedFrom: 'fulfillment' };
  }
  return { connectionType: 'thematic', demotedFrom: null };
}

/**
 * The note stored on a demoted row. It quotes the model's own reason, because
 * that sentence is the only record of what the model thought it was doing.
 */
export function demotedConnectionTypeNote(reason: string | undefined): string {
  const stated =
    typeof reason === 'string' && reason.trim() !== '' ? ` Model reason: ${reason.trim()}` : '';
  return `Model named connection type "fulfillment"; stored as thematic because a machine cannot verify a prophecy-fulfilment claim.${stated}`;
}

/**
 * The prompt sent to the model for one passage.
 *
 * Exported so a test can assert on the literal string: the vocabulary in the
 * prompt is the contract, and `fulfillment` must never reappear in it.
 */
export function crossReferenceGenerationPrompt(reference: string, verseText: string): string {
  return `You are a biblical scholar finding cross-references for this passage:

Reference: ${reference}
Text: ${verseText}

Return ONLY a JSON array of the 20 strongest cross-references, with no more than 20 entries. Each entry has:
{
  "reference": "Jeremiah 49:14",
  "connectionType": ${GENERATED_CONNECTION_TYPE_PROMPT},
  "strength": "strong" | "moderate" | "weak",
  "reason": "at most 12 words"
}

Do not include a "text" field. Rank direct quotes and allusions first, then the strongest thematic and parallel connections. Include both close connections (strong) and distant but meaningful connections (weak). Return the JSON array only.`;
}

export interface VerseText {
  reference: string
  text: string
  version: string
}

export type VerseFetchOutcome =
  | { ok: true; verse: VerseText }
  | { ok: false; reason: VerseFetchFailureReason }

/**
 * Provider failures worth retrying. A 404/400/422 is a definitive answer
 * ("no such verse"); 401/403 (missing or exhausted credentials, quota),
 * 408/425/429 and 5xx are the provider declining to answer, which says
 * nothing about whether the verse exists.
 */
function isTransientStatus(status: number): boolean {
  return (
    status === 401 ||
    status === 403 ||
    status === 408 ||
    status === 425 ||
    status === 429 ||
    status >= 500
  )
}

export class VerseOutOfRangeError extends Error {
  constructor(
    public readonly book: string,
    public readonly chapter: number,
    public readonly requestedVerse: number,
    public readonly maxVerse: number,
  ) {
    super(`Requested verse ${book} ${chapter}:${requestedVerse} exceeds available verse count (${maxVerse})`);
    this.name = 'VerseOutOfRangeError';
  }
}

interface CacheEntry {
  data: any;
  timestamp: number;
  ttl: number; // Time to live in milliseconds
}

export class BibleDataService {
  private cache = new Map<string, CacheEntry>();
  /**
   * Set when the database has no `greek_occurrences.text_base` (the TR
   * migration has not been applied). Greek reads then query without the column
   * and treat every row as pre-migration `na`; the flag is never used to
   * relabel rows once the column exists.
   */
  private greekTextBaseColumnMissing = false;
  private readonly DEFAULT_TTL = 1000 * 60 * 60; // 1 hour for verses
  private readonly ORIGINAL_LANG_TTL = 1000 * 60 * 60 * 24; // 24 hours for original language (rarely changes)
  private readonly CROSSREF_TTL = 1000 * 60 * 60 * 24; // 24 hours for cross-references
  private readonly MAX_CACHE_SIZE = 1000; // Prevent memory bloat
  private cleanupInterval: NodeJS.Timeout | null = null;
  
  constructor() {
    // Start periodic cache cleanup (every 5 minutes)
    if (typeof window === 'undefined') {
      // Server-side: use setInterval
      this.cleanupInterval = setInterval(() => {
        this.cleanExpiredCache();
      }, 1000 * 60 * 5);
      // A cache sweep must not be the reason a process outlives its work. On a
      // server this fires as usual; in a script or test that has finished its
      // reads, the unref'd timer lets the event loop drain instead of holding
      // it for up to five minutes.
      this.cleanupInterval.unref();
    }
  }
  
  /**
   * Get from cache if valid, otherwise return null
   */
  private getCached<T>(key: string): T | null {
    const entry = this.cache.get(key);
    if (!entry) return null;
    
    // Check if expired
    const now = Date.now();
    if (now - entry.timestamp > entry.ttl) {
      this.cache.delete(key);
      return null;
    }
    
    return entry.data as T;
  }
  
  /**
   * Set cache with TTL
   */
  private setCache(key: string, data: any, ttl: number = this.DEFAULT_TTL): void {
    // Evict oldest entries if cache is too large
    if (this.cache.size >= this.MAX_CACHE_SIZE) {
      const entries = Array.from(this.cache.entries());
      entries.sort((a, b) => a[1].timestamp - b[1].timestamp);
      // Remove oldest 20%
      const toRemove = Math.floor(this.MAX_CACHE_SIZE * 0.2);
      for (let i = 0; i < toRemove; i++) {
        this.cache.delete(entries[i][0]);
      }
    }
    
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      ttl,
    });
  }
  
  /**
   * Clear expired entries (call periodically)
   */
  private cleanExpiredCache(): void {
    const now = Date.now();
    for (const [key, entry] of this.cache.entries()) {
      if (now - entry.timestamp > entry.ttl) {
        this.cache.delete(key);
      }
    }
  }
  
  /**
   * Normalize translation names from Bible API to our schema enum values
   */
  private normalizeVersion(translationName: string | undefined | null): 'ESV' | 'NIV' | 'KJV' | 'NASB' {
    if (!translationName) return 'KJV';
    
    const normalized = translationName.toLowerCase().trim();
    
    // Map common translation names to our enum values
    if (normalized.includes('esv') || normalized.includes('english standard')) {
      return 'ESV';
    }
    if (normalized.includes('niv') || normalized.includes('new international')) {
      return 'NIV';
    }
    if (normalized.includes('nasb') || normalized.includes('new american standard')) {
      return 'NASB';
    }
    if (normalized.includes('kjv') || normalized.includes('king james')) {
      return 'KJV';
    }
    // World English Bible (WEB) - map to KJV for our schema since we don't have WEB in enum
    // WEB is similar to modern translations but public domain
    if (normalized.includes('world english') || normalized.includes('web')) {
      return 'KJV'; // Use KJV as closest match for public domain translations
    }
    
    // Default to KJV for unknown translations
    return 'KJV';
  }
  
  /**
   * Map our version codes to bible-api.com supported translations
   * bible-api.com supports: kjv, web (and maybe others, but these are reliable)
   */
  private mapVersionToBibleAPI(version: string): string {
    const v = version.toLowerCase();
    // bible-api.com doesn't support ESV, NIV, NASB
    // Map to closest supported translation
    if (v === 'esv' || v === 'niv' || v === 'nasb') {
      // Use WEB (World English Bible) as default since it's modern and close to ESV
      return 'web';
    }
    if (v === 'kjv') {
      return 'kjv';
    }
    // Default to WEB for unknown versions
    return 'web';
  }

  /**
   * Fetch verse from ESV API if key is available
   */
  private async getVerseFromESV(reference: string): Promise<z.infer<typeof BiblicalTextSchema> | null> {
    const ESV_API_KEY = process.env.ESV_API_KEY;
    if (!ESV_API_KEY) {
      return null; // No ESV API key, skip
    }

    try {
      const formattedRef = reference.replace(/ /g, '+');
      const response = await fetch(
        `https://api.esv.org/v3/passage/text/?q=${formattedRef}&include-headings=false&include-footnotes=false&include-verse-numbers=true&include-short-copyright=false&include-passage-references=false`,
        {
          headers: {
            'Authorization': `Token ${ESV_API_KEY}`,
          },
        }
      );

      if (!response.ok) {
        return null;
      }

      const data = await response.json();
      const text = data.passages?.[0]?.trim() || '';
      
      if (!text) {
        return null;
      }

      return BiblicalTextSchema.parse({
        reference: reference,
        text: text,
        version: 'ESV',
        language: 'translation',
      });
    } catch (error) {
      logger.warn('ESV API error:', error);
      return null;
    }
  }

  /**
   * Fetch one verse while preserving *why* it was unavailable.
   *
   * Chapter assembly must distinguish a provider saying "this verse does not
   * exist" (a definitive absence, which ends the chapter) from a provider
   * failing to answer at all (429/5xx/timeout). The latter is transient and
   * must never be mistaken for the end of a chapter.
   *
   * `skipPrimary` exists for one case: a chapter read that already attempted
   * the edition's own provider once. Repeating that attempt per verse is the
   * amplification this route's chapter assembly is written to avoid (an ESV
   * chapter whose upstream call failed would otherwise ask the ESV API once
   * per verse before falling back). The fallback is still labelled, so the
   * reader is told which text they are receiving.
   */
  async getVerseResult(
    reference: string,
    version: string = 'ESV',
    options: { skipPrimary?: boolean } = {},
  ): Promise<VerseFetchOutcome> {
    const normalizedVersion = version.toUpperCase()

    if (normalizedVersion === 'ESV') {
      if (options.skipPrimary) {
        const web = await this.fetchWebVerse(reference)
        return web.ok ? web : { ok: false, reason: 'transient' }
      }
      const esvVerse = await this.fetchEsVerseResult(reference)
      if (esvVerse.ok) {
        return {
          ok: true,
          verse: {
            reference,
            text: esvVerse.text,
            version: 'ESV',
          },
        }
      }
      const fallback = await this.fetchWebVerse(reference)
      if (fallback.ok) {
        return fallback
      }
      return this.combineFailedOutcomes(esvVerse, fallback)
    }

    if (normalizedVersion === 'NASB') {
      const nasbVerse = await this.fetchFromBibleApiResult(reference, 'NASB')
      if (nasbVerse.ok) {
        return nasbVerse
      }
      const fallback = await this.fetchWebVerse(reference)
      if (fallback.ok) {
        return { ok: true, verse: { ...fallback.verse, version: 'NASB*' } }
      }
      return this.combineFailedOutcomes(nasbVerse, fallback)
    }

    if (normalizedVersion === 'KJV') {
      // helloao is the primary KJV source because bible-api.com now answers
      // 429 to everything from this deployment. The old chain stays behind it
      // as a resilience path; a WEB answer is still marked `KJV*`.
      const { fetchPublicDomainVerse } = await import('@/lib/services/public-domain-english')
      const helloao = await fetchPublicDomainVerse(reference, 'KJV')
      if (helloao) {
        return { ok: true, verse: helloao }
      }
      const kjv = await this.fetchFromBibleApiResult(reference, 'KJV')
      if (kjv.ok) {
        return kjv
      }
      const fallback = await this.fetchFromOpenLbResult(reference, 'kjv')
      if (fallback.ok) {
        return fallback
      }
      const web = await this.fetchWebVerse(reference)
      if (web.ok) {
        return { ok: true, verse: { ...web.verse, version: 'KJV*' } }
      }
      return this.combineFailedOutcomes(kjv, fallback, web)
    }

    if (normalizedVersion === 'CSB') {
      const web = await this.fetchWebVerse(reference)
      if (web.ok) {
        return { ok: true, verse: { ...web.verse, version: 'CSB*' } }
      }
      const nasb = await this.fetchFromBibleApiResult(reference, 'NASB')
      if (nasb.ok) {
        return nasb
      }
      return this.combineFailedOutcomes(web, nasb)
    }

    // WEB is a public-domain edition served as one helloao document. Reading a
    // whole chapter to answer one verse is still one upstream call, and it
    // replaces an N-call provider that rate-limits the deployment.
    if (normalizedVersion === 'WEB') {
      const web = await this.fetchWebVerse(reference)
      if (web.ok) {
        return web
      }
      return { ok: false, reason: 'transient' }
    }

    if (normalizedVersion === 'NLT' || normalizedVersion === 'NIV' || normalizedVersion === 'NRSVUE') {
      const { fetchLicensedVerse } = await import('@/lib/services/licensed-english')
      const label = normalizedVersion === 'NRSVUE' ? 'NRSVue' : normalizedVersion
      const licensed = await fetchLicensedVerse(label, reference)
      if (licensed.ok) {
        return { ok: true, verse: { reference, text: licensed.data, version: label } }
      }
      // A missing API key is definitive; a provider miss may be temporary.
      return { ok: false, reason: licensed.reason === 'missing-key' ? 'absent' : 'transient' }
    }

    if (normalizedVersion === 'AIV') {
      const verse = await this.fetchAivVerse(reference)
      return verse ? { ok: true, verse } : { ok: false, reason: 'absent' }
    }

    if (normalizedVersion === 'VUL' || normalizedVersion === 'VULGATE' || normalizedVersion === 'CLEMENTINE') {
      const { fetchVulgateVerse } = await import('@/lib/services/vulgate')
      const verse = await fetchVulgateVerse(reference)
      return verse ? { ok: true, verse } : { ok: false, reason: 'absent' }
    }

    // Every public-domain edition read from bible.helloao.org. The id lives on
    // the edition table (`upstreamId`), so adding an edition there is enough to
    // make it readable here; this branch is the one place the provider is
    // named. WEB, KJV, NASB, CSB and VUL are answered above by their own
    // chains, so only the editions without a legacy path reach it.
    if (editionForCode(normalizedVersion)?.upstreamId) {
      const edition = editionForCode(normalizedVersion)!
      const { fetchPublicDomainVerse } = await import('@/lib/services/public-domain-english')
      const verse = await fetchPublicDomainVerse(reference, edition.code)
      return verse
        ? { ok: true, verse: { ...verse, version: edition.code } }
        : { ok: false, reason: 'transient' }
    }

    return this.fetchFromBibleApiResult(reference, normalizedVersion)
  }

  async getVerse(reference: string, version: string = 'ESV'): Promise<VerseText | null> {
    const result = await this.getVerseResult(reference, version)
    if (result.ok) {
      return result.verse
    }
    return this.noVerseAvailable(reference)
  }

  /**
   * Read several references in one provider round, in the same order.
   *
   * The topic path needs up to eight verses after its AIV ranking has chosen
   * them. Eight parallel `getVerse` calls work on the public-domain editions
   * (they share one memoised chapter document), but they are eight requests to
   * the ESV API and a burst of eight is what made that API answer in three or
   * four seconds -- or fail -- where one request answers in about a quarter
   * second. The ESV API's `q` parameter accepts semicolon-separated passages
   * and returns one `passages` entry per reference, so ESV is read once.
   *
   * A failed or misaligned answer returns `null` at the affected index, never a
   * different edition and never a shifted verse. The caller shows that verse's
   * AIV text and marks it. Everything else keeps the `getVerse` path, because
   * its memoised chapter document is already the cheap read.
   */
  async getVerses(
    references: readonly string[],
    version: string = 'ESV',
  ): Promise<Array<VerseText | null>> {
    if (references.length === 0) return []
    // A repeat of the same question (or a retry) must not pay the provider
    // round again. The cache is process-wide and keyed by `(version,
    // reference)`; it holds public verse text only, never reader data, and an
    // entry is stored only when the provider's answer names the requested
    // edition. See `lib/services/edition-verse-cache.ts` for the invalidation
    // rule and the ESV licence bounds.
    const cached = cachedEditionVerses(version, references)
    const missing = references.flatMap((reference, index) =>
      cached[index] ? [] : [{ reference, index }],
    )
    if (missing.length === 0) return cached

    const answers =
      version.toUpperCase() !== 'ESV'
        ? await Promise.all(missing.map(({ reference }) => this.getVerse(reference, version)))
        : await this.fetchEsVerses(missing.map(({ reference }) => reference))
    rememberEditionVerses(version, answers)
    for (let at = 0; at < missing.length; at += 1) {
      cached[missing[at].index] = answers[at] ?? null
    }
    return cached
  }

  /**
   * One whole chapter from the public-domain chapter document, or `null`.
   *
   * `fetchPublicDomainVerse` requires a `:verse` suffix, so asking it for
   * `John 1` returns null without a request. The chapter document is the same
   * helloao read — `fetchPublicDomainVerse` is a lookup inside it — and it is
   * memoised for five minutes, so a chapter read costs one upstream request
   * rather than one per turn.
   *
   * Only a single chapter is accepted (`John 1`, `1 John 2`). A range
   * (`John 1-3`), a list (`John 1,3`) or a verse (`John 1:1`) returns `null`
   * and keeps the path it had: the chapter fetcher reads one chapter, and
   * silently returning the first of a range would be worse than the request.
   *
   * Editions with no helloao document (ESV, VUL, the licensed editions) return
   * `null` without a request, so their callers keep the chain they already
   * use. AIV is the exception: it has no provider at all, and its chapter is
   * read from the stored corpus by `getChapterRead` below.
   */
  async getChapter(
    reference: string,
    version: string = 'ESV',
  ): Promise<Array<{ verse: number; text: string }> | null> {
    const normalizedVersion = version.toUpperCase()
    const singleChapter =
      /\s\d{1,3}\s*$/.test(reference) &&
      !reference.includes(':') &&
      !/[;,]/.test(reference) &&
      !/[–—-]/.test(reference)
    if (!singleChapter) return null

    // AIV has no public-domain document and no provider (the translation route
    // is the writer, not a read path), so a whole chapter used to have no read
    // at all: the public-domain map has no AIV id and `fetchAivVerse` refuses a
    // reference without a `:`.
    if (normalizedVersion === 'AIV') {
      const read = await this.getChapterRead(reference, normalizedVersion)
      // A bare verse list cannot report a gap, and printing 30 of Genesis 1's
      // 31 verses under this return shape would read as the whole chapter. The
      // chapter is served whole or not at all; `getChapterRead` is the caller
      // that can name what is absent.
      return read && read.missing.length === 0 && read.duplicates.length === 0
        ? read.verses
        : null
    }

    // NASB and CSB are served from the WEB document; every other code is its
    // own public-domain edition. The map is the authority, so the Latin
    // Vulgate (deliberately absent from it) keeps `lib/services/vulgate.ts`.
    const publicDomainCode =
      normalizedVersion === 'NASB' || normalizedVersion === 'CSB' ? 'WEB' : normalizedVersion
    const { fetchPublicDomainChapter, publicDomainTranslationId } = await import(
      '@/lib/services/public-domain-english'
    )
    if (!publicDomainTranslationId(publicDomainCode)) return null

    const verses = await fetchPublicDomainChapter(reference, publicDomainCode)
    return verses && verses.length > 0 ? verses : null
  }

  /**
   * One whole chapter, with the verses this read could not print.
   *
   * A chapter has exactly one assembler in this repo: `buildChapterPassage` in
   * `lib/services/chapter-passage.ts`, the reader page's own path. It versifies
   * the stored source into English numbering, reads the cached AIV renderings
   * for the verses that edition prints, and names the edition's omitted slots
   * (`omittedVerseNumbers`) and the rows that repeat another verse's rendering
   * (`sharedVerseAivDuplicates`). This method delegates to it rather than
   * assembling a second time, so a chapter in Ask and the same chapter on
   * `/read/<book>/<chapter>` cannot disagree about which verses are missing,
   * duplicated or withheld.
   *
   * Building that payload needs the source occurrence read, so this costs the
   * reader page's own 2–3 PostgREST requests (measured 2026-12-07: Genesis 1
   * 439 ms / 2 requests, John 14 202 ms / 3, Psalms 119 745 ms / 3, warm
   * process). It is not a provider round and never a model call — every byte is
   * stored text — and it is bounded by the chapter, at most 176 display
   * verses. The uncached function is called on purpose: the cached wrapper
   * needs a Next request context, and this method is also reached from scripts
   * and tests that have none.
   *
   * AIV is the only edition this method can assemble: the reader service is
   * AIV-only by construction (it reads `cached_translations` at
   * `translation_style = 'theological'`, `generation_mode = 'auto'`). Every
   * other edition keeps `getChapter`, which answers from its own provider or
   * returns `null`; nothing here ever relabels one edition's text as another.
   */
  async getChapterRead(reference: string, version: string = 'ESV'): Promise<ChapterRead | null> {
    const normalizedVersion = version.toUpperCase()
    if (normalizedVersion !== 'AIV') {
      const verses = await this.getChapter(reference, normalizedVersion)
      return verses && verses.length > 0 ? { verses, missing: [], duplicates: [] } : null
    }

    const match = /^(.*\S)\s+(\d{1,3})\s*$/.exec(reference.trim())
    if (!match) return null
    const bookKey = canonicalBookKey(match[1] ?? '')
    const { BIBLE_BOOKS } = await import('@/lib/constants/books')
    const book = BIBLE_BOOKS.find((item) => canonicalBookKey(item.name) === bookKey)
    const chapter = Number(match[2])
    if (!book || !Number.isInteger(chapter) || chapter < 1 || chapter > book.chapters) return null

    const { loadChapterPassageUncached } = await import('@/lib/services/chapter-passage')
    let passage
    try {
      passage = await loadChapterPassageUncached(book.name, chapter)
    } catch (error) {
      // A chapter whose source units cannot be versified is a read failure, not
      // an empty chapter: `passageVerses` throws rather than shift a verse.
      logger.warn(`AIV chapter read for ${book.name} ${chapter} failed:`, error)
      return null
    }

    if (passage.aivStatus !== 'ok') {
      // `read-failed` and `unconfigured` are not "nothing stored": saying the
      // text does not exist when the store could not be read would be a false
      // claim, so the caller gets the miss it already handles.
      logger.warn(
        `AIV chapter read for ${book.name} ${chapter} could not read the cache (${passage.aivStatus}).`,
      )
      return null
    }

    const served = new Set(passage.aiv.map((row) => row.verse))
    const duplicates = passage.aivDuplicates.map(({ verse, sameAs }) => ({ verse, sameAs }))
    const repeated = new Set(duplicates.map((entry) => entry.verse))
    const missing = passage.verses
      .map((entry) => entry.verse)
      .filter((verse) => !served.has(verse) && !repeated.has(verse))

    return {
      verses: passage.aiv.map(({ verse, text }) => ({ verse, text })),
      missing,
      duplicates,
    }
  }

  /**
   * Combine provider misses: any transient failure outranks a definitive
   * absence, because the verse may still exist.
   */
  private combineFailedOutcomes(
    ...outcomes: Array<{ ok: false; reason: VerseFetchFailureReason }>
  ): VerseFetchOutcome {
    return outcomes.some((outcome) => outcome.reason === 'transient')
      ? { ok: false, reason: 'transient' }
      : { ok: false, reason: 'absent' }
  }

  /**
   * Read cross-references for `reference`. This never writes to the corpus.
   *
   * It used to generate on a cache miss and then persist every generated row
   * through `saveCrossReferencesToDatabase` from a request that only displays
   * them. Measured 2026-12-06: five page views of `/search?tab=crossrefs`
   * wrote 50 `source = 'api_generated', verified = false` rows, and an
   * automated crawl did the same on every cold instance, because `CROSSREF_TTL`
   * only suppresses a repeat inside one process. A read must never write.
   *
   * Generation still happens here — the reader sees the same rows in the same
   * order — but the rows exist only for this response and the in-process read
   * cache. Persisting them is a separate, deliberate operation:
   * `persistGeneratedCrossReferences`.
   */
  async getCrossReferences(reference: string): Promise<CrossReferenceEvidence[]> {
    const cacheKey = `crossref-${reference}`;
    const cached = this.getCached<CrossReferenceEvidence[]>(cacheKey);
    if (cached) {
      return cached;
    }

    try {
      // 1. Check database first for existing cross-references.
      const dbRefs = await this.getCrossReferencesFromDatabase(reference);

      // 2. Fetch from APIs to get the comprehensive set. Nothing generated in
      //    this request has been checked by anyone, so it is unverified
      //    evidence and is returned only — never stored.
      const { parsed } = await this.generateCrossReferences(reference);

      // 3. Combine database and API results, deduplicate, and order by
      //    provenance and semantic strength.
      const uniqueRefs = this.combineCrossReferences(dbRefs, parsed);

      // 4. Cache and return. The cache is per process and expires; it is a
      //    read cache, not a durable write.
      this.setCache(cacheKey, uniqueRefs, this.CROSSREF_TTL);
      return uniqueRefs;
    } catch (error) {
      logger.error('Error fetching cross-references:', error);
      return [];
    }
  }

  /**
   * Generate cross-references and persist them. The only path that writes a
   * generated row.
   *
   * It is a separate method, not an option on `getCrossReferences`, so a
   * display caller cannot turn a read into a write by passing a flag: a caller
   * that wants to persist has to name this operation, and the route that
   * exposes it is secret-gated
   * (`app/api/admin/cross-references/regenerate/route.ts`).
   */
  async persistGeneratedCrossReferences(
    reference: string,
  ): Promise<{
    crossReferences: CrossReferenceEvidence[];
    save: CrossReferenceSaveOutcome | null;
  }> {
    const dbRefs = await this.getCrossReferencesFromDatabase(reference);
    const { parsed, loss } = await this.generateCrossReferences(reference);
    const crossReferences = this.combineCrossReferences(dbRefs, parsed);

    // Keep the read cache consistent with the rows just written, so the next
    // read on this instance does not answer from a pre-write snapshot.
    this.setCache(`crossref-${reference}`, crossReferences, this.CROSSREF_TTL);

    const save = await this.saveCrossReferencesToDatabase(reference, parsed, loss);
    return { crossReferences, save };
  }

  /**
   * Generate the live sources and normalise them to evidence. Shared by the
   * read and the explicit write so both see the same rows; nothing is
   * persisted here.
   */
  private async generateCrossReferences(reference: string): Promise<{
    parsed: CrossReferenceEvidence[];
    loss: CrossReferenceGenerationLoss | null;
  }> {
    let aiLoss: CrossReferenceGenerationLoss | null = null;
    const allCrossRefs = await this.findComprehensiveCrossReferences(reference, (loss) => {
      aiLoss = loss;
    });

    const parsed: CrossReferenceEvidence[] = allCrossRefs.map((ref) => ({
      ...CrossReferenceSchema.parse(ref),
      verified: false,
      source: null,
    }));

    return { parsed, loss: aiLoss };
  }

  /** Combine stored rows with generated ones, deduplicate, then order. */
  private combineCrossReferences(
    dbRefs: CrossReferenceEvidence[],
    parsed: CrossReferenceEvidence[],
  ): CrossReferenceEvidence[] {
    return orderCrossReferences(this.deduplicateCrossReferences([...dbRefs, ...parsed]));
  }

  /**
   * Parse reference to extract book, chapter, verse
   */
  private parseReference(ref: string): { book: string; bookRaw: string; chapter: number; verse: number } | null {
    // Extract book, chapter, verse from "John 1:14" format
    const match = ref.match(/^(.+?)\s+(\d+):(\d+)$/i);
    if (!match) return null;

    const bookRaw = match[1]?.replace(/\s+/g, ' ').trim() ?? '';
    const bookKey = bookRaw.replace(/\s+/g, '').toLowerCase();

    return {
      book: bookKey,
      bookRaw,
      chapter: parseInt(match[2], 10),
      verse: parseInt(match[3], 10),
    };
  }

  /**
   * Map book names to Unfolding Word format
   */
  private mapBookToUWFormat(book: string): string {
    const bookMap: Record<string, string> = {
      'genesis': 'gen',
      'exodus': 'exo',
      'leviticus': 'lev',
      'numbers': 'num',
      'deuteronomy': 'deu',
      'joshua': 'jos',
      'judges': 'jdg',
      'ruth': 'rut',
      '1samuel': '1sa', '1sam': '1sa',
      '2samuel': '2sa', '2sam': '2sa',
      '1kings': '1ki', '1kgs': '1ki',
      '2kings': '2ki', '2kgs': '2ki',
      '1chronicles': '1ch', '1chr': '1ch',
      '2chronicles': '2ch', '2chr': '2ch',
      'ezra': 'ezr',
      'nehemiah': 'neh',
      'esther': 'est',
      'job': 'job',
      'psalm': 'psa', 'psalms': 'psa',
      'proverbs': 'pro',
      'ecclesiastes': 'ecc',
      'songofsolomon': 'sng', 'songofsongs': 'sng', 'song': 'sng', 'canticles': 'sng',
      'isaiah': 'isa',
      'jeremiah': 'jer',
      'lamentations': 'lam',
      'ezekiel': 'ezk',
      'daniel': 'dan',
      'hosea': 'hos',
      'joel': 'jol',
      'amos': 'amo',
      'obadiah': 'oba',
      'jonah': 'jnh',
      'micah': 'mic',
      'nahum': 'nam',
      'habakkuk': 'hab',
      'zephaniah': 'zep',
      'haggai': 'hag',
      'zechariah': 'zec',
      'malachi': 'mal',
      'matthew': 'mat',
      'mark': 'mrk',
      'luke': 'luk',
      'john': 'jhn',
      'acts': 'act',
      'romans': 'rom',
      '1corinthians': '1co', '1cor': '1co',
      '2corinthians': '2co', '2cor': '2co',
      'galatians': 'gal',
      'ephesians': 'eph',
      'philippians': 'php',
      'colossians': 'col',
      '1thessalonians': '1th', '1thess': '1th',
      '2thessalonians': '2th', '2thess': '2th',
      '1timothy': '1ti', '1tim': '1ti',
      '2timothy': '2ti', '2tim': '2ti',
      'titus': 'tit',
      'philemon': 'phm',
      'hebrews': 'heb',
      'james': 'jas',
      '1peter': '1pe', '1pet': '1pe',
      '2peter': '2pe', '2pet': '2pe',
      '1john': '1jn',
      '2john': '2jn',
      '3john': '3jn',
      'jude': 'jud',
      'revelation': 'rev',
    };

    return bookMap[book.toLowerCase()] || book.toLowerCase();
  }

  /**
   * Determine if a verse contains Aramaic
   * Aramaic is found in: Daniel 2:4b-7:28, Ezra 4:8-6:18 and 7:12-26, Jeremiah 10:11
   */
  private isAramaicVerse(book: string, chapter: number, verse: number): boolean {
    const bookLower = book.toLowerCase();
    
    // Jeremiah 10:11 - single Aramaic verse
    if (bookLower.includes('jeremiah') || bookLower.includes('jer')) {
      return chapter === 10 && verse === 11;
    }
    
    // Daniel 2:4b through 7:28
    if (bookLower.includes('daniel') || bookLower.includes('dan')) {
      if (chapter === 2 && verse >= 4) return true;
      if (chapter >= 3 && chapter <= 6) return true;
      if (chapter === 7 && verse <= 28) return true;
    }
    
    // Ezra 4:8-6:18 and 7:12-26
    if (bookLower.includes('ezra') || bookLower.includes('ezr')) {
      if (chapter === 4 && verse >= 8) return true;
      if (chapter === 5) return true;
      if (chapter === 6 && verse <= 18) return true;
      if (chapter === 7 && verse >= 12 && verse <= 26) return true;
    }
    
    return false;
  }

  /**
   * Fetch from alternative API sources when Unfolding Word fails
   */
  private async fetchFromAlternativeSources(reference: string): Promise<z.infer<typeof OriginalLanguageWordSchema>[] | null> {
    // Try STEP Bible API as fallback
    try {
      const parsed = this.parseReference(reference);
      if (!parsed) return null;

      // STEP Bible format: Try multiple book name formats
      // Format: Book.Chapter.Verse (e.g., "John.3.16" or "jhn.3.16")
      const baseBook = (parsed.bookRaw || parsed.book || '').trim();
      const bookStep = baseBook
        ? baseBook.charAt(0).toUpperCase() + baseBook.slice(1)
        : baseBook;
      const otBooks = ['gen', 'exo', 'lev', 'num', 'deu', 'jos', 'jdg', 'rut', '1sa', '2sa', '1ki', '2ki', '1ch', '2ch', 'ezr', 'neh', 'est', 'job', 'psa', 'pro', 'ecc', 'sng', 'isa', 'jer', 'lam', 'ezk', 'dan', 'hos', 'jol', 'amo', 'oba', 'jnh', 'mic', 'nam', 'hab', 'zep', 'hag', 'zec', 'mal'];
      const bookUW = this.mapBookToUWFormat(parsed.book);
      const stepFormats = [
        bookStep ? `${bookStep}.${parsed.chapter}.${parsed.verse}`.replace(/ /g, '') : null,
        parsed.bookRaw ? `${parsed.bookRaw}.${parsed.chapter}.${parsed.verse}`.replace(/ /g, '') : null,
        bookUW ? `${bookUW}.${parsed.chapter}.${parsed.verse}` : null,
        parsed.book ? `${parsed.book}.${parsed.chapter}.${parsed.verse}`.replace(/ /g, '') : null,
      ].filter(Boolean) as string[];
      
      // Try each format
      for (const stepFormat of stepFormats) {
        try {
          const stepUrl = `https://www.stepbible.org/api/verse?ref=${stepFormat}&lang=eng`;
          
          const response = await fetch(stepUrl, {
            signal: AbortSignal.timeout(8000),
          });

          if (response.ok) {
            const data = await response.json();
            if (data.words && Array.isArray(data.words) && data.words.length > 0) {
              // Transform STEP Bible format to our schema
              return data.words.map((w: any) => ({
                word: w.text || w.original || '',
                originalLanguage: w.language?.toLowerCase() === 'hebrew' ? 'hebrew' : 
                                w.language?.toLowerCase() === 'aramaic' ? 'aramaic' : 'greek',
                transliteration: w.transliteration || '',
                strongsNumber: w.strongs || w.strongsNumber || '',
                definition: w.definition || w.gloss || '',
                parsing: w.parsing || w.morphology || {},
              })).filter((w: any) => w.word && w.word.trim().length > 0);
            }
          }
        } catch (formatError) {
          // Try next format
          continue;
        }
      }
    } catch (error) {
      console.warn('STEP Bible API failed:', error);
    }

    return null;
  }

  /**
   * Fetch original language data from Unfolding Word API
   * Supports: Greek (NT), Hebrew (OT), Aramaic (Daniel/Ezra/Jeremiah)
   */
  private async fetchFromUnfoldingWord(reference: string): Promise<z.infer<typeof OriginalLanguageWordSchema>[] | null> {
    try {
      const parsed = this.parseReference(reference);
      if (!parsed) return null;

      const cacheKey = `uw-${parsed.book}-${parsed.chapter}-${parsed.verse}`;
      const cached = this.getCached<z.infer<typeof OriginalLanguageWordSchema>[]>(cacheKey);
      if (cached) {
        return cached;
      }

      // Determine language: OT (Hebrew), NT (Greek), or Aramaic
      const otBooks = ['gen', 'exo', 'lev', 'num', 'deu', 'jos', 'jdg', 'rut', '1sa', '2sa', '1ki', '2ki', '1ch', '2ch', 'ezr', 'neh', 'est', 'job', 'psa', 'pro', 'ecc', 'sng', 'isa', 'jer', 'lam', 'ezk', 'dan', 'hos', 'jol', 'amo', 'oba', 'jnh', 'mic', 'nam', 'hab', 'zep', 'hag', 'zec', 'mal'];
      const bookUW = this.mapBookToUWFormat(parsed.book);
      const isOT = otBooks.includes(bookUW);
      
      // Check for Aramaic passages
      const isAramaic = this.isAramaicVerse(parsed.book, parsed.chapter, parsed.verse);
      
      // Unfolding Word module names:
      // - el-x-koine_ugnt for NT (Greek)
      // - hbo-x-masoretic_uhlt for OT (Hebrew)
      // Note: Unfolding Word doesn't have separate Aramaic module, Aramaic is in Hebrew OT module
      const uwModule = isOT ? 'hbo-x-masoretic_uhlt' : 'el-x-koine_ugnt';

      const chapterStr = String(parsed.chapter).padStart(2, '0');
      const chapterUnpadded = String(parsed.chapter);
      const chapterCacheKey = `uw-chapter-${uwModule}-${bookUW}-${chapterStr}`;
      let chapterData = this.getCached<Record<string, any>>(chapterCacheKey);

      // Try different URL formats - git.door43.org structure may vary
      // Updated to try more variations including unpadded chapter numbers
      const urls = [
        `https://git.door43.org/unfoldingWord/${uwModule}/raw/master/content/${bookUW}/${chapterStr}.json`,
        `https://git.door43.org/unfoldingWord/${uwModule}/raw/master/content/${bookUW}/${chapterUnpadded}.json`,
        `https://git.door43.org/unfoldingWord/${uwModule}/raw/branch/master/content/${bookUW}/${chapterStr}.json`,
        `https://git.door43.org/unfoldingWord/${uwModule}/raw/branch/master/content/${bookUW}/${chapterUnpadded}.json`,
        `https://git.door43.org/unfoldingWord/${uwModule}/raw/HEAD/content/${bookUW}/${chapterStr}.json`,
        `https://git.door43.org/unfoldingWord/${uwModule}/raw/HEAD/content/${bookUW}/${chapterUnpadded}.json`,
      ];

      if (!chapterData) {
        let response: Response | null = null;
        let lastError: unknown = null;

        for (const url of urls) {
          try {
            response = await fetch(url, {
              signal: AbortSignal.timeout(10000),
              redirect: 'follow',
            });

            if (response.ok) {
              break; // Found working URL
            }

            lastError = new Error(`HTTP ${response.status}`);
          } catch (error) {
            lastError = error;
            response = null;
          }

          // Be gentle with upstream API
          await new Promise((resolve) => setTimeout(resolve, 200));
        }

        if (!response || !response.ok) {
          console.warn(
            `Unfolding Word API returned ${response?.status || 'error'} for ${reference} (${bookUW} ${parsed.chapter}:${parsed.verse})`,
            lastError || '',
          );
          // Try alternative sources as fallback
          const fallbackData = await this.fetchFromAlternativeSources(reference);
          if (fallbackData) {
            return fallbackData;
          }
          return null;
        }

        const data = await response.json();
        const chapterCandidates = [
          data[String(parsed.chapter)],
          data[chapterStr],
          data[chapterUnpadded],
          data?.chapter,
          data?.verses,
          data,
        ].filter(Boolean);

        const resolvedChapter = chapterCandidates.find(
          (candidate) =>
            typeof candidate === 'object' &&
            candidate !== null &&
            (candidate?.[String(parsed.verse)] ||
              candidate?.[Number(parsed.verse)] ||
              candidate?.verses?.[String(parsed.verse)]),
        );

        if (resolvedChapter && typeof resolvedChapter === 'object') {
          if (resolvedChapter.verses && typeof resolvedChapter.verses === 'object') {
            chapterData = resolvedChapter.verses as Record<string, any>;
          } else {
            chapterData = resolvedChapter as Record<string, any>;
          }

          this.setCache(chapterCacheKey, chapterData, this.ORIGINAL_LANG_TTL);
        } else {
          console.warn(`Unable to resolve chapter data from Unfolding Word for ${reference}`);
          const fallbackData = await this.fetchFromAlternativeSources(reference);
          if (fallbackData) {
            return fallbackData;
          }
          return null;
        }
      }
      
      // Unfolding Word format: chapter[verse] = { verseObjects: [...] }
      const verseData =
        chapterData?.[String(parsed.verse)] ||
        chapterData?.[Number(parsed.verse)] ||
        chapterData?.verses?.[String(parsed.verse)];
      
      if (!verseData || !verseData.verseObjects) {
        return null;
      }

      // Determine actual language based on verse content
      // Aramaic verses will have Aramaic text mixed with Hebrew
      const actualLanguage = isAramaic ? 'aramaic' : (isOT ? 'hebrew' : 'greek');

      const words = verseData.verseObjects
        .filter((w: any) => {
          // Filter for actual words (skip punctuation, etc.)
          const text = w.greek || w.hebrew || w.aramaic || w.original || w.text || '';
          return text.trim().length > 0 && !/^[^\w\u0590-\u05FF\u0370-\u03FF]/.test(text);
        })
        .map((w: any) => {
          // Extract original language text - prioritize specific language fields
          const originalText = w.greek || w.hebrew || w.aramaic || w.original || w.text || '';
          
          // Detect actual language from text (Aramaic can be mixed with Hebrew)
          let detectedLanguage = actualLanguage;
          if (w.aramaic || (isAramaic && w.hebrew)) {
            detectedLanguage = 'aramaic';
          } else if (w.greek || (originalText && /[\u0370-\u03FF]/.test(originalText))) {
            detectedLanguage = 'greek';
          } else if (w.hebrew || (originalText && /[\u0590-\u05FF]/.test(originalText))) {
            detectedLanguage = 'hebrew';
          }

          // Extract morphology/parsing data
          const morph = w.morphology || w.parsing || w.morph || {};
          const strongs = w.strong || w.strongs || w.strongsNumber || w.strongs_id || '';
          const lexical = w.lexical || w.gloss || w.definition || w.lemma || '';
          
          // Extract Hebrew/Aramaic stem if available
          const stem = morph.stem || morph.Stem || morph.verbal_stem || morph.verbalStem || '';
          
          // Extract root if available (for Semitic languages)
          const root = morph.root || morph.Root || morph.lexical_root || morph.lexicalRoot || '';
          
          // Extract suffix if available (for Hebrew)
          const suffix = morph.suffix || morph.Suffix || morph.pronoun_suffix || morph.pronounSuffix || '';
          
          // Extract state if available (for Hebrew nouns)
          const state = morph.state || morph.State || morph.absolute_state || morph.absoluteState || '';

          // Extract transliteration
          let transliteration = w.transliteration || w.trans || '';
          if (!transliteration && originalText) {
            // Simple fallback transliteration (would need proper library in production)
            transliteration = originalText;
          }

          // Build parsing object with all available data
          const hasParsing = morph.tense || morph.voice || morph.mood || morph.case || 
                           morph.gender || morph.number || morph.person || stem || root || suffix || state;

          return {
            word: originalText,
            lemma: w.lemma || undefined,
            originalLanguage: detectedLanguage,
            transliteration: transliteration,
            strongsNumber: strongs.toString(),
            definition: lexical || originalText, // Fallback to original text if no definition
            root: root || undefined, // Semitic root
            parsing: hasParsing ? {
              tense: morph.tense || morph.Tense || '',
              voice: morph.voice || morph.Voice || '',
              mood: morph.mood || morph.Mood || '',
              case: morph.case || morph.Case || '',
              gender: morph.gender || morph.Gender || '',
              number: morph.number || morph.Number || '',
              person: morph.person || morph.Person || '',
              // Language-specific fields
              stem: stem || undefined, // Hebrew/Aramaic stems
              suffix: suffix || undefined, // Hebrew suffixes
              root: root || undefined, // Semitic root
              state: state || undefined, // Hebrew state (absolute, construct, pronominal)
              aspect: morph.aspect || morph.Aspect || undefined, // Greek aspect
            } : undefined,
          };
        })
        .filter((w: any) => w.word && w.word.trim().length > 0)
        .slice(0, 50); // Increased limit for better coverage

      if (words.length === 0) {
        return null;
      }

      const parsedWords = words.map((w: unknown) => OriginalLanguageWordSchema.parse(w));
      this.setCache(cacheKey, parsedWords, this.ORIGINAL_LANG_TTL);
      return parsedWords;
    } catch (error: any) {
      if (error.name === 'AbortError') {
        console.warn(`Unfolding Word API timeout for ${reference}`);
      } else {
        console.warn('Unfolding Word API fetch failed:', error);
      }
      return null;
    }
  }

  /**
   * Fallback: Fetch from Bible SuperSearch API (alternative source)
   */
  private async fetchFromBibleSuperSearch(reference: string, language: 'greek' | 'hebrew' | 'aramaic'): Promise<z.infer<typeof OriginalLanguageWordSchema>[] | null> {
    try {
      // Bible SuperSearch API endpoint
      const formattedRef = reference.replace(/ /g, '+');
      const translation = language === 'greek' ? 'TR' : language === 'hebrew' ? 'WLC' : 'ARAMAIC';
      
      const response = await fetch(
        `https://api.biblesupersearch.com/api/v3/text/${translation}/${formattedRef}`,
        {
          signal: AbortSignal.timeout(8000),
        }
      );

      if (!response.ok) {
        return null;
      }

      const data = await response.json();
      // Parse Bible SuperSearch format and convert to our schema
      // Implementation depends on their response format
      return null; // Placeholder - implement based on actual API response
    } catch (error) {
      console.warn('Bible SuperSearch API fetch failed:', error);
      return null;
    }
  }

  /**
   * Fetch original language data from our Supabase database
   * This is the PRIMARY source - most reliable and authoritative
   */
  private async fetchFromDatabase(
    reference: string,
    options: OriginalLanguageReadOptions = {},
  ): Promise<OriginalLanguageDatabaseReading | null> {
    try {
      // Only run on server side (database access)
      if (typeof window !== 'undefined') {
        return null;
      }

      const parsed = this.parseReference(reference);
      if (!parsed) return null;

      const requestedTextBase: TextBaseRequest = options.textBase ?? 'na';

      // Determine language from book
      const otBooks = ['gen', 'exo', 'lev', 'num', 'deu', 'jos', 'jdg', 'rut', '1sa', '2sa', '1ki', '2ki', '1ch', '2ch', 'ezr', 'neh', 'est', 'job', 'psa', 'pro', 'ecc', 'sng', 'isa', 'jer', 'lam', 'ezk', 'dan', 'hos', 'jol', 'amo', 'oba', 'jnh', 'mic', 'nam', 'hab', 'zep', 'hag', 'zec', 'mal'];
      const bookUW = this.mapBookToUWFormat(parsed.book);
      const isOT = otBooks.includes(bookUW);
      const isAramaic = this.isAramaicVerse(parsed.book, parsed.chapter, parsed.verse);
      const language: 'greek' | 'hebrew' | 'aramaic' = isAramaic ? 'aramaic' : (isOT ? 'hebrew' : 'greek');

      const supabase = await getBibleDataSupabase();
      if (!supabase) {
        logger.warn('Supabase credentials not configured for database lookup');
        return null;
      }
      const parseVerseNumber = (value: unknown): number | null => {
        if (typeof value === 'number' && Number.isFinite(value)) {
          return value;
        }
        if (typeof value === 'string' && value.trim().length > 0) {
          const parsedNum = parseInt(value, 10);
          if (!Number.isNaN(parsedNum) && parsedNum > 0) {
            return parsedNum;
          }
        }
        return null;
      };

      // Normalize book name for database query (handle variations)
      const normalizedBook = this.normalizeBookForDatabase(parsed.book);
      const rawBook = parsed.bookRaw || '';
      const canonicalBook = normalizeBookName(rawBook || parsed.book);

      const addVariants = (set: Set<string>, value?: string | null) => {
        if (!value) return;
        const trimmed = value.trim();
        if (!trimmed) return;
        set.add(trimmed);
        set.add(trimmed.toLowerCase());
        set.add(trimmed.toUpperCase());
        const noSpace = trimmed.replace(/\s+/g, '');
        if (noSpace) {
          set.add(noSpace);
          set.add(noSpace.toLowerCase());
          set.add(noSpace.toUpperCase());
        }
      };

      const bookVariantSet = new Set<string>();
      addVariants(bookVariantSet, rawBook);
      addVariants(bookVariantSet, canonicalBook);
      addVariants(bookVariantSet, normalizedBook);
      addVariants(bookVariantSet, bookUW);
      addVariants(bookVariantSet, parsed.book);

      const bookVariations = Array.from(bookVariantSet).filter(Boolean);
      const priorityVariations = [rawBook, canonicalBook, normalizedBook, bookUW].filter(Boolean) as string[];
      const reorderedVariations = Array.from(new Set([...priorityVariations, ...bookVariations]));

      // Remove duplicates
      const uniqueBookVariations = [...new Set(reorderedVariations)];

      logger.info(`Database lookup for ${reference}: book="${normalizedBook}", chapter=${parsed.chapter}, verse=${parsed.verse}, language=${language}`);

      let words: any[] = [];
      // Greek is the only table with a textual-tradition column. Hebrew and
      // Aramaic rows have no `text_base`: `availableBases` stays empty and the
      // request is not applied to them.
      let availableBases: TextBase[] = [];
      let servedBase: TextBase | null = null;

      // `hebrew_occurrences` and `aramaic_occurrences` keep Leningrad/MT
      // numbering; `greek_occurrences` keeps TAGNT's NRSV numbering, which
      // differs from the English verses the reader opens in 38 NT chapters.
      // Daniel is the book where the difference reaches the Aramaic table:
      // English 4:4 is stored as Aramaic 4:1, and English 6:1 as Aramaic 6:2.
      // 2 Corinthians 13:13 is the Greek equivalent: the stored 13:12 row is
      // the only one that contains its words, and unmapped 13:13 is the
      // benediction English prints as 13:14.
      const storedVerse = language === 'greek'
        ? englishToGreekVerse(canonicalBook, parsed.chapter, parsed.verse)
        : englishToHebrewVerse(canonicalBook, parsed.chapter, parsed.verse)

      if ('unresolved' in storedVerse && storedVerse.unresolved) {
        // The English verse has no verse in the stored text. Its coordinate
        // belongs to the next verse, so returning words here would attach the
        // wrong original-language text to the reference.
        logger.warn(`No ${language} verse exists for ${reference}; skipping original-language lookup`);
      } else if (language === 'greek') {
        // Try each book variation until we find data
        for (const bookVar of uniqueBookVariations) {
          logger.info(`Attempting Greek query with book variant "${bookVar}"`);
          // `text_base` may not exist yet on a database where the Textus
          // Receptus migration has not been applied. Probe with it, then retry
          // without it and treat every row as the pre-migration default `na`:
          // that is exactly how these rows were served before the column
          // existed. A missing column is not a reason to drop the database
          // reading and fall through to the external providers.
          const greekSelect = (withBase: boolean) => `
              form,
              position,
              context_window,
              syntax_role,
              semantic_tags,
              greek_word_id,${withBase ? '\n              text_base,' : ''}
              greek_words (
                lemma,
                transliteration,
                strongs_number,
                definition,
                part_of_speech,
                semantic_domain,
                frequency
              )
            `;
          const runGreekQuery = (withBase: boolean) =>
            supabase
              .from('greek_occurrences')
              .select(greekSelect(withBase))
              .eq('book', bookVar)
              .eq('chapter', storedVerse.chapter)
              .eq('verse', storedVerse.verse)
              .order('position', { ascending: true });

          let { data: greekData, error: greekError } = await runGreekQuery(
            !this.greekTextBaseColumnMissing,
          );
          if (greekError && isMissingTextBaseColumn(greekError)) {
            this.greekTextBaseColumnMissing = true;
            ({ data: greekData, error: greekError } = await runGreekQuery(false));
          }

          if (greekError) {
            logger.warn(`Database query error for Greek (book="${bookVar}"): ${greekError.message}`);
            continue; // Try next variation
          }
          
          if (greekData && greekData.length > 0) {
            // The verse's own tradition decides what may be served. A verse
            // that exists only in the Textus Receptus has `tr` rows, and a
            // request for the critical text must then serve nothing: filtering
            // rather than falling through to the external providers is what
            // stops TR text being presented as NA text.
            availableBases = availableTextBases(greekData.map((item: any) => item.text_base));
            servedBase = selectTextBase(availableBases, requestedTextBase);
            const serveable =
              servedBase === null
                ? []
                : greekData.filter((item: any) => (item.text_base ?? 'na') === servedBase);
            logger.info(
              `Found ${serveable.length} Greek words in database for ${reference} (using book="${bookVar}", ` +
                `available bases: ${availableBases.join('+') || 'none'}, served: ${servedBase ?? 'none'})`,
            );
            words = serveable.map((item: any, index: number) => {
              const semanticDomain = item.greek_words?.semantic_domain || [];
              return {
                word: item.form || item.greek_words?.lemma || '',
                lemma: item.greek_words?.lemma || undefined,
                originalLanguage: 'greek' as const,
                transliteration: item.greek_words?.transliteration || '',
                strongsNumber: item.greek_words?.strongs_number || '',
                definition: item.greek_words?.definition || '',
                partOfSpeech: item.greek_words?.part_of_speech || undefined,
                parsing: {
                  partOfSpeech: item.greek_words?.part_of_speech || undefined,
                },
                semanticRange: semanticDomain,
                semanticDomains: semanticDomain,
                frequency: item.greek_words?.frequency || undefined,
                position: item.position ?? index,
                contextWindow: item.context_window || undefined,
                  syntaxRole: item.syntax_role || undefined,
                  semanticTags: item.semantic_tags || [],
              };
            }).filter((w: any) => w.word && w.word.trim().length > 0);
            break; // Found data, stop trying variations
          }
        }
        
        if (words.length === 0) {
          logger.warn(`No Greek data found in database for ${reference} after trying book variations: ${uniqueBookVariations.join(', ')}`);
          const { data: sampleBooks } = await supabase
            .from('greek_occurrences')
            .select('book, chapter, verse')
            .eq('chapter', storedVerse.chapter)
            .eq('verse', storedVerse.verse)
            .limit(5);
          if (sampleBooks && sampleBooks.length > 0) {
            logger.info(`Sample book values for chapter ${storedVerse.chapter} verse ${storedVerse.verse}: ${sampleBooks.map((row: any) => row.book).join(', ')}`);
          } else {
            logger.info('No sample rows returned for the given chapter/verse.');
          }
        }
        // Rows exist but none in the requested base: the verse is outside this
        // tradition. Return the empty reading here so the caller does not fall
        // through to the external providers, which would serve or invent
        // another edition's text.
        if (availableBases.length > 0) {
          return { words, language, availableBases, servedBase };
        }
      } else if (language === 'hebrew') {
        // Try each book variation until we find data
        for (const bookVar of uniqueBookVariations) {
          const { data: hebrewData, error: hebrewError } = await supabase
            .from('hebrew_occurrences')
            .select(`
              id,
              form,
              word_index,
              context_window,
              syntax_role,
              semantic_tags,
              hebrew_word_id,
              hebrew_words (
                lemma,
                transliteration,
                strongs_number,
                definition,
                part_of_speech,
                gender,
                grammatical_number,
                state,
                stem,
                conjugation,
                semantic_domain,
                frequency,
                cognates
              )
            `)
            .eq('book', bookVar)
            .eq('chapter', storedVerse.chapter)
            .eq('verse', storedVerse.verse)
            // Legacy phase-1 rows carry no word_index and duplicate a word that
            // already has a positioned row; rendering them would show the word
            // twice (Genesis 1:1, 2:7, Deuteronomy 6:18).
            .not('word_index', 'is', null)
            .order('word_index', { ascending: true });

          if (hebrewError) {
            logger.warn(`Database query error for Hebrew (book="${bookVar}"): ${hebrewError.message}`);
            continue; // Try next variation
          }
          
          if (hebrewData && hebrewData.length > 0) {
            logger.info(`Found ${hebrewData.length} Hebrew words in database for ${reference} (using book="${bookVar}")`);
            // The 5,951 occurrences with no `hebrew_word_id` are fused forms;
            // one batched read supplies every component the reader can show.
            const morphemesByOccurrence = await this.loadMorphemes(
              supabase,
              hebrewData as Array<Record<string, unknown>>,
            );
            words = hebrewData.map((item: any, index: number) => {
              const semanticDomain = item.hebrew_words?.semantic_domain || [];
              const morphemes = typeof item.id === 'string' ? morphemesByOccurrence.get(item.id) : undefined;
              return {
                word: item.form || item.hebrew_words?.lemma || '',
                lemma: item.hebrew_words?.lemma || undefined,
                originalLanguage: 'hebrew' as const,
                transliteration: item.hebrew_words?.transliteration || '',
                strongsNumber: item.hebrew_words?.strongs_number || '',
                definition: item.hebrew_words?.definition || '',
                partOfSpeech: item.hebrew_words?.part_of_speech || undefined,
                parsing: {
                  partOfSpeech: item.hebrew_words?.part_of_speech || undefined,
                  gender: item.hebrew_words?.gender || undefined,
                  number: item.hebrew_words?.grammatical_number || undefined,
                  state: item.hebrew_words?.state || undefined,
                  stem: item.hebrew_words?.stem || undefined,
                  mood: item.hebrew_words?.conjugation || undefined,
                },
                semanticRange: semanticDomain,
                semanticDomains: semanticDomain,
                frequency: item.hebrew_words?.frequency || undefined,
                position: item.word_index ?? index,
                contextWindow: item.context_window || undefined,
                cognates: item.hebrew_words?.cognates || [],
                morphologicalCode: item.morphological_code || undefined,
                syntaxRole: item.syntax_role || undefined,
                semanticTags: item.semantic_tags || [],
                significanceScore: typeof item.significance_score === 'number' ? item.significance_score : undefined,
                verseText: item.verse_text || undefined,
                bhsaClauseDomains: item.bhsa_clause_domains || [],
                bhsaClauseRelations: item.bhsa_clause_relations || [],
                bhsaPhraseFunctions: item.bhsa_phrase_functions || [],
                bhsaSlot: typeof item.bhsa_slot === 'number' ? item.bhsa_slot : undefined,
                bhsaLexeme: item.bhsa_lexeme || undefined,
                bhsaLexemeConsonantal: item.bhsa_lexeme_cons || undefined,
                bhsaSp: item.bhsa_sp || undefined,
                bhsaPdp: item.bhsa_pdp || undefined,
                bhsaFrequency: typeof item.bhsa_frequency === 'number' ? item.bhsa_frequency : undefined,
                wlcId: item.wlc_id || undefined,
                ...(morphemes && morphemes.length > 0 ? { morphemes } : {}),
              };
            }).filter((w: any) => w.word && w.word.trim().length > 0);
            break; // Found data, stop trying variations
          }
        }
        
        if (words.length === 0) {
          logger.warn(`No Hebrew data found in database for ${reference} after trying book variations: ${uniqueBookVariations.join(', ')}`);
        }
      } else { // Aramaic
        for (const bookVar of uniqueBookVariations) {
          const { data: aramaicData, error: aramaicError } = await supabase
            .from('aramaic_occurrences')
            .select(`
              id,
              form,
              word_index,
              context_window,
              syntax_role,
              semantic_tags,
              aramaic_word_id,
              aramaic_words (
                lemma,
                transliteration,
                strongs_number,
                definition,
                part_of_speech,
                frequency,
                semantic_domain,
                gender,
                grammatical_number,
                state,
                stem,
                conjugation,
                cognates
              )
            `)
            .eq('book', bookVar)
            .eq('chapter', storedVerse.chapter)
            .eq('verse', storedVerse.verse)
            // The union drops unpositioned rows; do not fetch the legacy
            // duplicates only to discard them (or, worse, order them by array
            // index as this branch used to do).
            .not('word_index', 'is', null);

          if (aramaicError) {
            logger.warn(`Database query error for Aramaic (book="${bookVar}"): ${aramaicError.message}`);
            continue;
          }

          // `aramaic_occurrences` is a partial derivative of
          // `hebrew_occurrences`: 200 of its 268 verses are missing at least
          // one word. Read the verse as the union by `word_index` or the
          // reader gets 7 of Ezra 4:9's 17 words. The companion rows carry the
          // Hebrew lexicon, which is where those backfilled words resolve.
          const { data: hebrewCompanion, error: hebrewCompanionError } = await supabase
            .from('hebrew_occurrences')
            .select(`
              id,
              form,
              word_index,
              context_window,
              syntax_role,
              semantic_tags,
              hebrew_word_id,
              hebrew_words (
                lemma,
                transliteration,
                strongs_number,
                definition,
                part_of_speech,
                gender,
                grammatical_number,
                state,
                stem,
                conjugation,
                semantic_domain,
                frequency,
                cognates
              )
            `)
            .eq('book', bookVar)
            .eq('chapter', storedVerse.chapter)
            .eq('verse', storedVerse.verse)
            .not('word_index', 'is', null);

          if (hebrewCompanionError) {
            logger.warn(
              `Aramaic companion query error for Hebrew (book="${bookVar}"): ${hebrewCompanionError.message}`,
            );
          }

          const merged = mergeAramaicVerseRows(
            (aramaicData || []) as Array<Record<string, any>>,
            (hebrewCompanion || []) as Array<Record<string, any>>,
          );

          if (merged.length > 0) {
            const backfilled = merged.filter((entry) => entry.origin === 'backfill').length;
            logger.info(
              `Found ${merged.length} Aramaic verse words in database for ${reference} ` +
                `(${merged.length - backfilled} Aramaic, ${backfilled} backfilled from Hebrew, using book="${bookVar}")`,
            );
            // The bound Aramaic forms only exist as backfilled Hebrew rows;
            // their components are the only stored reading. One batched read
            // for the whole verse, never one per word.
            const morphemesByOccurrence = await this.loadMorphemes(
              supabase,
              merged
                .filter((entry) => entry.origin === 'backfill')
                .map((entry) => entry.row as Record<string, unknown>),
            );
            words = merged.map(({ row, position, origin }) => {
              // A backfilled row came from `hebrew_occurrences`, so its lemma,
              // gloss and morphology resolve against `hebrew_words`, not
              // `aramaic_words`. `originalLanguage` stays Aramaic because the
              // verse and the text are Aramaic; the origin is the lexicon's.
              const lexicon = origin === 'backfill' ? row.hebrew_words : row.aramaic_words;
              const morphemes = typeof row.id === 'string' ? morphemesByOccurrence.get(row.id) : undefined;
              return {
                word: row.form || lexicon?.lemma || '',
                lemma: lexicon?.lemma || undefined,
                originalLanguage: 'aramaic' as const,
                transliteration: lexicon?.transliteration || '',
                strongsNumber: lexicon?.strongs_number || '',
                definition: lexicon?.definition || '',
                partOfSpeech: lexicon?.part_of_speech || undefined,
                parsing: {
                  partOfSpeech: lexicon?.part_of_speech || undefined,
                  gender: lexicon?.gender || undefined,
                  number: lexicon?.grammatical_number || undefined,
                  state: lexicon?.state || undefined,
                  stem: lexicon?.stem || undefined,
                  mood: lexicon?.conjugation || undefined,
                },
                frequency: lexicon?.frequency || undefined,
                position,
                contextWindow: row.context_window || undefined,
                semanticDomains: lexicon?.semantic_domain || [],
                morphologicalCode: row.morphological_code || undefined,
                syntaxRole: row.syntax_role || undefined,
                semanticTags: row.semantic_tags || [],
                significanceScore: typeof row.significance_score === 'number' ? row.significance_score : undefined,
                verseText: row.verse_text || undefined,
                cognates: lexicon?.cognates || [],
                wlcId: row.wlc_id || undefined,
                bhsaClauseDomains: row.bhsa_clause_domains || [],
                bhsaClauseRelations: row.bhsa_clause_relations || [],
                bhsaPhraseFunctions: row.bhsa_phrase_functions || [],
                bhsaSlot: typeof row.bhsa_slot === 'number' ? row.bhsa_slot : undefined,
                bhsaLexeme: row.bhsa_lexeme || undefined,
                bhsaLexemeConsonantal: row.bhsa_lexeme_cons || undefined,
                bhsaSp: row.bhsa_sp || undefined,
                bhsaPdp: row.bhsa_pdp || undefined,
                bhsaFrequency: typeof row.bhsa_frequency === 'number' ? row.bhsa_frequency : undefined,
                ...(morphemes && morphemes.length > 0 ? { morphemes } : {}),
              };
            }).filter((w: any) => w.word && w.word.trim().length > 0);
            break;
          }
        }

        if (words.length === 0) {
          logger.warn(`No Aramaic data found in database for ${reference} after trying book variations: ${uniqueBookVariations.join(', ')}`);
        }
      }

      if (words.length === 0) {
        const tableName =
          language === 'greek'
            ? 'greek_occurrences'
            : language === 'hebrew'
            ? 'hebrew_occurrences'
            : 'aramaic_occurrences';

        // The Aramaic table is a partial derivative of the Hebrew table. Its
        // verse keys happen to be complete today, but the bound is read from
        // the union so a future short chapter cannot admit or reject a verse
        // on the strength of the derivative alone.
        const tableNames =
          tableName === 'aramaic_occurrences'
            ? ['aramaic_occurrences', 'hebrew_occurrences']
            : [tableName];

        let maxVerseFound: number | null = null;

        for (const bookVar of uniqueBookVariations) {
          if (!bookVar) continue;
          for (const table of tableNames) {
            const { data: maxVerseRows, error: maxVerseError } = await supabase
              .from(table)
              .select('verse')
              .eq('book', bookVar)
              .eq('chapter', storedVerse.chapter)
              .order('verse', { ascending: false })
              .limit(1);

            if (maxVerseError) {
              continue;
            }

            if (maxVerseRows && maxVerseRows.length > 0) {
              const verseValue = parseVerseNumber(maxVerseRows[0]?.verse);
              if (verseValue !== null) {
                maxVerseFound = Math.max(maxVerseFound ?? 0, verseValue);
              }
            }
          }
          if (maxVerseFound !== null) break;
        }

        // The query above reports the stored chapter's last verse, which is in
        // Leningrad numbering. The caller's verse is English, so compare it to
        // the English chapter length when the repo knows it: English Daniel 4
        // ends at 37 while stored Hebrew 4 ends at 34, and the stored bound
        // would reject a verse the reader can legitimately open.
        const englishMax = expectedVerseCount(canonicalBook.toLowerCase(), parsed.chapter);
        const bound = englishMax ?? maxVerseFound;
        if (bound !== null && parsed.verse > bound) {
          throw new VerseOutOfRangeError(parsed.book, parsed.chapter, parsed.verse, bound);
        }
      }

      if (words.length > 0) {
        return { words, language, availableBases, servedBase };
      }

      return null;
    } catch (error) {
      logger.error('Error fetching from database', error);
      return null;
    }
  }

  /**
   * Normalize book name for database queries
   */
  private normalizeBookForDatabase(book: string): string {
    // Normalize to match database format (usually lowercase, abbreviated)
    const normalized = book.toLowerCase().trim();
    const bookMap: { [key: string]: string } = {
      'genesis': 'gen', 'exodus': 'exo', 'leviticus': 'lev', 'numbers': 'num',
      'deuteronomy': 'deu', 'joshua': 'jos', 'judges': 'jdg', 'ruth': 'rut',
      '1 samuel': '1sa', '2 samuel': '2sa', '1 kings': '1ki', '2 kings': '2ki',
      '1 chronicles': '1ch', '2 chronicles': '2ch', 'ezra': 'ezr', 'nehemiah': 'neh',
      'esther': 'est', 'job': 'job', 'psalm': 'psa', 'psalms': 'psa',
      'proverbs': 'pro', 'ecclesiastes': 'ecc', 'song of songs': 'sng',
      'songofsongs': 'sng', 'song of solomon': 'sng', 'songofsolomon': 'sng',
      'canticles': 'sng',
      'isaiah': 'isa', 'jeremiah': 'jer', 'lamentations': 'lam', 'ezekiel': 'ezk',
      'daniel': 'dan', 'hosea': 'hos', 'joel': 'jol', 'amos': 'amo',
      'obadiah': 'oba', 'jonah': 'jon', 'micah': 'mic', 'nahum': 'nah',
      'habakkuk': 'hab', 'zephaniah': 'zep', 'haggai': 'hag', 'zechariah': 'zec',
      'malachi': 'mal', 'matthew': 'mat', 'mark': 'mrk', 'luke': 'luk',
      'john': 'jhn', 'acts': 'act', 'romans': 'rom', '1 corinthians': '1co',
      '2 corinthians': '2co', 'galatians': 'gal', 'ephesians': 'eph',
      'philippians': 'php', 'colossians': 'col', '1 thessalonians': '1th',
      '2 thessalonians': '2th', '1 timothy': '1ti', '2 timothy': '2ti',
      'titus': 'tit', 'philemon': 'phm', 'hebrews': 'heb', 'james': 'jas',
      '1 peter': '1pe', '2 peter': '2pe', '1 john': '1jn', '2 john': '2jn',
      '3 john': '3jn', 'jude': 'jud', 'revelation': 'rev'
    };

    return bookMap[normalized] || normalized;
  }

  /**
   * Which Greek tradition one verse has, for callers that must refuse before
   * reading it (AIV). One narrow query: `text_base` only, no joins.
   *
   * Returns `available: []` when the verse has no rows at all (the caller then
   * falls through to the legacy path) and when the probe itself fails. A
   * failure must not turn into a refusal of every Greek verse.
   */
  async getGreekTextAvailability(
    book: string,
    chapter: number,
    verse: number,
    request: TextBaseRequest = 'na',
  ): Promise<{ available: TextBase[]; served: TextBase | null; blocked: boolean }> {
    const absent = { available: [] as TextBase[], served: null, blocked: false };
    try {
      // An un-migrated database has no `text_base`. Every verse is `na` there
      // (the column default is not applied because the column does not exist),
      // so there is nothing to probe and the caller must not be refused.
      if (this.greekTextBaseColumnMissing) return absent;

      const canonical = normalizeBookName(book);
      const stored = englishToGreekVerse(canonical, chapter, verse);
      if ('unresolved' in stored && stored.unresolved) return absent;

      const supabase = await getBibleDataSupabase();
      if (!supabase) return absent;
      const variants = Array.from(
        new Set([book, canonical, this.normalizeBookForDatabase(canonical)]),
      );

      for (const variant of variants) {
        const { data, error } = await supabase
          .from('greek_occurrences')
          .select('text_base')
          .eq('book', variant)
          .eq('chapter', stored.chapter)
          .eq('verse', stored.verse);
        if (error) {
          // Not a query failure: the column is absent, so the verse has no
          // tradition to refuse and the caller keeps today's behaviour.
          if (isMissingTextBaseColumn(error)) {
            this.greekTextBaseColumnMissing = true;
            return absent;
          }
          throw new Error(error.message);
        }
        if (!data || data.length === 0) continue;
        const available = availableTextBases(data.map((row: any) => row.text_base));
        const served = selectTextBase(available, request);
        return { available, served, blocked: available.length > 0 && served === null };
      }
      return absent;
    } catch (error) {
      logger.warn(
        `Could not determine the Greek text base for ${book} ${chapter}:${verse}: ${
          error instanceof Error ? error.message : String(error)
        }`,
      );
      return absent;
    }
  }

  /**
   * Fetch the child rows for this read's occurrences in one batched read.
   *
   * A row qualifies when it carries an id and can have a source-named split:
   * an unlinked row (the 5,951 bound chains) or a linked row whose form still
   * contains a `/` (Genesis 1:1's `בְּ/רֵאשִׁית`). A single unbroken linked form
   * has no children, so it is not queried; a caller row that does not carry the
   * columns (an older fixture) cannot trigger a query either.
   * A failed read degrades to no breakdown rather than failing the verse: the
   * surface form is still authoritative and no gloss is invented.
   */
  private async loadMorphemes(
    client: SupabaseClient,
    rows: ReadonlyArray<Record<string, unknown>>,
  ): Promise<Map<string, HebrewMorphemeReading[]>> {
    const ids: string[] = [];
    for (const row of rows) {
      if (typeof row.id !== 'string' || row.id.length === 0) continue;
      const form = typeof row.form === 'string' ? row.form : '';
      if (form.includes('/') || row.hebrew_word_id === null) {
        ids.push(row.id);
      }
    }
    if (ids.length === 0) return new Map();
    try {
      const readings = await fetchMorphemesForOccurrences(client, ids);
      // The read returns the joined lexicon row verbatim. This is a reader
      // surface that serialises the part's `definition`, so it takes the same
      // morpheme shape as the chapter and verse-unit routes: the head sense
      // without the cross-reference tail.
      for (const [occurrenceId, morphemes] of readings) {
        readings.set(occurrenceId, withMorphemeGloss(morphemes));
      }
      return readings;
    } catch (error) {
      logger.warn(
        `Hebrew morpheme breakdown skipped: ${error instanceof Error ? error.message : String(error)}`,
      );
      return new Map();
    }
  }

  async getOriginalLanguageData(
    reference: string,
    options: OriginalLanguageReadOptions = {},
  ): Promise<z.infer<typeof OriginalLanguageWordSchema>[]> {
    return (await this.readOriginalLanguage(reference, options)).words;
  }

  /**
   * The same read as `getOriginalLanguageData`, with the provenance that
   * decided it. `blocked` is true when the verse has rows in another tradition
   * only: the words are empty, and no external provider is consulted.
   */
  async readOriginalLanguage(
    reference: string,
    options: OriginalLanguageReadOptions = {},
  ): Promise<OriginalLanguageReading> {
    const requested: TextBaseRequest = options.textBase ?? 'na';
    const viewer = options.personalLexicon ?? null;
    const preloadedEntries = options.personalLexiconEntries;

    // PRIORITY 1: Check our database first - this is the most reliable source
    // We have greek_occurrences and hebrew_occurrences tables with actual original language text
    let dbData: OriginalLanguageDatabaseReading | null = null;

    try {
      dbData = await this.fetchFromDatabase(reference, options);
    } catch (error) {
      if (error instanceof VerseOutOfRangeError) {
        logger.warn(
          `Requested verse exceeds canonical range: ${reference} (max verse ${error.maxVerse} for chapter ${error.chapter})`,
        );
        const parsed = this.parseReference(reference);
        return this.withPersonalGlosses(
          {
            reference,
            language: this.languageForReference(parsed),
            words: [],
            availableBases: [],
            servedBase: null,
            requested,
            blocked: false,
            notice: null,
          },
          viewer,
          preloadedEntries,
        );
      }
      throw error;
    }

    if (dbData) {
      logger.info(
        `Found original language data in database for ${reference} (requested ${requested}, served ${dbData.servedBase ?? 'none'})`,
      );
      const blocked = dbData.availableBases.length > 0 && dbData.servedBase === null;
      return this.withPersonalGlosses(
        {
          reference,
          requested,
          blocked,
          // A refused read explains why it is empty; a served TR verse
          // discloses its tradition. Without the second arm the KJV path
          // returns the Scrivener tokens with `notice: null`, and the research
          // API loses the provenance it exists to carry.
          notice:
            blockedTextBaseNotice(reference, dbData.availableBases, requested) ??
            textBaseNotice(dbData.servedBase),
          ...dbData,
        },
        viewer,
        preloadedEntries,
      );
    }

    // An overlay-only caller reads the stored corpus and nothing else. The
    // external providers are a fallback for a verse this database cannot serve,
    // and consulting them per verse would spend quota and seconds on a chapter
    // render just to annotate text the reader already has. An empty reading is
    // the honest answer: no stored words, nothing to overlay.
    if (options.databaseOnly) {
      const parsedOnly = this.parseReference(reference);
      return this.withPersonalGlosses(
        {
          reference,
          language: this.languageForReference(parsedOnly),
          words: [],
          availableBases: [],
          servedBase: null,
          requested,
          blocked: false,
          notice: null,
        },
        viewer,
        preloadedEntries,
      );
    }

    // No rows in the database. The external providers are critical-text
    // corpora, so they are only consulted for a request that accepts the
    // critical text; a TR-only read never reaches them.
    const words = await this.fallbackOriginalLanguageData(reference);
    const parsed = this.parseReference(reference);
    return this.withPersonalGlosses(
      {
        reference,
        language: this.languageForReference(parsed),
        words,
        availableBases: [],
        servedBase: null,
        requested,
        blocked: false,
        notice: null,
      },
      viewer,
      preloadedEntries,
    );
  }

  /**
   * Overlay the viewer's personal rows on a finished reading.
   *
   * Applied here, after the read is assembled, and never inside a cache write:
   * one user's glosses must not be served from this instance's cache to another
   * request. The instance cache is written before this point by
   * `fetchFromUnfoldingWord` (`uw-<book>-<chapter>-<verse>`, `uw-chapter-*`),
   * `getCrossReferences` and the verse paths; those entries hold core words
   * only, because a viewer is never consulted on the way in. A missing personal
   * table (the cached-absence flag) or an empty result returns the reading
   * untouched, so the no-viewer payload is byte-identical.
   */
  private async withPersonalGlosses(
    reading: OriginalLanguageReading,
    viewer: PersonalLexiconViewer | null,
    preloadedEntries?: readonly PersonalLexiconEntry[] | null,
  ): Promise<OriginalLanguageReading> {
    if (!viewer || reading.words.length === 0) return reading;
    // `undefined` means the caller did not preload; `null`/`[]` are a real
    // answer ("this layer is empty") and must not trigger one more query.
    const entries =
      preloadedEntries === undefined ? await loadPersonalLexiconEntries(viewer) : preloadedEntries;
    if (!entries || entries.length === 0) return reading;

    const words = [...reading.words];
    const personalGlosses: OriginalLanguageWordGloss[] = [];
    words.forEach((word, index) => {
      const resolution = resolveLexicalGloss(
        {
          form: word.word,
          strongsNumber: word.strongsNumber ?? null,
          lemma: word.lemma ?? null,
          language: word.originalLanguage,
          gloss: word.definition,
        },
        entries,
      );
      if (
        resolution.personalEntryIds.length === 0 &&
        resolution.suppressionEntryIds.length === 0
      ) {
        return;
      }
      words[index] = { ...word, definition: resolution.gloss };
      personalGlosses.push({ index, resolution });
    });

    if (personalGlosses.length === 0) return reading;
    return { ...reading, words, personalGlosses };
  }

  private languageForReference(parsed: { book: string; chapter: number; verse: number } | null): 'greek' | 'hebrew' | 'aramaic' {
    if (!parsed) return 'greek';
    const otBooks = ['gen', 'exo', 'lev', 'num', 'deu', 'jos', 'jdg', 'rut', '1sa', '2sa', '1ki', '2ki', '1ch', '2ch', 'ezr', 'neh', 'est', 'job', 'psa', 'pro', 'ecc', 'sng', 'isa', 'jer', 'lam', 'ezk', 'dan', 'hos', 'jol', 'amo', 'oba', 'jnh', 'mic', 'nam', 'hab', 'zep', 'hag', 'zec', 'mal'];
    if (this.isAramaicVerse(parsed.book, parsed.chapter, parsed.verse)) return 'aramaic';
    return otBooks.includes(this.mapBookToUWFormat(parsed.book)) ? 'hebrew' : 'greek';
  }

  private async fallbackOriginalLanguageData(
    reference: string,
  ): Promise<z.infer<typeof OriginalLanguageWordSchema>[]> {

    // PRIORITY 2: Try Unfolding Word API (free, reliable, supports Greek, Hebrew, Aramaic)
    const uwData = await this.fetchFromUnfoldingWord(reference);
    if (uwData && uwData.length > 0) {
      logger.info(`Found original language data from Unfolding Word for ${reference}`);
      return uwData;
    }

    // PRIORITY 3: Try alternative sources as fallback (STEP Bible, etc.)
    const altData = await this.fetchFromAlternativeSources(reference);
    if (altData && altData.length > 0) {
      logger.info(`Found original language data from alternative source for ${reference}`);
      return altData;
    }

    // Parse reference to determine language for additional fallback
    const parsed = this.parseReference(reference);
    if (!parsed) return [];

    const otBooks = ['gen', 'exo', 'lev', 'num', 'deu', 'jos', 'jdg', 'rut', '1sa', '2sa', '1ki', '2ki', '1ch', '2ch', 'ezr', 'neh', 'est', 'job', 'psa', 'pro', 'ecc', 'sng', 'isa', 'jer', 'lam', 'ezk', 'dan', 'hos', 'jol', 'amo', 'oba', 'jnh', 'mic', 'nam', 'hab', 'zep', 'hag', 'zec', 'mal'];
    const bookUW = this.mapBookToUWFormat(parsed.book);
    const isOT = otBooks.includes(bookUW);
    const isAramaic = this.isAramaicVerse(parsed.book, parsed.chapter, parsed.verse);
    
    const language: 'greek' | 'hebrew' | 'aramaic' = isAramaic ? 'aramaic' : (isOT ? 'hebrew' : 'greek');

    if (language === 'greek') {
      try {
        const rawBook = parsed.book.replace(/(\d)([a-z])/gi, '$1 $2');
        const canonicalBook = normalizeBookName(rawBook);
        const lexiconFallback = await fastGreekTranslation.getGreekTextLexiconOnly(
          canonicalBook,
          parsed.chapter,
          parsed.verse,
          { skipBibleService: true },
        );

        if (lexiconFallback && lexiconFallback.words && lexiconFallback.words.length > 0) {
          const mapped = lexiconFallback.words
            .map((word, index): z.infer<typeof OriginalLanguageWordSchema> | null => {
              const semanticDomains: string[] = Array.isArray(word.semanticDomain)
                ? word.semanticDomain
                : Array.isArray(word.semanticDomains)
                ? word.semanticDomains
                : [];

              const form = word.form || word.lemma || '';
              if (!form || form.trim().length === 0) {
                return null;
              }

              return {
                word: form,
                lemma: word.lemma || undefined,
                originalLanguage: 'greek' as const,
                transliteration: word.transliteration || word.lemma || form,
                strongsNumber: word.strongsNumber || undefined,
                definition: word.definition || '',
                partOfSpeech: word.partOfSpeech || undefined,
                parsing: word.partOfSpeech ? { partOfSpeech: word.partOfSpeech } : undefined,
                semanticDomains,
                semanticRange: semanticDomains,
                frequency: typeof word.frequency === 'number' ? word.frequency : undefined,
              };
            })
            .filter((item): item is z.infer<typeof OriginalLanguageWordSchema> => item !== null);

          if (mapped.length > 0) {
            logger.info(`Using lexicon-only fallback for ${reference} (Greek)`);
            return mapped;
          }
        }
      } catch (fallbackError) {
        logger.warn(`Lexicon-only fallback failed for ${reference}:`, fallbackError);
      }
    }

    // PRIORITY 4: Try Bible SuperSearch as final fallback
    const bssData = await this.fetchFromBibleSuperSearch(reference, language);
    if (bssData && bssData.length > 0) {
      logger.info(`Found original language data from Bible SuperSearch for ${reference}`);
      return bssData;
    }

    // Final fallback: return empty array
    logger.warn(`No original language data found for ${reference} (${language}) from any source`);
    return [];
  }

  /**
   * Detect language from verse reference
   */
  private detectLanguageFromVerse(verse: string): 'greek' | 'hebrew' | 'aramaic' {
    if (!verse) return 'greek'; // Default to Greek
    
    const verseLower = verse.toLowerCase();
    
    // Check for Aramaic sections
    if (verseLower.includes('daniel') && (verseLower.includes('2:') || 
        verseLower.includes('3:') || verseLower.includes('4:') || 
        verseLower.includes('5:') || verseLower.includes('6:') || 
        verseLower.includes('7:'))) {
      return 'aramaic';
    }
    if (verseLower.includes('ezra') && (verseLower.includes('4:') || 
        verseLower.includes('5:') || verseLower.includes('6:') || 
        verseLower.includes('7:'))) {
      return 'aramaic';
    }
    if (verseLower.includes('jeremiah') && verseLower.includes('10:11')) {
      return 'aramaic';
    }
    
    // OT books (Hebrew)
    const otBooks = ['genesis', 'exodus', 'leviticus', 'numbers', 'deuteronomy', 
      'joshua', 'judges', 'ruth', '1 samuel', '2 samuel', '1 kings', '2 kings',
      '1 chronicles', '2 chronicles', 'ezra', 'nehemiah', 'esther', 'job',
      'psalm', 'psalms', 'proverbs', 'ecclesiastes', 'song of solomon',
      'isaiah', 'jeremiah', 'lamentations', 'ezekiel', 'daniel', 'hosea',
      'joel', 'amos', 'obadiah', 'jonah', 'micah', 'nahum', 'habakkuk',
      'zephaniah', 'haggai', 'zechariah', 'malachi'];
    
    const isOT = otBooks.some(book => verseLower.includes(book));
    if (isOT) {
      return 'hebrew';
    }
    
    // Default to Greek (NT)
    return 'greek';
  }

  async getLexicalData(word: string, verse: string, wordPosition?: number): Promise<z.infer<typeof LexicalWordSchema> | null> {
    // First, try to get original language data for the verse to find the actual word
    // This is the PRIMARY source - Unfolding Word API has most/all words
    try {
      const originalLangData = await this.getOriginalLanguageData(verse);
      if (originalLangData && originalLangData.length > 0) {
        // The position is a hint, not the answer; see lexical-word-match.ts for
        // why the looser matcher this replaced returned the wrong Strong's.
        const matchingWord = matchOriginalLanguageWord(word, originalLangData, wordPosition);
        if (matchingWord) {
          return LexicalWordSchema.parse({
            word: matchingWord.word,
            originalLanguage: matchingWord.originalLanguage,
            transliteration: matchingWord.transliteration,
            strongsNumber: matchingWord.strongsNumber,
            definition: matchingWord.definition,
            semanticRange: matchingWord.semanticRange,
          });
        }
      }
    } catch (error) {
      console.warn('Could not fetch original language data for lexical lookup:', error);
    }

    // Fall back to lexicon dictionaries
    const detectedLanguage = this.detectLanguageFromVerse(verse);
    const wordLower = word.toLowerCase();
    
    // Greek lexicon (for NT passages)
    const greekLexicon: Record<string, z.infer<typeof LexicalWordSchema>> = {
      'word': {
        word: 'λόγος',
        originalLanguage: 'greek',
        transliteration: 'lógos',
        strongsNumber: 'G3056',
        definition: 'word, speech, divine utterance, reason. In Johannine theology, the pre-existent divine Logos through whom all things were created.',
        semanticRange: ['word', 'speech', 'doctrine', 'account', 'reason'],
      },
      'flesh': {
        word: 'σὰρξ',
        originalLanguage: 'greek',
        transliteration: 'sárx',
        strongsNumber: 'G4561',
        definition: 'flesh, physical body, human nature',
        semanticRange: ['flesh', 'body', 'human nature', 'mortal'],
      },
      'truth': {
        word: 'ἀλήθεια',
        originalLanguage: 'greek',
        transliteration: 'alḗtheia',
        strongsNumber: 'G225',
        definition: 'truth, reality, sincerity',
        semanticRange: ['truth', 'reality', 'sincerity', 'fidelity'],
      },
      'life': {
        word: 'ζωή',
        originalLanguage: 'greek',
        transliteration: 'zōḗ',
        strongsNumber: 'G2222',
        definition: 'life, both physical and spiritual',
        semanticRange: ['life', 'living', 'existence'],
      },
      'grace': {
        word: 'χάρις',
        originalLanguage: 'greek',
        transliteration: 'cháris',
        strongsNumber: 'G5485',
        definition: 'grace, favor, kindness',
        semanticRange: ['grace', 'favor', 'kindness', 'gift'],
      },
      'love': {
        word: 'ἀγάπη',
        originalLanguage: 'greek',
        transliteration: 'agápē',
        strongsNumber: 'G26',
        definition: 'love, especially divine love, charity. The highest form of love, selfless and sacrificial.',
        semanticRange: ['love', 'charity', 'affection', 'goodwill'],
      },
      'faith': {
        word: 'πίστις',
        originalLanguage: 'greek',
        transliteration: 'pístis',
        strongsNumber: 'G4102',
        definition: 'faith, trust, belief, faithfulness. Confidence in God and His promises.',
        semanticRange: ['faith', 'trust', 'belief', 'confidence', 'faithfulness'],
      },
      'hope': {
        word: 'ἐλπίς',
        originalLanguage: 'greek',
        transliteration: 'elpís',
        strongsNumber: 'G1680',
        definition: 'hope, expectation, confidence. Confident expectation of future good.',
        semanticRange: ['hope', 'expectation', 'confidence'],
      },
      'peace': {
        word: 'εἰρήνη',
        originalLanguage: 'greek',
        transliteration: 'eirḗnē',
        strongsNumber: 'G1515',
        definition: 'peace, harmony, tranquility. Both absence of conflict and inner tranquility.',
        semanticRange: ['peace', 'harmony', 'tranquility', 'wellbeing'],
      },
      'salvation': {
        word: 'σωτηρία',
        originalLanguage: 'greek',
        transliteration: 'sōtēría',
        strongsNumber: 'G4991',
        definition: 'salvation, deliverance, rescue. Preservation from danger and deliverance from sin.',
        semanticRange: ['salvation', 'deliverance', 'rescue', 'preservation'],
      },
      'righteousness': {
        word: 'δικαιοσύνη',
        originalLanguage: 'greek',
        transliteration: 'dikaiosúnē',
        strongsNumber: 'G1343',
        definition: 'righteousness, justice, uprightness. Conformity to divine law and moral uprightness.',
        semanticRange: ['righteousness', 'justice', 'uprightness', 'rectitude'],
      },
      'sin': {
        word: 'ἁμαρτία',
        originalLanguage: 'greek',
        transliteration: 'hamartía',
        strongsNumber: 'G266',
        definition: 'sin, transgression, missing the mark. Failure to conform to God\'s will and law.',
        semanticRange: ['sin', 'transgression', 'wrong', 'offense'],
      },
      'spirit': {
        word: 'πνεῦμα',
        originalLanguage: 'greek',
        transliteration: 'pneûma',
        strongsNumber: 'G4151',
        definition: 'spirit, wind, breath. The Holy Spirit or human spirit.',
        semanticRange: ['spirit', 'wind', 'breath', 'life force'],
      },
      'lord': {
        word: 'κύριος',
        originalLanguage: 'greek',
        transliteration: 'kúrios',
        strongsNumber: 'G2962',
        definition: 'lord, master, owner. Used as a title for God and Christ.',
        semanticRange: ['lord', 'master', 'owner', 'sir'],
      },
      'book': {
        word: 'βίβλος',
        originalLanguage: 'greek',
        transliteration: 'bíblos',
        strongsNumber: 'G976',
        definition: 'book, scroll, written document. From βύβλος (papyrus). Used in Matthew 1:1 for "book of the genealogy".',
        semanticRange: ['book', 'scroll', 'document', 'writing'],
      },
      'genealogy': {
        word: 'γενέσεως',
        originalLanguage: 'greek',
        transliteration: 'genéseōs',
        strongsNumber: 'G1078',
        definition: 'genealogy, generation, origin, birth. Genitive of γένεσις (genesis).',
        semanticRange: ['genealogy', 'generation', 'origin', 'birth', 'lineage'],
      },
      'jesus': {
        word: 'Ἰησοῦς',
        originalLanguage: 'greek',
        transliteration: 'Iēsoûs',
        strongsNumber: 'G2424',
        definition: 'Jesus, Yeshua. Hebrew name meaning "Yahweh saves" or "Yahweh is salvation".',
        semanticRange: ['Jesus', 'savior', 'deliverer'],
      },
      'christ': {
        word: 'Χριστός',
        originalLanguage: 'greek',
        transliteration: 'Christós',
        strongsNumber: 'G5547',
        definition: 'Christ, Anointed One. Translation of Hebrew "Messiah". The promised deliverer.',
        semanticRange: ['Christ', 'anointed', 'messiah', 'deliverer'],
      },
      'son': {
        word: 'υἱός',
        originalLanguage: 'greek',
        transliteration: 'huiós',
        strongsNumber: 'G5207',
        definition: 'son, child, descendant. Can refer to literal sons, spiritual sons, or divine Son.',
        semanticRange: ['son', 'child', 'descendant', 'heir'],
      },
      'david': {
        word: 'Δαυίδ',
        originalLanguage: 'greek',
        transliteration: 'Dauíd',
        strongsNumber: 'G1138',
        definition: 'David, Hebrew דָּוִד. King of Israel, ancestor of Jesus.',
        semanticRange: ['David', 'king'],
      },
      'god': {
        word: 'θεός',
        originalLanguage: 'greek',
        transliteration: 'theós',
        strongsNumber: 'G2316',
        definition: 'God, deity, divine being. The one true God or pagan deities.',
        semanticRange: ['God', 'deity', 'divine', 'god'],
      },
      'glory': {
        word: 'δόξα',
        originalLanguage: 'greek',
        transliteration: 'dóxa',
        strongsNumber: 'G1391',
        definition: 'glory, honor, praise, splendor. Divine radiance and excellence.',
        semanticRange: ['glory', 'honor', 'praise', 'splendor', 'magnificence'],
      },
      'mercy': {
        word: 'ἔλεος',
        originalLanguage: 'greek',
        transliteration: 'éleos',
        strongsNumber: 'G1656',
        definition: 'mercy, compassion, pity. Divine compassion and kindness.',
        semanticRange: ['mercy', 'compassion', 'pity', 'kindness'],
      },
      'covenant': {
        word: 'διαθήκη',
        originalLanguage: 'greek',
        transliteration: 'diathḗkē',
        strongsNumber: 'G1242',
        definition: 'covenant, testament, agreement. A binding agreement, especially between God and His people.',
        semanticRange: ['covenant', 'testament', 'agreement', 'contract'],
      },
      'world': {
        word: 'κόσμος',
        originalLanguage: 'greek',
        transliteration: 'kósmos',
        strongsNumber: 'G2889',
        definition: 'world, universe, order, adornment. The created order, or humanity in opposition to God.',
        semanticRange: ['world', 'universe', 'order', 'system'],
      },
      'kingdom': {
        word: 'βασιλεία',
        originalLanguage: 'greek',
        transliteration: 'basileía',
        strongsNumber: 'G932',
        definition: 'kingdom, reign, rule. The realm where God\'s will is perfectly done.',
        semanticRange: ['kingdom', 'reign', 'rule', 'realm'],
      },
      'heaven': {
        word: 'οὐρανός',
        originalLanguage: 'greek',
        transliteration: 'ouranós',
        strongsNumber: 'G3772',
        definition: 'heaven, sky, heavens. The abode of God and the celestial realm.',
        semanticRange: ['heaven', 'sky', 'heavens', 'celestial'],
      },
      'earth': {
        word: 'γῆ',
        originalLanguage: 'greek',
        transliteration: 'gē',
        strongsNumber: 'G1093',
        definition: 'earth, land, ground, country. The physical world or a specific territory.',
        semanticRange: ['earth', 'land', 'ground', 'world', 'country'],
      },
      'heart': {
        word: 'καρδία',
        originalLanguage: 'greek',
        transliteration: 'kardía',
        strongsNumber: 'G2588',
        definition: 'heart, inner self, center of emotion and thought. The seat of the will and affections.',
        semanticRange: ['heart', 'inner self', 'mind', 'soul'],
      },
      'soul': {
        word: 'ψυχή',
        originalLanguage: 'greek',
        transliteration: 'psūchḗ',
        strongsNumber: 'G5590',
        definition: 'soul, life, person. The animating principle of life, or the whole person.',
        semanticRange: ['soul', 'life', 'person', 'self'],
      },
      'body': {
        word: 'σῶμα',
        originalLanguage: 'greek',
        transliteration: 'sôma',
        strongsNumber: 'G4983',
        definition: 'body, physical form. The material part of a person, or the church as Christ\'s body.',
        semanticRange: ['body', 'physical', 'form', 'corpse'],
      },
      'blood': {
        word: 'αἷμα',
        originalLanguage: 'greek',
        transliteration: 'haîma',
        strongsNumber: 'G129',
        definition: 'blood, life. In biblical thought, blood represents life itself, especially in sacrificial contexts.',
        semanticRange: ['blood', 'life', 'death'],
      },
      'water': {
        word: 'ὕδωρ',
        originalLanguage: 'greek',
        transliteration: 'hýdōr',
        strongsNumber: 'G5204',
        definition: 'water, liquid. Used literally and symbolically (cleansing, life, Spirit).',
        semanticRange: ['water', 'liquid', 'rain'],
      },
      'light': {
        word: 'φῶς',
        originalLanguage: 'greek',
        transliteration: 'phôs',
        strongsNumber: 'G5457',
        definition: 'light, illumination. Both physical light and spiritual illumination (God, truth).',
        semanticRange: ['light', 'illumination', 'brightness', 'understanding'],
      },
      'darkness': {
        word: 'σκοτία',
        originalLanguage: 'greek',
        transliteration: 'skotía',
        strongsNumber: 'G4653',
        definition: 'darkness, spiritual blindness. Absence of light, both physical and spiritual.',
        semanticRange: ['darkness', 'blindness', 'ignorance'],
      },
      'day': {
        word: 'ἡμέρα',
        originalLanguage: 'greek',
        transliteration: 'hēméra',
        strongsNumber: 'G2250',
        definition: 'day, time period, era. A 24-hour period or a specific time.',
        semanticRange: ['day', 'time', 'period', 'era'],
      },
      'night': {
        word: 'νύξ',
        originalLanguage: 'greek',
        transliteration: 'nýx',
        strongsNumber: 'G3571',
        definition: 'night, darkness. The time of darkness between sunset and sunrise.',
        semanticRange: ['night', 'darkness'],
      },
      'name': {
        word: 'ὄνομα',
        originalLanguage: 'greek',
        transliteration: 'ónoma',
        strongsNumber: 'G3686',
        definition: 'name, reputation, authority. In biblical thought, a name represents character and authority.',
        semanticRange: ['name', 'reputation', 'authority', 'character'],
      },
      'man': {
        word: 'ἄνθρωπος',
        originalLanguage: 'greek',
        transliteration: 'ánthrōpos',
        strongsNumber: 'G444',
        definition: 'man, human, person. Generic term for humanity, male or female.',
        semanticRange: ['man', 'human', 'person', 'mankind'],
      },
      'woman': {
        word: 'γυνή',
        originalLanguage: 'greek',
        transliteration: 'gynḗ',
        strongsNumber: 'G1135',
        definition: 'woman, wife, female. An adult female person.',
        semanticRange: ['woman', 'wife', 'female'],
      },
      'child': {
        word: 'τέκνον',
        originalLanguage: 'greek',
        transliteration: 'téknon',
        strongsNumber: 'G5043',
        definition: 'child, offspring, descendant. A son or daughter, or spiritual children.',
        semanticRange: ['child', 'offspring', 'descendant', 'son', 'daughter'],
      },
      'bread': {
        word: 'ἄρτος',
        originalLanguage: 'greek',
        transliteration: 'ártos',
        strongsNumber: 'G740',
        definition: 'bread, food, loaf. Staple food, or symbolically, spiritual nourishment.',
        semanticRange: ['bread', 'food', 'loaf'],
      },
      'wine': {
        word: 'οἶνος',
        originalLanguage: 'greek',
        transliteration: 'oînos',
        strongsNumber: 'G3631',
        definition: 'wine, fermented grape juice. Used in celebration, communion, and sometimes as a symbol.',
        semanticRange: ['wine', 'drink'],
      },
      'law': {
        word: 'νόμος',
        originalLanguage: 'greek',
        transliteration: 'nómos',
        strongsNumber: 'G3551',
        definition: 'law, principle, Torah. Mosaic law or a governing rule/principle.',
        semanticRange: ['law', 'principle', 'torah'],
      },
      'grace_greek': {
        word: 'χάρις',
        originalLanguage: 'greek',
        transliteration: 'cháris',
        strongsNumber: 'G5485',
        definition: 'grace, favor, kindness. Unmerited favor from God.',
        semanticRange: ['grace', 'favor', 'kindness'],
      },
      'truth_greek': {
        word: 'ἀλήθεια',
        originalLanguage: 'greek',
        transliteration: 'alḗtheia',
        strongsNumber: 'G225',
        definition: 'truth, reality, integrity. That which is in accordance with fact and God.',
        semanticRange: ['truth', 'reality', 'integrity'],
      },
      'faithfulness': {
        word: 'πίστις',
        originalLanguage: 'greek',
        transliteration: 'pístis',
        strongsNumber: 'G4102',
        definition: 'faith, trust, faithfulness. Reliance upon and fidelity to God.',
        semanticRange: ['faith', 'trust', 'faithfulness'],
      },
      'righteous': {
        word: 'δίκαιος',
        originalLanguage: 'greek',
        transliteration: 'díkaios',
        strongsNumber: 'G1342',
        definition: 'righteous, just, upright. Conforming to God\'s standard.',
        semanticRange: ['righteous', 'just', 'upright'],
      },
      'justification': {
        word: 'δικαίωσις',
        originalLanguage: 'greek',
        transliteration: 'dikaíōsis',
        strongsNumber: 'G1347',
        definition: 'justification, acquittal. Declaration of righteousness.',
        semanticRange: ['justification', 'acquittal'],
      },
      'sanctification': {
        word: 'ἁγιασμός',
        originalLanguage: 'greek',
        transliteration: 'hagiasmós',
        strongsNumber: 'G38',
        definition: 'sanctification, holiness. Set-apartness, consecration to God.',
        semanticRange: ['sanctification', 'holiness', 'consecration'],
      },
      'redemption': {
        word: 'ἀπολύτρωσις',
        originalLanguage: 'greek',
        transliteration: 'apolýtrōsis',
        strongsNumber: 'G629',
        definition: 'redemption, release, ransom. Liberation through payment.',
        semanticRange: ['redemption', 'ransom', 'release'],
      },
      'forgiveness': {
        word: 'ἄφεσις',
        originalLanguage: 'greek',
        transliteration: 'áphesis',
        strongsNumber: 'G859',
        definition: 'forgiveness, pardon, release. Remission of sins.',
        semanticRange: ['forgiveness', 'remission', 'release'],
      },
      'covenant_greek': {
        word: 'διαθήκη',
        originalLanguage: 'greek',
        transliteration: 'diathḗkē',
        strongsNumber: 'G1242',
        definition: 'covenant, testament. Binding arrangement, often initiated by God.',
        semanticRange: ['covenant', 'testament', 'agreement'],
      },
      'prophet': {
        word: 'προφήτης',
        originalLanguage: 'greek',
        transliteration: 'prophḗtēs',
        strongsNumber: 'G4396',
        definition: 'prophet, spokesman. One who speaks forth God\'s message.',
        semanticRange: ['prophet', 'spokesman'],
      },
      'apostle': {
        word: 'ἀπόστολος',
        originalLanguage: 'greek',
        transliteration: 'apóstolos',
        strongsNumber: 'G652',
        definition: 'apostle, envoy. A commissioned messenger, especially the Twelve.',
        semanticRange: ['apostle', 'envoy', 'messenger'],
      },
      'priest': {
        word: 'ἱερεύς',
        originalLanguage: 'greek',
        transliteration: 'hiereús',
        strongsNumber: 'G2409',
        definition: 'priest. One who offers sacrifices; used of Christ and temple priests.',
        semanticRange: ['priest', 'sacrificer'],
      },
      'king': {
        word: 'βασιλεύς',
        originalLanguage: 'greek',
        transliteration: 'basileús',
        strongsNumber: 'G935',
        definition: 'king, ruler. One who reigns.',
        semanticRange: ['king', 'ruler'],
      },
      'love_brotherly': {
        word: 'φιλαδελφία',
        originalLanguage: 'greek',
        transliteration: 'philadelphía',
        strongsNumber: 'G5360',
        definition: 'brotherly love, affection among believers.',
        semanticRange: ['brotherly love', 'affection'],
      },
      // Hebrew words (for OT passages)
      'beginning': {
        word: 'בְּרֵאשִׁית',
        originalLanguage: 'hebrew',
        transliteration: 'bereshit',
        strongsNumber: 'H7225',
        definition: 'beginning, first, chief. In Genesis 1:1, "In the beginning" - the start of creation.',
        semanticRange: ['beginning', 'first', 'chief', 'head'],
      },
      'created': {
        word: 'בָּרָא',
        originalLanguage: 'hebrew',
        transliteration: 'bārā',
        strongsNumber: 'H1254',
        definition: 'to create, make, shape. Used exclusively of God\'s creative activity.',
        semanticRange: ['create', 'make', 'form', 'shape'],
      },
      'create': {
        word: 'בָּרָא',
        originalLanguage: 'hebrew',
        transliteration: 'bārā',
        strongsNumber: 'H1254',
        definition: 'to create, make, shape. Used exclusively of God\'s creative activity.',
        semanticRange: ['create', 'make', 'form', 'shape'],
      },
      'god_hebrew': {
        word: 'אֱלֹהִים',
        originalLanguage: 'hebrew',
        transliteration: 'elohim',
        strongsNumber: 'H430',
        definition: 'God, gods, divine being. Plural form used with singular meaning for the one true God.',
        semanticRange: ['God', 'gods', 'divine', 'deity'],
      },
      // The Greek lexicon uses the `_hebrew` suffix elsewhere for Semitic
      // entries appended to it (`covenant_hebrew`, `truth_hebrew`, ...). Without
      // it, these two keys silently replaced the Greek `heaven`/`earth` entries
      // above, so a Greek passage resolved those words to Hebrew.
      'heaven_hebrew': {
        word: 'שָׁמַיִם',
        originalLanguage: 'hebrew',
        transliteration: 'shamayim',
        strongsNumber: 'H8064',
        definition: 'heaven, heavens, sky. The abode of God and the expanse above.',
        semanticRange: ['heaven', 'heavens', 'sky', 'firmament'],
      },
      'earth_hebrew': {
        word: 'אֶרֶץ',
        originalLanguage: 'hebrew',
        transliteration: 'erets',
        strongsNumber: 'H776',
        definition: 'earth, land, ground. The physical world, or a specific territory.',
        semanticRange: ['earth', 'land', 'ground', 'world'],
      },
      'covenant_hebrew': { // Different key to avoid conflict with Greek
        word: 'בְּרִית',
        originalLanguage: 'hebrew',
        transliteration: 'bərît',
        strongsNumber: 'H1285',
        definition: 'covenant, alliance, agreement. A binding promise between God and His people. (Hebrew)',
        semanticRange: ['covenant', 'alliance', 'agreement', 'treaty'],
      },
      'yhwh': {
        word: 'יְהוָה',
        originalLanguage: 'hebrew',
        transliteration: 'YHWH',
        strongsNumber: 'H3068',
        definition: 'YHWH, the personal name of God. Often translated as LORD in English Bibles.',
        semanticRange: ['LORD', 'YHWH', 'God', 'deity'],
      },
      'shepherd': {
        word: 'רֹעֶה',
        originalLanguage: 'hebrew',
        transliteration: 'rōʿeh',
        strongsNumber: 'H7462',
        definition: 'shepherd, one who tends flocks. Used metaphorically of God and leaders.',
        semanticRange: ['shepherd', 'pastor', 'tender', 'guardian'],
      },
      'king_hebrew': {
        word: 'מֶלֶךְ',
        originalLanguage: 'hebrew',
        transliteration: 'melech',
        strongsNumber: 'H4428',
        definition: 'king, ruler. Sovereign over a people.',
        semanticRange: ['king', 'ruler'],
      },
      'priest_hebrew': {
        word: 'כֹּהֵן',
        originalLanguage: 'hebrew',
        transliteration: 'kōhēn',
        strongsNumber: 'H3548',
        definition: 'priest. One who ministers at the altar.',
        semanticRange: ['priest'],
      },
      'prophet_hebrew': {
        word: 'נָבִיא',
        originalLanguage: 'hebrew',
        transliteration: 'nāvīʼ',
        strongsNumber: 'H5030',
        definition: 'prophet, spokesman for God.',
        semanticRange: ['prophet', 'spokesman'],
      },
      'covenant_hebrew_alt': {
        word: 'בְּרִית',
        originalLanguage: 'hebrew',
        transliteration: 'berit',
        strongsNumber: 'H1285',
        definition: 'covenant, treaty, alliance.',
        semanticRange: ['covenant', 'treaty', 'alliance'],
      },
      'righteous_hebrew': {
        word: 'צַדִּיק',
        originalLanguage: 'hebrew',
        transliteration: 'tsaddiq',
        strongsNumber: 'H6662',
        definition: 'righteous, just. Conforming to the standard.',
        semanticRange: ['righteous', 'just'],
      },
      'justice_hebrew': {
        word: 'מִשְׁפָּט',
        originalLanguage: 'hebrew',
        transliteration: 'mishpat',
        strongsNumber: 'H4941',
        definition: 'judgment, justice, decision.',
        semanticRange: ['justice', 'judgment', 'decision'],
      },
      'mercy_hebrew': {
        word: 'חֶסֶד',
        originalLanguage: 'hebrew',
        transliteration: 'ḥesed',
        strongsNumber: 'H2617',
        definition: 'steadfast love, mercy, covenant loyalty.',
        semanticRange: ['mercy', 'steadfast love', 'loyalty'],
      },
      'truth_hebrew': {
        word: 'אֱמֶת',
        originalLanguage: 'hebrew',
        transliteration: 'emet',
        strongsNumber: 'H571',
        definition: 'truth, reliability, faithfulness.',
        semanticRange: ['truth', 'reliability', 'faithfulness'],
      },
      'holy_hebrew': {
        word: 'קָדוֹשׁ',
        originalLanguage: 'hebrew',
        transliteration: 'qadosh',
        strongsNumber: 'H6918',
        definition: 'holy, sacred, set apart.',
        semanticRange: ['holy', 'sacred'],
      },
      'spirit_hebrew': {
        word: 'רוּחַ',
        originalLanguage: 'hebrew',
        transliteration: 'ruach',
        strongsNumber: 'H7307',
        definition: 'spirit, breath, wind.',
        semanticRange: ['spirit', 'breath', 'wind'],
      },
    };
    
    // Hebrew lexicon (for OT passages)
    const hebrewLexicon: Record<string, z.infer<typeof LexicalWordSchema>> = {
      'beginning': {
        word: 'בְּרֵאשִׁית',
        originalLanguage: 'hebrew',
        transliteration: 'bereshit',
        strongsNumber: 'H7225',
        definition: 'beginning, first, chief. In Genesis 1:1, "In the beginning" - the start of creation.',
        semanticRange: ['beginning', 'first', 'chief', 'head'],
      },
      'created': {
        word: 'בָּרָא',
        originalLanguage: 'hebrew',
        transliteration: 'bārā',
        strongsNumber: 'H1254',
        definition: 'to create, make, shape. Used exclusively of God\'s creative activity.',
        semanticRange: ['create', 'make', 'form', 'shape'],
      },
      'create': {
        word: 'בָּרָא',
        originalLanguage: 'hebrew',
        transliteration: 'bārā',
        strongsNumber: 'H1254',
        definition: 'to create, make, shape. Used exclusively of God\'s creative activity.',
        semanticRange: ['create', 'make', 'form', 'shape'],
      },
      'god': {
        word: 'אֱלֹהִים',
        originalLanguage: 'hebrew',
        transliteration: 'elohim',
        strongsNumber: 'H430',
        definition: 'God, gods, divine being. Plural form used with singular meaning for the one true God.',
        semanticRange: ['God', 'gods', 'divine', 'deity'],
      },
      'heaven': {
        word: 'שָׁמַיִם',
        originalLanguage: 'hebrew',
        transliteration: 'shamayim',
        strongsNumber: 'H8064',
        definition: 'heaven, heavens, sky. The abode of God and the expanse above.',
        semanticRange: ['heaven', 'heavens', 'sky', 'firmament'],
      },
      'heavens': {
        word: 'שָׁמַיִם',
        originalLanguage: 'hebrew',
        transliteration: 'shamayim',
        strongsNumber: 'H8064',
        definition: 'heaven, heavens, sky. The abode of God and the expanse above.',
        semanticRange: ['heaven', 'heavens', 'sky', 'firmament'],
      },
      'earth': {
        word: 'אֶרֶץ',
        originalLanguage: 'hebrew',
        transliteration: 'erets',
        strongsNumber: 'H776',
        definition: 'earth, land, ground. The physical world, or a specific territory.',
        semanticRange: ['earth', 'land', 'ground', 'world'],
      },
      'was': {
        word: 'הָיָה',
        originalLanguage: 'hebrew',
        transliteration: 'hayah',
        strongsNumber: 'H1961',
        definition: 'to be, become, exist, happen. Indicates existence or state of being.',
        semanticRange: ['be', 'become', 'exist', 'happen'],
      },
      'spirit': {
        word: 'רוּחַ',
        originalLanguage: 'hebrew',
        transliteration: 'ruach',
        strongsNumber: 'H7307',
        definition: 'spirit, wind, breath. The Holy Spirit or human spirit, also wind or breath.',
        semanticRange: ['spirit', 'wind', 'breath', 'life force'],
      },
      'lord': {
        word: 'יְהוָה',
        originalLanguage: 'hebrew',
        transliteration: 'YHWH',
        strongsNumber: 'H3068',
        definition: 'YHWH, the personal name of God. Often translated as LORD in English Bibles.',
        semanticRange: ['LORD', 'YHWH', 'God', 'deity'],
      },
      'covenant': {
        word: 'בְּרִית',
        originalLanguage: 'hebrew',
        transliteration: 'bərît',
        strongsNumber: 'H1285',
        definition: 'covenant, alliance, agreement. A binding promise between God and His people. (Hebrew)',
        semanticRange: ['covenant', 'alliance', 'agreement', 'treaty'],
      },
      'shepherd': {
        word: 'רֹעֶה',
        originalLanguage: 'hebrew',
        transliteration: 'rōʿeh',
        strongsNumber: 'H7462',
        definition: 'shepherd, one who tends flocks. Used metaphorically of God and leaders.',
        semanticRange: ['shepherd', 'pastor', 'tender', 'guardian'],
      },
      'loved': {
        word: 'אָהַב',
        originalLanguage: 'hebrew',
        transliteration: 'ahav',
        strongsNumber: 'H157',
        definition: 'to love, to have affection for. Used for God\'s love for His people.',
        semanticRange: ['love', 'affection', 'devotion'],
      },
      'love': {
        word: 'אָהַב',
        originalLanguage: 'hebrew',
        transliteration: 'ahav',
        strongsNumber: 'H157',
        definition: 'to love, to have affection for. Used for God\'s love for His people.',
        semanticRange: ['love', 'affection', 'devotion'],
      },
    };
    
    // Aramaic lexicon (for Aramaic passages)
    const aramaicLexicon: Record<string, z.infer<typeof LexicalWordSchema>> = {
      'king_aramaic': {
        word: 'מַלְכָּא',
        originalLanguage: 'aramaic',
        transliteration: 'malka',
        strongsNumber: 'H4430',
        definition: 'king (Aramaic). Used frequently in Daniel.',
        semanticRange: ['king', 'ruler'],
      },
      'god_aramaic': {
        word: 'אֱלָהּ',
        originalLanguage: 'aramaic',
        transliteration: 'elah',
        strongsNumber: 'H426',
        definition: 'God (Aramaic). Used in Daniel and Ezra.',
        semanticRange: ['God', 'deity'],
      },
      'interpretation': {
        word: 'פְּשַׁר',
        originalLanguage: 'aramaic',
        transliteration: 'peshar',
        strongsNumber: 'H6591',
        definition: 'interpretation. Term used in dream/vision contexts.',
        semanticRange: ['interpretation', 'explanation'],
      },
    };
    
    // Select lexicon based on detected language
    const lexicon = detectedLanguage === 'hebrew' ? hebrewLexicon :
                    detectedLanguage === 'aramaic' ? aramaicLexicon :
                    greekLexicon;
    
    // Try exact match first
    let entry = lexicon[wordLower];
    
    // Try plural forms and variations
    if (!entry) {
      // Try removing common suffixes
      const variations = [
        wordLower + 's', // plural
        wordLower.replace(/s$/, ''), // singular from plural
        wordLower.replace(/ed$/, ''), // past tense
        wordLower.replace(/ing$/, ''), // present participle
        wordLower.replace(/er$/, ''), // comparative
        wordLower.replace(/est$/, ''), // superlative
      ];
      
      for (const variant of variations) {
        if (lexicon[variant]) {
          entry = lexicon[variant];
          break;
        }
      }
    }
    
    if (entry) {
      return LexicalWordSchema.parse(entry);
    }
    
    // Generic fallback - return null instead of fake data
    // Better to show nothing than incorrect information
    logger.warn(`No lexical data found for "${word}" in ${verse}. Consult a ${detectedLanguage === 'hebrew' ? 'Hebrew' : detectedLanguage === 'aramaic' ? 'Aramaic' : 'Greek'} lexicon.`);
    return null;
  }

  /**
   * Comprehensive cross-reference finder using multiple sources and AI
   * This generates MANY more cross-references than the basic version
   */
  /**
   * Public: `EnhancedBibleService.getCrossReferencesWithSemantics` decorates the
   * unfiltered list, which the cached public `getCrossReferences` does not expose.
   *
   * The source list no longer includes the verses immediately around the
   * source. They were never cross-references — they are the reader's own
   * context — and the passage text (or the chapter the packet publishes as a
   * direction) already carries them, so treating them as links only padded the
   * list and, at `strength: 'strong'` for the nearest verses, outranked the
   * genuine cross-book connections `orderCrossReferences` exists to surface.
   */
  async findComprehensiveCrossReferences(
    reference: string,
    onAiLoss?: (loss: CrossReferenceGenerationLoss) => void,
  ): Promise<any[]> {
    // There is no Open Bible HTTP source any more: `api.openbible.info`
    // answers NXDOMAIN (measured 2026-11-28), so every lookup would wait on a
    // host that does not exist and then return nothing. The published dataset
    // is imported into `cross_references` by
    // `scripts/import-openbible-crossrefs.ts` and read by the caller before
    // this method runs. What remains here are the three live generators below.
    //
    // They are independent. They used to run one after another, so the caller
    // waited for the sum of their latencies (measured 2026-11-14: openbible
    // 4ms, AI 14.2s, word 0.2s, parallel 0ms => ~14.8s). Run them together;
    // the wall clock is now the slowest source, not the total. `Promise.all`
    // keeps the result order, and each source already fails soft, so a
    // rejection returns [] for that source instead of losing the others.
    const settle = <T>(promise: Promise<T[]>, label: string): Promise<T[]> =>
      promise.catch((error) => {
        console.warn(`${label} failed:`, error);
        return [];
      });

    // The AI source reports an unusable reply separately, so `getCrossReferences`
    // can pass the lost-proposal count to the save report instead of pretending
    // the reply yielded fewer connections.
    const aiResult = this.findAICrossReferences(reference).catch((error) => {
      console.warn('AI cross-reference generation failed:', error);
      return { refs: [] as any[], loss: null as CrossReferenceGenerationLoss | null };
    });

    const [ai, wordRefs, parallelRefs] = await Promise.all([
      // 1. AI-generated thematic connections
      aiResult,
      // 2. Word-based connections (same Greek/Hebrew words)
      settle(this.findWordBasedCrossReferences(reference), 'Word-based cross-reference finding'),
      // 3. Parallel passages (synoptic gospels, etc.)
      settle(this.findParallelPassages(reference), 'Parallel passage finding'),
    ]);

    if (ai.loss) {
      onAiLoss?.(ai.loss);
    }

    // The curated block is the last resort, not another source. It contributes
    // only when every remaining live source produced nothing, so a verse with
    // a real generated answer never also gets the hardcoded fallback.
    const curatedRefs =
      ai.refs.length === 0 && wordRefs.length === 0 && parallelRefs.length === 0
        ? this.findCuratedCrossReferences(reference)
        : [];

    return [...ai.refs, ...wordRefs, ...parallelRefs, ...curatedRefs];
  }

  /**
   * Deduplicate cross-references by reference, keeping strongest connection
   */
  private deduplicateCrossReferences(refs: CrossReferenceEvidence[]): CrossReferenceEvidence[] {
    const refMap = new Map<string, CrossReferenceEvidence>();

    for (const ref of refs) {
      const existing = refMap.get(ref.reference);
      if (!existing) {
        refMap.set(ref.reference, ref);
        continue;
      }
      // Keep the better row: verified beats unverified, then stronger beats weaker.
      refMap.set(ref.reference, orderCrossReferences([existing, ref])[0] ?? existing);
    }

    return Array.from(refMap.values());
  }

  /**
   * Use DeepSeek AI to find thematic, conceptual, and intertextual connections
   */
  private async findAICrossReferences(
    reference: string,
  ): Promise<{ refs: any[]; loss: CrossReferenceGenerationLoss | null }> {
    const DEEPSEEK_API_KEY = process.env.DEEPSEEK_API_KEY;
    if (!DEEPSEEK_API_KEY) {
      return { refs: [], loss: null };
    }

    try {
      // Get the verse text first
      const verse = await this.getVerse(reference);
      if (!verse) {
        return { refs: [], loss: null };
      }

      // A bounded ask, not a bigger budget. Measured against the live model on
      // 2026-11-28: the old "aim for 50-100+" prompt never stopped on its own.
      // Obadiah 1:1 returned finish_reason `length` at max_tokens 3000 (3,000
      // completion tokens, 11,120 chars, 30 named proposals), again at 8192
      // (28,803 chars) and again at 16384 (58,769 chars); John 3:16 did the
      // same. Raising the budget therefore cannot produce complete JSON. Asking
      // for at most 20 entries, a twelve-word `reason` and no `text` field
      // completes at ~950-990 completion tokens (~3,300 chars) with
      // finish_reason `stop` for both references, so one call suffices and the
      // per-reference wall clock falls from ~13.5s (3,000-token cap) to ~3.5s.
      // The verse text is fetched below, so the model no longer has to quote it.
      // The connection-type vocabulary is `GENERATED_CONNECTION_TYPES`, not a
      // second copy of it. `fulfillment` is not offered: the model cannot tell
      // a prediction from shared imagery (see the constant's comment), so the
      // type is reserved for the curated block.
      const prompt = crossReferenceGenerationPrompt(reference, verse.text);

      const messages = [
        {
          role: 'system',
          content: 'You are an expert biblical scholar specializing in intertextual analysis and cross-referencing. Return only valid JSON arrays.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ];

      const response = await fetch('https://api.deepseek.com/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${DEEPSEEK_API_KEY}`,
        },
        body: JSON.stringify({
          model: 'deepseek-chat',
          messages,
          temperature: 0.3,
          // Enough for the bounded reply with margin: the measured completion
          // is ~950-990 tokens. This is not the old "raise the budget" fix —
          // the 20-entry bound above is what makes the reply complete.
          max_tokens: 3000,
        }),
        signal: AbortSignal.timeout(30000), // 30s timeout for AI call
      });

      if (response.ok) {
        const data = await response.json();
        const finishReason: string | null =
          typeof data.choices?.[0]?.finish_reason === 'string'
            ? data.choices[0].finish_reason
            : null;
        const content: string = data.choices?.[0]?.message?.content || '';
        const { rows, loss } = parseCrossReferenceReply(content, finishReason);

        if (loss) {
          // Distinct from "the model returned valid JSON with no rows": the
          // reply was unusable and the proposals it named are counted on the
          // save report. No row is recovered, so no strength/type is invented.
          console.warn(
            `AI cross-reference reply unusable (${loss.reason}, finish_reason=${loss.finishReason ?? 'unknown'}): ${loss.proposals} proposal(s) discarded; nothing was stored for them.`,
          );
          return { refs: [], loss };
        }

        // Fetch actual verse text for references that don't have it. The
        // prompt no longer asks for `text`, both to keep the reply inside the
        // output budget and because the reader's own verse is the accurate one.
        // There is no silent slice here: the prompt bounds the reply at 20, and
        // anything it nevertheless returns is model-asserted and kept.
        const limitedRefs = rows as any[];

        const enrichedRefs = await Promise.all(
          limitedRefs.map(async (ref: any) => {
            const mapping = mapGeneratedConnectionType(ref.connectionType || 'thematic');
            const mapped = {
              ...ref,
              connectionType: mapping.connectionType,
              strength: this.mapStrength(ref.strength || 'moderate'),
              // A demoted type keeps the model's claim and reason on the row
              // as a note, so the reader can see what the model asserted even
              // though the type the generator stores is `thematic`.
              ...(mapping.demotedFrom
                ? { demotionNote: demotedConnectionTypeNote(ref.reason) }
                : {}),
            };
            if (ref.text || !ref.reference) {
              return mapped;
            }
            try {
              // Add timeout for individual verse fetches
              const verseText = await Promise.race([
                this.getVerse(ref.reference),
                new Promise<null>((resolve) => setTimeout(() => resolve(null), 3000)),
              ]).catch(() => null);
              return {
                ...mapped,
                text: verseText?.text || ref.text || ref.reference,
              };
            } catch {
              return {
                ...mapped,
                text: ref.reference, // At least show the reference
              };
            }
          }),
        );

        return { refs: enrichedRefs, loss: null };
      }
    } catch (error) {
      console.warn('AI cross-reference generation error:', error);
    }

    return { refs: [], loss: null };
  }

  /**
   * Find cross-references based on shared original language words
   */
  private async findWordBasedCrossReferences(reference: string): Promise<any[]> {
    try {
      const originalLang = await this.getOriginalLanguageData(reference);
      if (!originalLang || originalLang.length === 0) {
        return [];
      }
      
      // Extract key words (nouns, verbs, important terms)
      const keyWords = originalLang
        .filter(word => 
          word.partOfSpeech === 'noun' || 
          word.partOfSpeech === 'verb'
        )
        .map(word => ({
          original: word.word,
          strongs: word.strongsNumber,
          lemma: word.lemma,
        }))
        .slice(0, 10); // Focus on top 10 key words
      
      if (keyWords.length === 0) {
        return [];
      }
      
      // For now, return a subset - in production, you'd search a database
      // of all verses with these words
      // This is a placeholder that would need a word-indexed Bible database
      const wordBasedRefs: any[] = [];
      
      // In a full implementation, you'd query:
      // - A database of all Greek/Hebrew words indexed by verse
      // - Strong's number database
      // - Lemma-based search
      
      return wordBasedRefs;
    } catch (error) {
      return [];
    }
  }

  /**
   * Find parallel passages (synoptic gospels, etc.)
   */
  private async findParallelPassages(reference: string): Promise<any[]> {
    const parsed = this.parseReference(reference);
    if (!parsed) return [];
    
    const parallels: any[] = [];
    const bookLower = parsed.book.toLowerCase();
    
    // Synoptic Gospel parallels
    const synopticMap: Record<string, string[]> = {
      'matthew': ['mark', 'luke'],
      'mark': ['matthew', 'luke'],
      'luke': ['matthew', 'mark'],
    };
    
    if (synopticMap[bookLower]) {
      for (const parallelBook of synopticMap[bookLower]) {
        const parallelRef = `${parallelBook} ${parsed.chapter}:${parsed.verse}`;
        try {
          const verse = await this.getVerse(parallelRef).catch(() => null);
          if (verse) {
            parallels.push({
              reference: parallelRef,
              text: verse.text,
              connectionType: 'parallel' as const,
              strength: 'strong' as const,
            });
          }
        } catch {
          // Skip if verse doesn't exist
        }
      }
    }
    
    return parallels;
  }

  /**
   * Map strength values to our schema
   */
  private mapStrength(strength: string): 'strong' | 'moderate' | 'weak' {
    const normalized = strength.toLowerCase();
    if (normalized.includes('strong') || normalized.includes('high')) return 'strong';
    if (normalized.includes('weak') || normalized.includes('low')) return 'weak';
    return 'moderate';
  }

  /**
   * Curated cross-reference fallback for a few popular verses.
   *
   * Static data, not generated: it is used only when the single Open Bible
   * request returned nothing. It must never be unioned in beside a real Open
   * Bible answer, or the reader sees rows for verses the API already covered.
   * Every row is checked against `CrossReferenceSchema` by the caller, so the
   * connection types here have to be the schema's vocabulary.
   */
  private findCuratedCrossReferences(reference: string): any[] {
    // Mark provenance before the rows reach the save path: the schema knows
    // `curated`, and `saveCrossReferenceRows` writes `source = 'curated'` for
    // them instead of stamping a person's row as model output. The type list
    // reserved `fulfillment` for exactly these rows, so the label has to be
    // real in the database.
    return this.curatedReferenceRows(reference).map((row) => ({ ...row, curated: true }));
  }

  private curatedReferenceRows(reference: string): any[] {
    const refLower = reference.toLowerCase().replace(/\s+/g, ' ');

    // A plain substring test is wrong here in two ways: `john 1:1` is a prefix
    // of `john 1:14`, and `john 1:1` appears inside `1 john 1:1`. A block must
    // match the verse it names, so reject a numerical continuation and a
    // numbered-book prefix the needle does not carry.
    const includes = (needle: string): boolean => {
      const at = refLower.indexOf(needle);
      if (at === -1) return false;
      if (at > 0 && /\d\s*$/.test(refLower.slice(0, at))) return false;
      return !/\d/.test(refLower[at + needle.length] ?? '');
    };
    
    // Example: John 1:1 cross-references
    if (includes('john 1:1') || includes('john1:1')) {
      return [
        {
          reference: 'Genesis 1:1',
          text: 'In the beginning, God created the heavens and the earth.',
          connectionType: 'thematic',
          strength: 'strong',
        },
        {
          reference: 'Hebrews 1:1-3',
          text: 'Long ago, at many times and in many ways, God spoke to our fathers...',
          connectionType: 'thematic',
          strength: 'strong',
        },
      ];
    }
    
    // John 1:14
    if (includes('john 1:14') || includes('john1:14')) {
      return [
        {
          reference: 'Genesis 1:1',
          text: 'In the beginning, God created...',
          connectionType: 'thematic',
          strength: 'moderate',
        },
        {
          reference: 'Colossians 1:15',
          text: 'He is the image of the invisible God...',
          connectionType: 'thematic',
          strength: 'strong',
        },
        {
          reference: 'Philippians 2:5-11',
          text: 'Christ Jesus, who...emptied himself...',
          connectionType: 'thematic',
          strength: 'strong',
        },
      ];
    }
    
    // Romans 8:28 - Predestination and God's sovereignty
    if (includes('romans 8:28') || includes('romans8:28')) {
      return [
        {
          reference: 'Romans 8:29-30',
          text: 'For those God foreknew he also predestined...',
          connectionType: 'thematic',
          strength: 'strong',
        },
        {
          reference: 'Ephesians 1:4-5',
          text: 'He chose us in him before the foundation of the world...',
          connectionType: 'thematic',
          strength: 'strong',
        },
        {
          reference: 'Genesis 50:20',
          text: 'You intended to harm me, but God intended it for good...',
          connectionType: 'thematic',
          strength: 'moderate',
        },
      ];
    }
    
    // John 3:16 - Gospel and salvation
    if (includes('john 3:16') || includes('john3:16')) {
      return [
        {
          reference: 'Romans 5:8',
          text: 'But God demonstrates his own love for us...',
          connectionType: 'thematic',
          strength: 'strong',
        },
        {
          reference: 'Ephesians 2:8-9',
          text: 'For it is by grace you have been saved, through faith...',
          connectionType: 'thematic',
          strength: 'strong',
        },
        {
          reference: '1 John 4:9-10',
          text: 'This is how God showed his love among us...',
          connectionType: 'thematic',
          strength: 'strong',
        },
      ];
    }
    
    // Ephesians 2:8 - Grace and salvation
    if (includes('ephesians 2:8') || includes('ephesians2:8')) {
      return [
        {
          reference: 'Romans 3:24',
          text: '...justified freely by his grace...',
          connectionType: 'thematic',
          strength: 'strong',
        },
        {
          reference: 'Titus 3:5',
          text: 'He saved us, not because of righteous things we had done...',
          connectionType: 'thematic',
          strength: 'strong',
        },
        {
          reference: 'John 3:16',
          text: 'For God so loved the world...',
          connectionType: 'thematic',
          strength: 'moderate',
        },
      ];
    }
    
    // Genesis 1:1 - Creation
    if (includes('genesis 1:1') || includes('genesis1:1')) {
      return [
        {
          reference: 'John 1:1-3',
          text: 'In the beginning was the Word...',
          connectionType: 'thematic',
          strength: 'strong',
        },
        {
          reference: 'Hebrews 1:2',
          text: '...through whom also he created the world...',
          connectionType: 'thematic',
          strength: 'strong',
        },
        {
          reference: 'Colossians 1:16',
          text: 'For in him all things were created...',
          connectionType: 'thematic',
          strength: 'strong',
        },
      ];
    }
    
    // Matthew 28:19 - Great Commission
    if (includes('matthew 28:19') || includes('matthew28:19')) {
      return [
        {
          reference: 'Mark 16:15',
          text: 'Go into all the world and preach the gospel...',
          connectionType: 'parallel',
          strength: 'strong',
        },
        {
          reference: 'Acts 1:8',
          text: 'But you will receive power... and you will be my witnesses...',
          connectionType: 'thematic',
          strength: 'strong',
        },
        {
          reference: '2 Corinthians 5:20',
          text: 'We are therefore Christ\'s ambassadors...',
          connectionType: 'thematic',
          strength: 'moderate',
        },
      ];
    }
    
    // 1 Corinthians 13:4 - Love
    if (includes('1 corinthians 13:4') || includes('1corinthians13:4') || includes('1 cor 13:4')) {
      return [
        {
          reference: '1 Corinthians 13:4-7',
          text: 'Love is patient, love is kind...',
          connectionType: 'thematic',
          strength: 'strong',
        },
        {
          reference: '1 John 4:16',
          text: 'God is love...',
          connectionType: 'thematic',
          strength: 'strong',
        },
        {
          reference: 'Romans 13:10',
          text: 'Love does no harm to a neighbor...',
          connectionType: 'thematic',
          strength: 'moderate',
        },
      ];
    }
    
    // Philippians 4:13 - Strength in Christ
    if (includes('philippians 4:13') || includes('philippians4:13')) {
      return [
        {
          reference: '2 Corinthians 12:9',
          text: 'My grace is sufficient for you...',
          connectionType: 'thematic',
          strength: 'strong',
        },
        {
          reference: 'Isaiah 40:29',
          text: 'He gives strength to the weary...',
          connectionType: 'thematic',
          strength: 'moderate',
        },
        {
          reference: 'Ephesians 3:16',
          text: 'I pray that out of his glorious riches he may strengthen you...',
          connectionType: 'thematic',
          strength: 'moderate',
        },
      ];
    }
    
    // Jeremiah 29:11 - Plans and hope
    if (includes('jeremiah 29:11') || includes('jeremiah29:11')) {
      return [
        {
          reference: 'Romans 8:28',
          text: 'And we know that in all things God works for the good...',
          connectionType: 'thematic',
          strength: 'strong',
        },
        {
          reference: 'Proverbs 19:21',
          text: 'Many are the plans in a person\'s heart...',
          connectionType: 'thematic',
          strength: 'moderate',
        },
        {
          reference: 'Isaiah 55:8-9',
          text: 'For my thoughts are not your thoughts...',
          connectionType: 'thematic',
          strength: 'moderate',
        },
      ];
    }
    
    // Proverbs 3:5-6 - Trust
    if (includes('proverbs 3:5') || includes('proverbs3:5') || includes('proverbs 3:6')) {
      return [
        {
          reference: 'Psalm 37:5',
          text: 'Commit your way to the LORD...',
          connectionType: 'thematic',
          strength: 'strong',
        },
        {
          reference: 'Isaiah 26:4',
          text: 'Trust in the LORD forever...',
          connectionType: 'thematic',
          strength: 'strong',
        },
        {
          reference: 'Proverbs 16:3',
          text: 'Commit to the LORD whatever you do...',
          connectionType: 'thematic',
          strength: 'moderate',
        },
      ];
    }
    
    // Isaiah 53:5 - Suffering servant
    if (includes('isaiah 53:5') || includes('isaiah53:5')) {
      return [
        {
          reference: '1 Peter 2:24',
          text: 'He himself bore our sins in his body on the cross...',
          connectionType: 'fulfillment',
          strength: 'strong',
        },
        {
          reference: 'Romans 5:8',
          text: 'But God demonstrates his own love for us...',
          connectionType: 'thematic',
          strength: 'strong',
        },
        {
          reference: 'Matthew 8:17',
          text: 'This was to fulfill what was spoken through the prophet Isaiah...',
          connectionType: 'fulfillment',
          strength: 'strong',
        },
      ];
    }
    
    // Psalm 23:1 - The Lord is my shepherd
    //
    // John 10:11 is shared shepherd imagery, not a prediction and its
    // fulfilment: Psalm 23:1 makes no claim about a future shepherd. It is
    // typed `thematic` here for the same reason the generator may not emit
    // `fulfillment` at all (see `GENERATED_CONNECTION_TYPES`). `fulfillment`
    // is kept for the pairs below that really are prophecy and fulfilment.
    if (includes('psalm 23:1') || includes('psalm23:1')) {
      return [
        {
          reference: 'John 10:11',
          text: 'I am the good shepherd...',
          connectionType: 'thematic',
          strength: 'strong',
        },
        {
          reference: 'Ezekiel 34:11',
          text: 'I myself will search for my sheep...',
          connectionType: 'thematic',
          strength: 'strong',
        },
        {
          reference: 'Psalm 80:1',
          text: 'Hear us, Shepherd of Israel...',
          connectionType: 'thematic',
          strength: 'moderate',
        },
      ];
    }
    
    // Romans 3:23 - Sin
    if (includes('romans 3:23') || includes('romans3:23')) {
      return [
        {
          reference: 'Romans 6:23',
          text: 'For the wages of sin is death...',
          connectionType: 'thematic',
          strength: 'strong',
        },
        {
          reference: 'Ecclesiastes 7:20',
          text: 'Indeed, there is no one on earth who is righteous...',
          connectionType: 'thematic',
          strength: 'moderate',
        },
        {
          reference: '1 John 1:8',
          text: 'If we claim to be without sin...',
          connectionType: 'thematic',
          strength: 'moderate',
        },
      ];
    }
    
    // Hebrews 11:1 - Faith definition
    if (includes('hebrews 11:1') || includes('hebrews11:1')) {
      return [
        {
          reference: 'Hebrews 11:6',
          text: 'And without faith it is impossible to please God...',
          connectionType: 'thematic',
          strength: 'strong',
        },
        {
          reference: 'Romans 10:17',
          text: 'Consequently, faith comes from hearing the message...',
          connectionType: 'thematic',
          strength: 'strong',
        },
        {
          reference: 'James 2:17',
          text: 'In the same way, faith by itself...',
          connectionType: 'thematic',
          strength: 'moderate',
        },
      ];
    }
    
    // 2 Timothy 3:16 - Scripture
    if (includes('2 timothy 3:16') || includes('2timothy3:16') || includes('2 tim 3:16')) {
      return [
        {
          reference: '2 Peter 1:20-21',
          text: 'Above all, you must understand that no prophecy of Scripture...',
          connectionType: 'thematic',
          strength: 'strong',
        },
        {
          reference: 'Psalm 119:105',
          text: 'Your word is a lamp for my feet...',
          connectionType: 'thematic',
          strength: 'strong',
        },
        {
          reference: 'Hebrews 4:12',
          text: 'For the word of God is alive and active...',
          connectionType: 'thematic',
          strength: 'strong',
        },
      ];
    }
    
    // Revelation 21:4 - New heaven and earth
    if (includes('revelation 21:4') || includes('revelation21:4') || includes('rev 21:4')) {
      return [
        {
          reference: 'Isaiah 25:8',
          text: 'He will swallow up death forever...',
          connectionType: 'fulfillment',
          strength: 'strong',
        },
        {
          reference: '1 Corinthians 15:54',
          text: 'Death has been swallowed up in victory...',
          connectionType: 'thematic',
          strength: 'strong',
        },
        {
          reference: 'Revelation 7:17',
          text: 'And God will wipe away every tear from their eyes...',
          connectionType: 'thematic',
          strength: 'strong',
        },
      ];
    }
    
    // 1 John 1:9 - Confession and forgiveness
    if (includes('1 john 1:9') || includes('1john1:9')) {
      return [
        {
          reference: 'Psalm 32:5',
          text: 'Then I acknowledged my sin to you...',
          connectionType: 'thematic',
          strength: 'strong',
        },
        {
          reference: 'Proverbs 28:13',
          text: 'Whoever conceals their sins does not prosper...',
          connectionType: 'thematic',
          strength: 'moderate',
        },
        {
          reference: 'James 5:16',
          text: 'Therefore confess your sins to each other...',
          connectionType: 'thematic',
          strength: 'moderate',
        },
      ];
    }
    
    // Galatians 2:20 - Crucified with Christ
    if (includes('galatians 2:20') || includes('galatians2:20')) {
      return [
        {
          reference: 'Romans 6:6',
          text: 'For we know that our old self was crucified with him...',
          connectionType: 'thematic',
          strength: 'strong',
        },
        {
          reference: 'Colossians 3:3',
          text: 'For you died, and your life is now hidden with Christ...',
          connectionType: 'thematic',
          strength: 'strong',
        },
        {
          reference: '2 Corinthians 5:17',
          text: 'Therefore, if anyone is in Christ, the new creation has come...',
          connectionType: 'thematic',
          strength: 'moderate',
        },
      ];
    }
    
    // Add more popular verses with cross-references
    // 1 Peter 5:7 - Cast your cares
    if (includes('1 peter 5:7') || includes('1peter5:7') || includes('1 pet 5:7')) {
      return [
        {
          reference: 'Philippians 4:6-7',
          text: 'Do not be anxious about anything...',
          connectionType: 'parallel',
          strength: 'strong',
        },
        {
          reference: 'Psalm 55:22',
          text: 'Cast your cares on the LORD...',
          connectionType: 'direct-quote',
          strength: 'strong',
        },
      ];
    }

    // Philippians 4:13 - I can do all things
    if (includes('philippians 4:13') || includes('philippians4:13') || includes('phil 4:13')) {
      return [
        {
          reference: '2 Corinthians 12:9',
          text: 'My grace is sufficient for you...',
          connectionType: 'thematic',
          strength: 'strong',
        },
        {
          reference: 'Ephesians 3:16',
          text: 'I pray that out of his glorious riches...',
          connectionType: 'thematic',
          strength: 'moderate',
        },
      ];
    }

    // Isaiah 53:5 - By his wounds
    if (includes('isaiah 53:5') || includes('isaiah53:5') || includes('isa 53:5')) {
      return [
        {
          reference: '1 Peter 2:24',
          text: 'He himself bore our sins in his body...',
          connectionType: 'fulfillment',
          strength: 'strong',
        },
        {
          reference: 'Matthew 8:17',
          text: 'This was to fulfill what was spoken...',
          connectionType: 'fulfillment',
          strength: 'strong',
        },
      ];
    }

    // Joshua 1:9 - Be strong and courageous
    if (includes('joshua 1:9') || includes('joshua1:9') || includes('josh 1:9')) {
      return [
        {
          reference: 'Deuteronomy 31:6',
          text: 'Be strong and courageous...',
          connectionType: 'direct-quote',
          strength: 'strong',
        },
        {
          reference: 'Isaiah 41:10',
          text: 'So do not fear, for I am with you...',
          connectionType: 'thematic',
          strength: 'moderate',
        },
      ];
    }

    // No curated block for this verse. The Open Bible request already answered
    // (or returned nothing), so there is nothing left to fall back to.
    return [];
  }

  /**
   * Get cross-references from database
   */
  private async getCrossReferencesFromDatabase(reference: string): Promise<CrossReferenceEvidence[]> {
    try {
      const supabase = await getBibleDataSupabase();
      if (!supabase) {
        return [];
      }
      
      // `strength` is TEXT, so a database ORDER BY cannot express
      // strong > moderate > weak; ordering happens in `orderCrossReferences`.
      const { data, error } = await supabase
        .from('cross_references')
        .select('target_reference, target_text, connection_type, strength, source, verified')
        .eq('source_reference', reference);

      if (error) {
        logger.warn('Error fetching cross-references from database:', error);
        return [];
      }

      if (!data || data.length === 0) {
        return [];
      }

      return crossReferencesFromRows(data as unknown as CrossReferenceRowLike[]);
    } catch (error) {
      logger.warn('Failed to fetch cross-references from database:', error);
      return [];
    }
  }

  /**
   * Save cross-references to database.
   *
   * Returns the outcome rather than nothing so a caller (or a test) can tell
   * "all written", "some collapsed on the constrained key" and "a batch was
   * rejected" apart. Its only caller is `persistGeneratedCrossReferences`, an
   * explicit operator action: no read path reaches this method. The log line is
   * the operator-facing report.
   */
  private async saveCrossReferencesToDatabase(
    sourceReference: string,
    crossRefs: z.infer<typeof CrossReferenceSchema>[],
    aiLoss: CrossReferenceGenerationLoss | null = null,
  ): Promise<CrossReferenceSaveOutcome | null> {
    try {
      const supabase = await getBibleDataSupabase();

      if (!supabase) {
        logger.warn(
          `Cross-reference save skipped for ${sourceReference}: Supabase is not configured (NEXT_PUBLIC_SUPABASE_URL and a key are required).`,
        );
        return null;
      }

      // Get source verse text for context
      const sourceVerse = await this.getVerse(sourceReference).catch(() => null);
      const sourceText = sourceVerse?.text || '';

      // Never relabel a third-party imported row as model output. The bulk
      // dataset is stored with `source = 'openbible'` (see
      // scripts/import-openbible-crossrefs.ts); an AI or curated proposal for
      // the same constrained key must not overwrite that provenance. The
      // proposal is dropped from this save rather than merged, because the
      // dataset row already answers the same target and connection type.
      const { data: importedRows, error: importedError } = await supabase
        .from('cross_references')
        .select('target_reference, connection_type')
        .eq('source_reference', sourceReference)
        .eq('source', 'openbible');
      if (importedError) {
        logger.warn(
          `Could not read imported cross-references for ${sourceReference}; saving generated rows unchanged.`,
        );
      }
      const importedKeys = new Set(
        (importedRows ?? []).map(
          (row) => `${String(row.target_reference)}\u0000${String(row.connection_type)}`,
        ),
      );
      const writableRefs =
        importedKeys.size > 0
          ? crossRefs.filter(
              (ref) => !importedKeys.has(`${ref.reference}\u0000${ref.connectionType}`),
            )
          : crossRefs;
      if (writableRefs.length !== crossRefs.length) {
        logger.info(
          `Kept ${crossRefs.length - writableRefs.length} imported cross-reference(s) for ${sourceReference} instead of relabelling them as generated.`,
        );
      }

      // Only persist targets that name one real verse. This is an existence
      // check, not a check that the connection is true, so `verified` stays
      // false. Ranges and free text cannot be read back as a verse.
      // `saveCrossReferenceRows` filters, collapses the constrained-key
      // duplicates a single upsert cannot take, then batches.
      const outcome = await saveCrossReferenceRows(
        supabase as unknown as CrossReferenceSaveClient,
        sourceReference,
        writableRefs,
        {
          sourceText,
          lostToTruncation: aiLoss?.proposals ?? 0,
          truncationReason: aiLoss?.reason ?? null,
        },
      );

      for (const failure of outcome.failures) {
        logger.warn(
          `Error saving cross-reference batch ${failure.batch} of ${failure.batches}: ${failure.code ?? 'no code'} ${failure.message}`,
        );
      }

      const report = describeCrossReferenceSave(outcome);
      if (report.level === 'warn') {
        logger.warn(report.message);
      } else {
        logger.info(report.message);
      }

      return outcome;
    } catch (error) {
      logger.warn('Failed to save cross-references to database:', error);
      return null;
    }
  }

  private async fetchAivVerse(reference: string): Promise<{ reference: string; text: string; version: string } | null> {
    if (!/\d+:\d+/.test(reference)) {
      return null
    }

    const { BIBLE_BOOKS } = await import('@/lib/constants/books')
    const bookName = reference.replace(/\s+\d+:\d+.*$/, '').trim().toLowerCase()
    const book = BIBLE_BOOKS.find((item) => item.name.toLowerCase() === bookName)
    const sourceLanguage = book?.testament === 'old' ? 'hebrew' : 'greek'

    const { NextRequest } = await import('next/server')
    const { POST } = await import('@/app/api/translation/ai/route')
    const request = new NextRequest('http://internal/api/translation/ai', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        passage: reference,
        sourceLanguage,
        translationStyle: 'theological',
        mode: 'auto',
        context: { uiLanguage: 'en' },
      }),
    })

    const response = await POST(request)
    if (!response.ok) {
      return null
    }
    const payload = await response.json().catch(() => null)
    const text = typeof payload?.translation === 'string' ? payload.translation.trim() : ''
    if (!text) {
      return null
    }
    return { reference, text, version: 'AIV' }
  }

  private async fetchEsVerses(
    references: readonly string[],
  ): Promise<Array<VerseText | null>> {
    const ESV_API_KEY = process.env.ESV_API_KEY
    const missing = references.map(() => null)
    if (!ESV_API_KEY) {
      return missing
    }

    try {
      const query = references.map((reference) => encodeURIComponent(reference)).join(';')
      const url = `https://api.esv.org/v3/passage/text/?q=${query}&include-headings=false&include-footnotes=false&include-verse-numbers=true&include-short-copyright=false&include-passage-references=false`
      const response = await fetch(url, {
        headers: {
          'Authorization': `Token ${ESV_API_KEY}`,
        },
        signal: AbortSignal.timeout(15000),
      })

      if (!response.ok) {
        logger.warn(`ESV API returned ${response.status} for ${references.length} references; no text returned.`)
        return missing
      }

      const data = await response.json()
      const passages = Array.isArray(data.passages) ? data.passages : []
      // One passage per requested reference is the contract this method relies
      // on. A short or long answer would shift verse text onto the wrong
      // reference, so it is treated as a failed batch for every verse.
      if (passages.length !== references.length) {
        logger.warn(
          `ESV API returned ${passages.length} passages for ${references.length} references; refusing to pair them.`,
        )
        return missing
      }
      const canonical = typeof data.canonical === 'string'
        ? data.canonical.split(/;\s*/).map((value: string) => value.trim())
        : []

      return references.map((reference, index) => {
        const text = String(passages[index] ?? '').trim()
        if (!text) return null
        // The ESV API silently clamps out-of-range references per passage. A
        // canonical that names another verse means this slot's text is not the
        // verse the ranking chose.
        if (canonical[index] && !referenceMatchesCanonical(reference, canonical[index])) {
          logger.warn(`ESV API resolved ${reference} to ${canonical[index]}; refusing to return a different verse.`)
          return null
        }
        return { reference, text, version: 'ESV' }
      })
    } catch (error) {
      logger.warn('ESV API batch error:', error)
      return missing
    }
  }

  private async fetchEsVerseResult(
    reference: string,
  ): Promise<{ ok: true; text: string } | { ok: false; reason: VerseFetchFailureReason }> {
    if (!process.env.ESV_API_KEY) {
      return { ok: false, reason: 'absent' };
    }

    try {
      const url = `https://api.esv.org/v3/passage/text/?q=${encodeURIComponent(reference)}&include-headings=false&include-footnotes=false&include-verse-numbers=true&include-short-copyright=false&include-passage-references=false`;
      const response = await fetch(url, {
        headers: {
          'Authorization': `Token ${process.env.ESV_API_KEY}`,
        },
        signal: AbortSignal.timeout(15000),
      });

      if (!response.ok) {
        logger.warn(`ESV API returned ${response.status} for ${reference}; no text returned.`);
        return { ok: false, reason: isTransientStatus(response.status) ? 'transient' : 'absent' };
      }

      const data = await response.json();
      const text = data.passages?.[0]?.trim() || '';
      if (!text) {
        return { ok: false, reason: 'absent' };
      }

      // The ESV API silently clamps out-of-range references (John 19:999
      // becomes John 19:42). Never serve that as if it were the requested verse.
      const canonical = typeof data.canonical === 'string' ? data.canonical.trim() : '';
      if (canonical && !referenceMatchesCanonical(reference, canonical)) {
        logger.warn(`ESV API resolved ${reference} to ${canonical}; refusing to return a different verse.`);
        return { ok: false, reason: 'absent' };
      }

      return { ok: true, text };
    } catch (error) {
      logger.warn('ESV API error:', error);
      return { ok: false, reason: 'transient' };
    }
  }

  /**
   * A WEB verse, preferring the one-document helloao read.
   *
   * bible-api.com is kept as the fallback, but it rate-limits by IP (all
   * requests from this deployment received 429 on 2026-11-14), so it cannot be
   * the primary path. Both sources are the same public-domain edition.
   */
  private async fetchWebVerse(reference: string): Promise<VerseFetchOutcome> {
    try {
      const { fetchPublicDomainVerse } = await import('@/lib/services/public-domain-english')
      const verse = await fetchPublicDomainVerse(reference, 'WEB')
      if (verse) return { ok: true, verse }
    } catch (error) {
      logger.warn('helloao WEB read failed; trying bible-api:', error)
    }
    return this.fetchFromBibleApiResult(reference, 'WEB')
  }

  private async fetchFromBibleApiResult(
    reference: string,
    translation: string = 'KJV',
  ): Promise<VerseFetchOutcome> {
    try {
      const url = `https://bible-api.com/${encodeURIComponent(reference)}?translation=${translation.toLowerCase()}`
      const response = await fetch(url, { signal: AbortSignal.timeout(10_000) })
      if (!response.ok) {
        const reason: VerseFetchFailureReason = isTransientStatus(response.status)
          ? 'transient'
          : 'absent'
        if (reason === 'transient') {
          logger.warn(`Bible API (${translation}) returned ${response.status} for ${reference}; will retry.`)
        }
        return { ok: false, reason }
      }

      const data = await response.json()
      if (!data?.text) {
        return { ok: false, reason: 'absent' }
      }

      return {
        ok: true,
        verse: {
          reference: data.reference || reference,
          text: data.text.trim(),
          version: translation.toUpperCase(),
        },
      }
    } catch (error) {
      logger.warn(`Bible API (${translation}) failed for ${reference}:`, error)
      return { ok: false, reason: 'transient' }
    }
  }

  private async fetchFromOpenLbResult(
    reference: string,
    translation: string,
  ): Promise<VerseFetchOutcome> {
    if (!process.env.BIBLIA_API_KEY) {
      return { ok: false, reason: 'absent' }
    }

    try {
      const url = `https://api.biblia.com/v1/bible/content/${translation}.txt?passage=${encodeURIComponent(reference)}&style=oneVersePerLine&key=${process.env.BIBLIA_API_KEY}`
      const response = await fetch(url, { signal: AbortSignal.timeout(10_000) })
      if (!response.ok) {
        return {
          ok: false,
          reason: isTransientStatus(response.status) ? 'transient' : 'absent',
        }
      }
      const text = await response.text()
      if (!text.trim()) {
        return { ok: false, reason: 'absent' }
      }
      return {
        ok: true,
        verse: {
          reference,
          text: text.trim(),
          version: translation.toUpperCase(),
        },
      }
    } catch (error) {
      logger.warn(`Biblia API (${translation}) failed for ${reference}:`, error)
      return { ok: false, reason: 'transient' }
    }
  }

  /**
   * No provider could supply real verse text. Return null (never a status
   * string) so callers are forced to handle the miss honestly.
   */
  private async noVerseAvailable(reference: string): Promise<null> {
    logger.warn(`All translation providers failed for ${reference}; no verse text available.`)
    return null
  }
}

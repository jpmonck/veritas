# Placeholder Features Audit

> **Status (2026-12-07):** written on 2025-01-07 and re-measured on 2026-12-07.
> Four of its seven findings have been built since (embeddings, transliteration,
> and both research agents). Three remain: Bible SuperSearch, word-based
> cross-references, and the curated cross-reference fallback. Evidence:
> [`docs/audits/2026-12-07-status-document-audit.md`](audits/2026-12-07-status-document-audit.md).

This document lists the features in the project that are still placeholder-only
implementations, and records the findings that are no longer true.

## 🔴 Still placeholders (confirmed 2026-12-07)

### 1. **Bible SuperSearch Integration**
- **Location**: `lib/services/bible-data-service.ts` (`fetchFromBibleSuperSearch`)
- **Status**: Fetches from `api.biblesupersearch.com`, then returns `null` at the
  "implement based on actual API response" comment
- **Impact**: Missing fallback source for original language data
- **Note**: API format parsing not implemented

### 2. **Word-Based Cross-References**
- **Location**: `lib/services/bible-data-service.ts` (`findWordBasedCrossReferences`)
- **Status**: Returns empty array — placeholder comment
- **Impact**: Can't find cross-references based on shared words
- **Note**: The occurrence tables that would answer this exist (142,096 Greek,
  305,507 Hebrew rows on 2026-12-07); the query does not.

### 3. **Cross-Reference Curated Fallback**
- **Location**: `lib/services/bible-data-service.ts` (`curatedReferenceRows`)
- **Status**: 23 hardcoded verse blocks covering **21 distinct verses**
  (measured 2026-12-07; two blocks — Philippians 4:13 and Isaiah 53:5 — are
  duplicated and the second copy is unreachable)
- **Impact**: Works only for pre-programmed verses when the other sources miss
- **Note**: This is a deliberate last resort, not a data source; it is described
  as such in the code.

## 🟡 Built since this document was written

### 4. **Semantic Search / Embeddings** — no longer a placeholder
- **Location**: `app/api/generate-embedding/route.ts`
- **Status**: Calls `api.mistral.ai/v1/embeddings` with `mistral-embed`
  (1024 dimensions) when `MISTRAL_API_KEY` is set. Without a key, or if Mistral
  fails, it returns a zero vector labelled `provider: 'mock'` with a warning.
  The mock path is a disclosed fallback, not the feature's state.
- **Corrected 2026-12-07**: the original "returns mock embeddings (all zeros)"
  line described the pre-Mistral implementation.

### 5. **Transliteration Logic** — no longer a placeholder
- **Location**: `app/api/translation/ai/route.ts`
- **Status**: Uses `greek-transliteration`, `hebrew-transliteration` and the
  `transliteration` fallback, and stores the result on the translated row.

### 6. **Historical Agent Tools** — no longer mock
- **Location**: `lib/agents/historical-agent.ts`
- **Status**: `get_church_father_commentary` queries `historical_texts`
  (10,440 rows on 2026-12-07) and filters by topic, work title and author. No
  hardcoded Augustine quote remains in the path.
- **Corrected 2026-12-07**.

### 7. **Systematic Agent Tools** — no longer mock
- **Location**: `lib/agents/systematic-agent.ts`
- **Status**: `find_thematic_connections` queries `thematic_connections` and
  upserts generated connections. The table held 0 rows on 2026-12-07 because no
  run has stored one, not because the query is absent.
- **Corrected 2026-12-07**.

## 🟢 Working Features (checked 2026-12-07)

✅ **Bible Verse Fetching** — provider fetches plus the 31,290-row
`cached_translations` corpus
✅ **Original Language Data** — the Greek (142,096) and Hebrew (305,507)
occurrence tables are the primary source
✅ **AI Translation (AIV)** — implemented
✅ **Devotional System**
✅ **Content Generation**
✅ **User Authentication**
✅ **Internationalization**
✅ **Theologian Chat** — six theologians (Augustine, Calvin, Luther, Aquinas,
Athanasius, Origen)
✅ **Research Features**
✅ **UI Components**

## 📋 Summary

**Still placeholder**: 3 (Bible SuperSearch, word-based cross-references, curated
cross-reference fallback)
**Built since the original audit**: 4 (embeddings, transliteration, historical
agent, systematic agent)

The earlier line "Fully Functional Features: ~50+" was not a measurement and is
not repeated.

## 🔧 Implementation Priority

### High Priority
1. **Word-Based Cross-References** — the data exists; only the query is missing.
2. **Bible SuperSearch** — parse the response or delete the branch.

### Low Priority
3. **Curated cross-reference list** — keep as the documented last resort.

## 💡 Recommendations

1. **Word-Based Cross-Refs**: query the occurrence tables by Strong's number and
   rank by shared lemmas; the corpus already supports it.
2. **Bible SuperSearch**: either finish the parser or remove the call so the
   fallback chain does not advertise a source that cannot answer.

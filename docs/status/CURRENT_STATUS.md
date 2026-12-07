# Current Status - Veritas Ex Omnia

> **Status (2026-12-07):** a heartbeat written on 2025-11-07. It is not the
> current status. Re-measured on 2026-12-07, the "Limited (Mock Data)" section is
> false: original-language lookup reads a 142,096-row Greek and 305,507-row
> Hebrew corpus, cross-references read 341,057 stored rows plus live generation,
> and the fallback lexicon holds 74 entries rather than 5. The study surface now
> has eight tabs, not six. Evidence:
> [`docs/audits/2026-12-07-status-document-audit.md`](../audits/2026-12-07-status-document-audit.md).

## ✅ Changes recorded at the time

### Fixed Hardcoded Verse References
1. **Fixed lexical data fetch** - Uses `verseReference || initialQuery` instead of a hardcoded reference
2. **Removed hardcoded fallbacks** - Replaced `'John 1:14'` fallbacks with dynamic logic
3. **Enhanced dynamic word highlighting** - Auto-highlights meaningful words in any verse
4. **Improved bible-data-service** - Better comments and structure

### Files Modified
- `components/interactive-results-panel.tsx`
- `components/dynamic-verse-viewer.tsx`
- `lib/services/bible-data-service.ts`

## 🎯 Feature Status (measured 2026-12-07)

### Working
1. **Hero Search** - routes to the search page
2. **Verse Detection** - parses references from queries
3. **Dynamic Verse Display**
4. **Word Click Interaction**
5. **Lexical Analysis** - reads the stored Greek/Hebrew occurrence corpus; the
   74-entry map is only a fallback
6. **Tabbed Interface** - the study surface renders up to eight tabs:
   Results, Exegesis, Historical, Systematic, Cross-Refs, Concept, Semantic Map,
   Geography; the Explore surface adds Theologians

### Needs configuration, not code
1. **DeepSeek** - needs `DEEPSEEK_API_KEY`
2. **Exegesis panel**, **Historical timeline**, **Systematic analysis** - the
   routes exist; they need a provider key
3. **Theologian chat** - six theologians are mounted (Augustine, Calvin, Luther,
   Aquinas, Athanasius, Origen)

### No longer limited to mock data
1. **Original Language Data** - the earlier "only John 1:14" limit is false.
   `greek_occurrences` holds 142,096 rows and `hebrew_occurrences` 305,507.
2. **Cross-References** - the earlier "only John 1:1 and 1:14" limit is false.
   `cross_references` holds 341,057 rows (mostly the imported OpenBible
   compilation) and the code generates the remainder per request.
3. **Lexical Data** - the earlier "5 words with full data" is false. The fallback
   map has 74 entries (59 Greek, 15 Hebrew), and the corpus is primary.

## 🔧 Ready to Test

### What Works
1. **Search any verse** - e.g., "Romans 8:28", "John 3:16", "Ephesians 2:8"
2. **Verse automatically detected and displayed**
3. **All meaningful words clickable**
4. **Lexical analysis for a clicked word** - from the stored occurrence rows,
   with the fallback map behind it
5. **All tabs navigate**
6. **API calls use dynamic verse references**

### What Needs a Provider Key
- The AI answer surfaces return an error or a disclosed degraded result until a
  key is configured; they do not fabricate an answer.

## 📋 Next Steps

### Immediate
1. ✅ Test with various verses
2. ✅ Verify tabs work with different verses
3. ✅ Test word clicking with different verses
4. ⚠️ Configure a provider key if not done yet

### Short-term
1. Expand word-based cross-references (the corpus can now answer it)
2. Improve error messages for a missing key

### Long-term
1. Semantic Bible Map (now built and mounted)
2. Real-time collaboration
3. Enhanced manuscript analysis
4. More AI theologians

## 🐛 Known Limitations (measured 2026-12-07)

1. **Word-based cross-references** - `findWordBasedCrossReferences` returns `[]`
2. **Bible SuperSearch** - fetches, then returns `null`
3. **Provider key** - AI features need one configured

The three "mock data" limitations from the original note are closed.

## ✅ Testing Checklist (historical)

The original list is kept as the record of that build. Its unchecked boxes were
never updated, so they are not a statement about the current test suite:

- [x] Hardcoded references removed
- [x] Dynamic verse detection working
- [x] Word highlighting works for any verse
- [ ] Test with Romans 8:28
- [ ] Test with John 3:16
- [ ] Test with Ephesians 2:8
- [ ] Test word clicking with various verses
- [ ] Verify all tabs work with different verses
- [ ] Verify a provider key is configured

The repository's current suite is the authority: 4,863 tests in 327 files
(baseline at 2026-12-07).

## 📊 Summary

**Status**: the dynamic-verse work described here is in place. The mock-data
limits it recorded have been replaced by the corpus counts above; the two real
placeholders left are word-based cross-references and Bible SuperSearch.

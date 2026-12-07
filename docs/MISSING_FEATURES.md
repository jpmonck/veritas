# Missing/Incomplete Features Audit

> **Status (2026-12-07):** written on 2025-01-07, re-measured on 2026-12-07. Two
> of its three findings still hold (Bible SuperSearch and word-based
> cross-references are placeholders). The third — "Semantic Bible Map 3D is not
> imported/used anywhere" — is false: the component is rendered on the search
> page's Semantic Map tab through `components/semantic-bible-map-integrated.tsx`.
> Evidence:
> [`docs/audits/2026-12-07-status-document-audit.md`](audits/2026-12-07-status-document-audit.md).

Based on codebase analysis, here are the features that are **missing**,
**incomplete**, or **unused**:

---

## 🟡 **Low Priority - Working Fallbacks Exist**

### 1. **Bible SuperSearch Integration**
- **Location**: `lib/services/bible-data-service.ts` (`fetchFromBibleSuperSearch`)
- **Status**: Fetches, then returns `null` — the response is never parsed
- **Impact**: Low - Has multiple other fallbacks (Unfolding Word, STEP Bible, database)
- **Why Missing**: API format parsing not implemented
- **Priority**: Low - Current fallbacks work well

---

### 2. **Word-Based Cross-References**
- **Location**: `lib/services/bible-data-service.ts` (`findWordBasedCrossReferences`)
- **Status**: Returns empty array `[]` — placeholder
- **Impact**: Medium - Would significantly increase cross-reference quality by finding verses with same Greek/Hebrew words
- **Note**: Comment says "For now, return a subset - in production, you'd search a database of all verses with these words"
- **Why Missing**: The query is not written. The corpus it needs now exists:
  142,096 Greek and 305,507 Hebrew occurrence rows (measured 2026-12-07), so the
  remaining work is code.
- **Priority**: Medium
- **Current Workaround**: Uses AI-powered and API-based cross-references (working well)

---

## ✅ **Used, contra the original finding**

### 3. **Semantic Bible Map 3D**
- **Location**: `components/semantic-bible-map-3d.tsx`
- **Status**: Implemented with Three.js, and **used**. The search page renders
  `components/semantic-bible-map-integrated.tsx` (which imports the 3D map) on
  the "Semantic Map" tab, and `semantic-map` is in the study tab set.
- **Measured 2026-12-07**: `app/search/page.tsx` imports `SemanticMapIntegrated`;
  `components/semantic-bible-map-integrated.tsx` imports
  `semantic-bible-map-3d`.

---

### 4. **Export Research Component**
- **Location**: `components/export-research.tsx`
- **Status**: ✅ **USED** in `components/exegetical-analysis-panel.tsx`,
  `components/interactive-results-panel.tsx` and
  `components/theologian-chat-generic.tsx` (measured 2026-12-07)
- **Note**: An earlier audit said it was unused; that is incorrect.

---

## 📊 **Summary (re-measured 2026-12-07)**

**Total missing/incomplete**: 2 features
- **Low Priority**: 1 (Bible SuperSearch)
- **Medium Priority**: 1 (Word-Based Cross-References)

**No unused component remains from this list.** The Semantic Map is mounted, and
Export Research is mounted in three panels.

---

## 🎯 **Recommendations**

### High Priority: None
The placeholder features have working fallbacks.

### Medium Priority:
1. **Word-Based Cross-Refs** - The occurrence tables can answer this now; the
   function still returns `[]`.

### Low Priority:
2. **Bible SuperSearch Integration** - Only needed if other fallbacks fail.

---

## ✨ **What's Working**

✅ **Core research surfaces** — the counts in the original "50+ features" line
were never measured and are not repeated here
✅ **Historical texts integration** — 10,440 rows in `historical_texts`
✅ **Academic/exegesis features** — query the database first
✅ **Content generation suite**
✅ **AI agents** (Historical, Systematic, Orchestrator)
✅ **Cross-references** — 341,057 stored rows plus live generation
✅ **Devotional system**
✅ **Voice generation** (ElevenLabs integration, with audio cache)
✅ **Export functionality**

---

**Original date**: 2025-01-07. **Re-measured**: 2026-12-07.

# 🔍 Project Audit Report - Veritas Ex Omnia

> **Status (2026-12-07):** an audit written on 2025-11-07, when the app had 41
> pages and 27 API routes. Its structural findings are re-measured below: the
> Export Research component **is** used, the Semantic Map **is** mounted, a custom
> 404 exists, and the counts have roughly doubled. The two genuine placeholders
> it names (word-based cross-references and Bible SuperSearch) are still
> placeholders. Evidence:
> [`docs/audits/2026-12-07-status-document-audit.md`](audits/2026-12-07-status-document-audit.md).

## Overview
Audit of gaps, unfinished features, and non-functional components.

---

## ✅ **WORKING FEATURES**

### Core Functionality
- ✅ Hero search bar with verse detection
- ✅ Research API routes (80 route handlers exist under `app/api`; this audit
  does not claim all 80 were exercised end to end)
- ✅ Content generation suite
- ✅ AI Theologians (Augustine, Calvin, Luther, Aquinas, Athanasius, Origen)
- ✅ Cross-reference system (341,057 stored rows plus live generation)
- ✅ Exegesis Lab with original language analysis
- ✅ Historical Timeline component
- ✅ Systematic Theology connections
- ✅ Concept Tracer
- ✅ Navigation system with categories
- ✅ Markdown rendering

---

## ⚠️ **INCOMPLETE / PLACEHOLDER FEATURES**

### 1. **Word-Based Cross-References** 🔴
**Location**: `lib/services/bible-data-service.ts` (`findWordBasedCrossReferences`)

**Issue**: Returns an empty array; the comment calls it a placeholder that needs a
word-indexed Bible database.

**Corrected 2026-12-07**: that database now exists in the corpus — 142,096 Greek
and 305,507 Hebrew occurrence rows — but the query is still unwritten.

**Impact**: Medium — would increase cross-reference quality.

**Fix Required**: Query the occurrence tables by Strong's number and rank by
shared lemma.

---

### 2. **Export Research Component** ✅ — used
**Location**: `components/export-research.tsx`

**Measured 2026-12-07**: imported and rendered by
`components/exegetical-analysis-panel.tsx`,
`components/interactive-results-panel.tsx` and
`components/theologian-chat-generic.tsx`. The original "NOT USED anywhere"
finding is false.

---

### 3. **Semantic Bible Map 3D** ✅ — used
**Location**: `components/semantic-bible-map-3d.tsx`

**Measured 2026-12-07**: reached through
`components/semantic-bible-map-integrated.tsx`, which
`app/search/page.tsx` renders on the `semantic-map` tab. The original "NOT
IMPORTED/USED anywhere" finding is false.

---

## ✅ **VERIFIED WORKING**

### Components Used:
- ✅ `ResearchJourneySection` - used on the homepage
- ✅ Content generators - mounted
- ✅ Theologian chat components - mounted (six theologians)
- ✅ Analysis panels - mounted

### API Routes (measured 2026-12-07):
- ✅ 80 `route.ts` handlers exist under `app/api`
- ✅ `/api/research/*` - 11 handlers plus the root route
- ✅ `/api/content/*`
- ✅ `/api/theologian/*`
- ✅ `/api/sermon/*`
- ✅ `/api/devotional/*`
- ✅ `/api/research/crossrefs`

"Exist" is a filesystem measurement. It does not assert that every handler was
called.

---

## 🔍 **POTENTIAL ISSUES TO CHECK**

### 1. **Error Handling**
- ✅ Most API routes have try/catch
- ⚠️ Some components may need better error boundaries

### 2. **Navigation Links**
- ✅ Navigation structure is complete

### 3. **Missing Pages** — corrected
- ✅ A custom 404 exists at `app/not-found.tsx` (the original audit's "no custom
  404 page found" was wrong when written, or was fixed immediately after)

### 4. **Console Statements**
- Review for production readiness

---

## 📊 **STATISTICS (measured 2026-12-07)**

- **Total Pages**: 82 `page.tsx` files under `app/`
- **Total Components**: 92 top-level `components/*.tsx`, 144 TSX files under
  `components/`
- **Total API Routes**: 80 `route.ts` files under `app/api/`
- **Documentation Pages**: 18 under `app/docs/`
- **Research Guides**: 5
- **Educational Page roots**: 6
- **Migrations**: 116 SQL files in `supabase/migrations/`

The original figures (41 / 48 / 27 / 17 / 4 / 3) are retained here as its
measurement date's state, not as a description of the current tree.

---

## 🎯 **RECOMMENDED FIXES (Priority Order)**

### High Priority
1. **Word-based cross-refs** - the corpus can answer it now

### Medium Priority
2. **Bible SuperSearch** - parse the response or remove the dead branch
3. **Error boundary components**

### Low Priority
4. **Remove console statements** - clean up for production

---

## ✨ **WHAT'S EXCELLENT**

1. **Comprehensive feature set**
2. **Type Safety** - Zod validation across the research schemas
3. **Modern Architecture** - Next.js App Router, TypeScript
4. **Documentation** - 18 in-app guide pages plus `docs/`
5. **Markdown Rendering**
6. **Cross-Reference System** - a stored compilation plus live generation
7. **Content Generation**
8. **API Design** - structured, type-safe route handlers

---

## 🚀 **OVERALL ASSESSMENT**

**Status**: production surfaces exist and are exercised by the test suite; the
remaining gaps are the two placeholders above. The blanket
"PRODUCTION-READY" stamp in the original audit is not repeated as a measured
fact.

---

## 📝 **NEXT STEPS**

1. ✅ Markdown rendering - fixed
2. ✅ Integrate ExportResearch - done
3. ✅ Add 404 page - done
4. ✅ Review unused components - the Semantic Map is used
5. ⏳ Test navigation end-to-end
6. ⏳ Add error boundaries
7. ⏳ Word-based cross-references
8. ⏳ Bible SuperSearch parser or removal

---

**Original date**: 2025-11-07. **Re-measured**: 2026-12-07.

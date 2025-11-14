# Automated Commentary Pipeline Plan

## 1. Objective & Scope
- Deliver layered commentary for any verse or pericope that synthesizes:
  - Original-language lexical insights (BHSA, LXX/Lexicon, Aramaic enrichments)
  - Discourse signals (clause relations, phrase functions, semantic domains)
  - Historical-theological context (authorial fingerprints, cultural concept mappings, predictive exegesis focus areas)
- Output consumable artifacts:
  1. **Pastoral Commentary** – readable narrative (≈450-600 words) aimed at ministry use.
  2. **Scholarly Notes** – structured bullet sections for academics (lexical, discourse, theology, historical).
  3. **Application Capsules** – 2-3 succinct pastoral applications with suggested audiences.
  4. **Citation Map** – list of supporting cross-references and secondary sources (if available).
- Provide idempotent runs for caching, with the ability to rehydrate commentary when inputs evolve.

## 2. Input Surfaces
| Source | API / Service | Purpose |
|--------|---------------|---------|
| Original language data | `BibleDataService.getOriginalLanguageData` | Lexical features, morphology, BHSA enrichments |
| Predictive exegesis | `PredictiveExegesisService.analyze` | Focus areas, key lexemes, recommended moves |
| Authorial fingerprinting | `get_authorial_fingerprints` RPC | Style/lexical tendencies of author/book |
| Concept mapper | `buildConceptMap` | Cross-testament semantic domain mapping |
| Cultural context | `EnhancedAIVService.detectCulturalConcepts` + political/intel RPCs | Historical/political framing |
| Cross references | `BibleDataService.getCrossReferences` | Scripture ties for commentary support |
| Translation QA (optional) | `TranslationQualityService` | When commentary references AI renderings |

## 3. Processing Pipeline
1. **Reference Normalization**
   - Break reference into canonical form, book metadata, pericope detection (single verse vs multi-verse).
   - Decide language focus (Greek/Hebrew/Aramaic) and gather adjacent verses for context.

2. **Context Assembly Layer**
   - Compose `CommentaryContext` DTO:
     ```ts
     interface CommentaryContext {
       reference: string
       passageText: string
       originalWords: OriginalLanguageWord[]
       predictiveInsights: PredictiveExegesisResult | null
       authorProfile: AuthorialProfile | null
       conceptMap: ConceptMap | null
       culturalIntel: CulturalConceptHit[]
       crossReferences: CrossReference[]
       lexicalHighlights: LexicalHighlight[]
     }
     ```
   - Each sub-fetch resilient with fallbacks (e.g., static Greek samples). Cache high-cost calls.

3. **Insight Fusion Layer**
   - Derive human-readable summaries:
     - `lexicalSynopsis`: top lexemes with semantics + frequencies.
     - `discourseSynopsis`: clause flow, notable discourse markers, BHSA clause relations.
     - `predictiveTakeaways`: prioritized focus areas + application hints.
     - `authorialAngles`: how passage aligns or diverges from author fingerprint.
     - `conceptSynthesis`: cross-testament trends + canonical trajectory map.
   - Compose bullet arrays and paragraph seeds used both for direct output and AI prompts.

4. **Narrative Generation**
   - Two-step AI orchestration (DeepSeek Reasoner):
     1. **Draft**: Provide structured prompt with context, require JSON containing sections (`pastoral`, `scholarly`, `applications`, `citations`, `risks`). Enforce tokens/timeouts.
     2. **Polish** (optional): Feed draft through smaller model to clean prose, ensure citations valid.
   - Include guardrails: demand explicit lexical/discourse integration, highlight predictive moves, cite cross references explicitly.
   - Capture raw model output + parsed structure.

5. **Validation & Post-Processing**
   - Schema validation via Zod (`CommentaryOutputSchema`).
   - Run heuristics:
     - Lexical coverage check: ensure each high-signal lexeme appears in commentary.
     - Cross reference presence: match expected cross refs; annotate missing ones.
     - Length & readability metrics.
   - Attach QA report similar to translation workflow.

6. **Persistence & Caching**
   - Supabase table `commentary_runs` (new migration):
     - `id`, `reference`, `scope` (verse/pericope), `context_hash`, `output`, `qa_report`, `model_metadata`, `created_at`, `updated_at`.
     - Unique constraint on `(reference, scope, context_hash)`.
   - Store streaming logs / intermediate context for debugging (JSONB columns).
   - Link to existing `cached_translations` when commentary references AI translation variant.

## 4. API Surface
1. **POST `/api/commentary/generate`**
   - Request: `{ reference: string, scope?: 'verse'|'pericope', force?: boolean }`
   - Response: `{ success, commentary, qaReport, cached }`
   - Auth: requires signed-in user (reuse sermon API pattern); optionally allow background job token.
2. **GET `/api/commentary/recent`**
   - Returns last N commentary runs for a user.
3. **Background Trigger**
   - Edge function / cron to refresh commentary for “hot passages” nightly or after significant data updates.

## 5. UI Integration
### Reader Integration
- New “Commentary” tab in `BibleReader` sidebar:
  - Display pastoral narrative first, collapse scholarly/applications sections.
  - Highlight lexical anchors (hover linking to word studies).
  - Show QA badge (scores similar to translation quality).
  - Provide “Regenerate with fresh context” button (force flag).

### Research Guides
- Add “Commentary Dossier” card combining commentary output with concept map and authorial fingerprint metrics.
- Support export (Markdown/PDF) for sermon prep.

## 6. Implementation Phases
1. **Phase 1 – Foundations (1-2 days)**
   - Create DTOs, heuristics, Supabase migration for `commentary_runs`.
   - Build context assembly layer + caching utilities.
   - Draft AI prompt templates + schema.
2. **Phase 2 – Orchestration (2-3 days)**
   - Implement service class `CommentaryPipelineService`.
   - Integrate DeepSeek flows, parsing, validation, QA heuristics.
   - Expose Next.js API route, unit tests for context assembly/transforms.
3. **Phase 3 – UI/UX (1-2 days)**
   - Reader tab, Research Guide integration, QA badges.
   - Add settings toggle (auto-run vs on-demand).
4. **Phase 4 – Optimizations & Background Jobs**
   - Cache/invalidate pipeline runs, schedule refresh for high-traffic passages.
   - Observability: logging dashboard, error alerts, latency metrics.

## 7. Dependencies & Risks
- **DeepSeek Latency/Quota** – consider streaming or fallback model if unavailable.
- **Data freshness** – commentary should rehydrate when lexical/enrichment data changes; use hash of input context to detect staleness.
- **Cost controls** – limit automatic runs; require explicit trigger unless passage is marked “hot”.
- **Validation complexity** – ensure AI output references actual lexical data; may need post-AI regex validation.

## 8. Next Steps
1. Draft Supabase migration for `commentary_runs`.
2. Implement `CommentaryContextBuilder` service (pure data gathering).
3. Prototype `CommentaryPipelineService.generate()` with mocked AI output to validate workflow.
4. Hook into UI once service stabilizes.


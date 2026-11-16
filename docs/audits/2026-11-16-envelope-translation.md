# Envelope-in-`translation` repair (2026-11-16)

51 rows in `public.cached_translations` stored the model's **raw JSON envelope** in
`translation`. A reader saw
`{ "translation": "Go now and enter…", "insights": [...], "wordStudies": [...], "confidence": 0.96 }`
where the verse should be.

## Measurement (before any write)

| property | value |
| --- | --- |
| rows matching `translation like '{%'` | **51** |
| rows matching `translation ~ '^\{\s*"translation"\s*:'` | **51** (identical set) |
| language / style / mode | **51 × hebrew / en / theological / auto** — no Aramaic, no Greek, no other locale |
| `metadata` | `{"model":"deepseek-chat","fallback":true}` on all 51 — **no `verification` report** |
| `insights` / `word_studies` | `[]` / `[]` on all 51 (so the envelope was the only copy) |
| `confidence` | calibrated value **0.55–0.61** (7 distinct), not the model's 0.92–0.98 |
| created | 2025-11-08 → 2025-11-15 (single-verse OT rows, Genesis → Ezekiel) |
| structurally truncated | 1 row: **2 Chronicles 35:3** (reply cut at `max_tokens`, no `confidence` member) |
| unescaped `"` inside a string | **51 rows** — no row is valid JSON |
| trailing comma before `]` | 4 rows (Job 30:21, Psalms 19:14, Psalms 127:2, 2 Chronicles 35:3) |

No other column held an envelope: `original_text` and `transliteration` have zero
`{%` values, and no `insights` / `word_studies` jsonb holds a nested envelope.

## Cause

Pre-`8b98fb5` (2026-10-24) `interpretAiResponse` lived inside
`app/api/translation/ai/route.ts` and, when every candidate shape failed
`JSON.parse`, substituted the whitespace-collapsed whole reply as the verse:

```ts
const cleaned = fenceStripped
  .replace(/\r\n/g, '\n')
  .replace(/\n+/g, ' ')
  .replace(/\s+/g, ' ')
  .trim()
return { parsed: { translation: cleaned || content.trim(), insights: [],
                   wordStudies: [], confidence: undefined }, usedFallback: true }
```

That is exactly the observed shape: pretty-printed JSON with the newlines turned
into single spaces, `insights`/`word_studies` empty, model confidence dropped,
and `metadata.fallback: true`. `confidence` kept its calibrated value because the
quality service scored the row afterwards.

The reply failed `JSON.parse` for three reasons, all preserved in the stored
text: an unescaped `"` inside a string (every row), a trailing comma before `]`
(four rows), and a reply cut off at `max_tokens` (one row). Collapsing whitespace
is not a JSON repair, so the "cleaned" blob is still unparseable — which is why
`saveCachedTranslation` received it as literal text.

## Is the cause still live? No.

`8b98fb5` replaced the fallback with `lib/services/ai-response-interpretation.ts`,
which fails closed: `interpretAiResponse` returns `translation: null` when no
candidate carries a non-empty `translation`, the route raises
`AiResponseFormatError` and returns 502 **before any cache write**
(`app/api/translation/ai/route.ts`, `if (!interpretation.translation …) throw`).
No path in the current tree writes the raw reply to `translation`:

- `saveCachedTranslation` writes `verified.payload.translation` (post-verification).
- `translate-box.ts` and `machine-translation.ts` write their own provider text
  under their own `translation_style` keys.
- `lib/services/ai-response-interpretation.ts` is the only interpreter, and it
  never returns raw content.

The 51 rows are the historical residue, not a live defect. No code change was
made to the write path.

## Repair

Script: `scripts/repair-envelope-translations.ts` (report / snapshot / stage /
verify / checksum). Reversible backup:
`docs/audits/2026-11-16-envelope-translation-backup.json`. Inventory:
`docs/audits/2026-11-16-envelope-translation-inventory.json`.

Text recovery is marker-anchored: the four top-level members are located by
`"translation"`, `"insights"`, `"wordStudies"` and `"confidence"`, so the verse is
bounded by known keys and never depends on guessing which quote is real. The
arrays are parsed by a backtracking descent that prefers the shortest string,
tolerates a trailing comma, and drops only the half-written element of a
truncated reply. `proveFaithful` refuses any row whose split does not round-trip
back to the source text once structural quotes, backslashes and whitespace are
removed, and cross-checks the word-study count against the `"word":` members the
envelope declares. All 51 rows passed.

Written columns: `translation`, `insights`, `word_studies`, `metadata`.

- `translation` → the verse text.
- `insights` → the envelope's array (153 insights, 3 per row).
- `word_studies` → the envelope's array (201 objects; 2 Chronicles 35:3 keeps the
  4 complete studies and drops the one the truncation cut in half).
- `metadata.envelope_salvage` → `model`, `model_confidence`, `salvaged_from`,
  `truncated_envelope`. The model's self-reported confidence is **not** written to
  `confidence`: that column holds the calibrated `confidence_breakdown` weighted
  sum, a different quantity the route deliberately keeps separate.
- `metadata.fallback: true` is **preserved**, so
  `app/api/translation/ai/route.ts:isStoredFallbackRow` still treats these rows as
  cache misses. Repairing the stored text does not make the row verified, and
  serving policy is out of scope for this repair.

The write was staged into `_envelope_translation_plan` and applied with one
`update … from` guarded by `is distinct from`; a second run updated 0 rows. The
scratch table was dropped afterwards.

## Proof

Untouched-column checksums, computed over the same 51 ids before and after, are
byte-identical:

```
original_text          8ff083f2820502c27ac61afc3b865efd745770fc125d57e4aa967d770d7a2a08
transliteration        9477f64aefedb8a50f5d7b9c2c1ba8d62f97ce0cd4d9cc49521f901319d08f0d
confidence             8bc7ae647f1d877f18aa8c046413dbbdde4544bf3cebc6c37f36399fffbe8a49
confidence_breakdown   0a19d44245d66dc5907f8e63b1519ae85645e5f3e137be39ae69ec4cdf418bd4
usage_count            dcfdce15f1c2d2efbf3588e1947cadb3bb3e471ac473cb785fb3a24fb359376f
created_at             38d6eb68e85c56aa642d5e708bde9b9b3da3cb8e50120065155228eed87952eb
updated_at             8c2f6a84b480f4017054be65a351abe59601d4d614f0f35193ac9ec63d850405
untouched_columns      865ccef6d692e00aa9d25a8015f74390c6b0e55ab537b268005fbbf75134489f
```

(No column moved, so `updated_at` did not move either — it is not used as a
liveness signal; the values were read back instead.)

Table counts, before → after: `cached_translations` 29,392 → 29,392; English
29,378 → 29,378; English Greek 7,585 → 7,585; `auth.users` 5 → 5;
`word_study_entries` 1 → 1. Rows matching the envelope predicate: 51 → 0.

> Note: the task brief quoted 29,386 / 29,372 / 7,579. At measurement those were
> already 29,392 / 29,378 / 7,585 — six English-Greek rows were created on
> 2026-11-16 by another process, before this repair ran. Nothing in this job
> touched a Greek row (`source_language` of every target is `hebrew`) and no
> target carried a `metadata.verification` report, so no aiv-4 / aiv-6 / aiv-9 row
> was in scope.

## Unverified / open

- The 47 non-truncated rows whose last insight ends without a terminal full stop
  (for example Job 30:21, Psalms 19:14, Psalms 127:2) were **not** altered: the
  envelope closed correctly there, so the abbreviated sentence is the model's
  text, not a parse artefact.
- The salvaged `insights` and `word_studies` are unverified 2025-era model prose.
  They are now visible in the admin cache view; the AIV verifier has not graded
  them (and will not, because `fallback: true` keeps the row a cache miss).
- No AIV regeneration was run. Spend: $0.

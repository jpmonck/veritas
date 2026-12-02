# Housekeeping loose ends: basemap refusal and the SEO client, 2026-12-02

Two items from `docs/OPEN_TASKS.md` Engineering, measured on the tree at
`1395d96` (the five local commits before this pass) plus the two commits they
produced: `6c963ea` (basemap) and `a2209cc` (client). Neither changes chat
behaviour.

## 1. A keyless tile basemap is refused, not drawn

### What was wrong

`NEXT_PUBLIC_MAP_BASEMAP=tiles` with no `key=` emitted the default CARTO
`TileLayer`. CARTO has answered that endpoint with `HTTP 200` and a 2 KB
watermark PNG since 2026-09-25 (`eb0d20b`), so Leaflet drew valid, blank
images and reported no error. The helper described the response but still
selected `tiles`, which is the failure mode `eb0d20b` was supposed to end.

### What changed

`lib/geo/map-basemap.ts` now separates the mode the operator asked for from the
mode the map can safely draw:

- `tileUrlNeedsKey(url)` is `true` only for a URL on `cartocdn.com` with no
  `key=` query parameter. That is the one endpoint measured to answer keyless
  requests with a watermark. A custom non-CARTO provider URL is trusted,
  because the helper cannot know its terms, and an empty URL is the built-in
  CARTO default and therefore needs a key.
- `resolveBasemapConfig()` returns `{ mode, warning }`. A keyless CARTO URL
  selects `natural-earth` and returns the warning text; a keyed URL, a
  non-CARTO URL or an explicit `natural-earth` returns no warning.
- `resolveBasemapMode()` is the same accessor as before, now delegating to the
  refusal so no caller can accidentally emit the watermark.
- `components/biblical-geography-map-client.tsx` uses the config, draws the
  committed `NaturalEarthBasemap` when tiles are refused, and logs the one
  warning in development. The decision is made in the browser, so a
  dev-only `console.warn` is the only honest place to report it; a
  module-level flag keeps it to one message across the map's remounts.

### Measurement

The decision is pure configuration, so the measured surface is the plan the
component receives (env combinations, no network):

| `NEXT_PUBLIC_MAP_BASEMAP` | `NEXT_PUBLIC_MAP_TILE_URL` | mode drawn | warning |
| --- | --- | --- | --- |
| unset | unset | `natural-earth` | none |
| `tiles` | unset | `natural-earth` | keyless CARTO |
| `tiles` | CARTO without `key=` | `natural-earth` | keyless CARTO |
| `tiles` | CARTO with `key=abc` | `tiles` | none |
| unset | non-CARTO tile URL | `tiles` | none |

`tests/lib/map-basemap.test.ts` pins the no-key refusal (GeoJSON plus warning),
the keyed case (tiles, no warning) and the non-CARTO case. The file is 15
tests, 4 of them new. The full gates are clean: `npx tsc --noEmit`, and
`npm run lint` stays at 61 errors / 257 warnings.

## 2. One lazy Supabase client for the four SEO readers

### What was wrong

`lib/seo/lexicon-index.ts`, `lib/seo/lexicon-related.ts`,
`lib/seo/lexicon-ranges.ts` and `lib/seo/sitemap-sources.ts` each declared a
local `corpus()` / `corpusClient()` helper that built its own client. All four
had exactly the same shape — `SUPABASE_URL` before `NEXT_PUBLIC_SUPABASE_URL`,
the service-role key before the anon key, and
`{ auth: { persistSession: false } }` — and nothing disposed any client. A
sitemap build therefore constructed one client per helper for reads against the
same project.

### What changed

`lib/seo/corpus-client.ts` is the shared lazy singleton, following the shape
`32a4fcd` established in `lib/services/study-context.ts`: created on first use,
never at import time, with the same URL/key precedence and a `null` return when
either is missing, so every caller keeps its own early return. The four helpers
import it instead of constructing their own. The module also documents why
`lib/agents/*` is not folded in: those tools await
`import('@supabase/supabase-js')` inside `execute` to keep the client out of the
Mastra bundle and read only `NEXT_PUBLIC_SUPABASE_URL`; a static shared import
would change both the bundling and the precedence.

### Measurement

Counted with a temporary counter around `createClient`, then removed, exactly
as `32a4fcd` did, on a local sitemap build (`npx tsx --env-file=.env.local`,
the same project):

| | before | after |
| --- | ---: | ---: |
| `createClient` constructions | 5 | 1 |
| sitemap entries | 29,148 | 29,148 |
| rendered `<loc>` (after) | — | 29,148 |

The before-tree was measured as an entry count (29,148) and the after-tree was
rendered through Next's own `resolveSitemap`: 4,844,090 bytes with one `<loc>`
per entry, so the same route list reaches the serializer's duplicate and limit
filters. The AGENTS.md figure was
**29,155** on 2026-11-26; the current tree measures **29,148** (seven fewer,
from the historical imports that have moved since), and the point of the table
is that the count did not move between the two shapes.

`tests/seo/corpus-client.test.ts` pins laziness (nothing at import, `null`
without credentials), one-client reuse, `SUPABASE_URL` precedence, the
service-role key precedence and the option object. Four tests; the SEO suite
goes 122 → 126.

### Accepted, not deferred

Both items are accepted. The only deferred part is the three `lib/agents/*`
calls, left for the bundling and precedence reason above; the task file keeps
no Engineering bullet for them because they were never on the hot path and the
shared shape does not fit without changing them.

## Gates

`npx tsc --noEmit` is clean. `npx vitest run` passes **4,390** tests in **285**
files (4,382/284 before, plus 4 in `tests/lib/map-basemap.test.ts` and 4 in
`tests/seo/corpus-client.test.ts`). `npm run lint` reports the unchanged
baseline **61 errors / 257 warnings**, and `npx vitest run tests/seo/` passes
**126** (122 before, plus 4).

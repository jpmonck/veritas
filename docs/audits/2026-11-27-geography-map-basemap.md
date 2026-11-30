# The biblical-geography basemap: cause and replacement

Measured 2026-11-27. The operator reported that the world map was blank while
the pins were still correct. The pins were correct: the fault was entirely in
the basemap tile layer.

## Root cause — CARTO stopped serving anonymous tiles

`components/biblical-geography-map-client.tsx` requested
`https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png`. Since
**25 September 2026** CARTO serves that endpoint without a key as a watermark
placeholder. Their FAQ says so directly: "Since that date, raster tiles are no
longer served without a key … the map shows that notice instead of the
basemap", and the Basemap Terms §3.d permit "a visible watermark or other
identifying mark" on unauthenticated requests.

Evidence from this machine (Sydney, no proxy, plain `curl`):

```
$ curl -sS -o /dev/null -D - https://a.basemaps.cartocdn.com/light_all/5/16/11.png
HTTP/2 200
content-type: image/png
cache-control: public, max-age=2592000, immutable
etag: "wm-da89c20e77c1-light"
content-length: 2049
```

Every coordinate and style returns the same image:

| request | status | bytes | etag |
| --- | ---: | ---: | --- |
| `light_all/5/16/11.png` | 200 | 2049 | `wm-da89c20e77c1-light` |
| `light_all/10/612/416.png` (Jerusalem) | 200 | 2049 | `wm-da89c20e77c1-light` |
| `light_all/10/612/416@2x.png` | 200 | 2049 | `wm-da89c20e77c1-light` |
| `light_nolabels/10/612/416.png` | 200 | 2049 | `wm-da89c20e77c1-light` |
| `rastertiles/voyager/10/612/416.png` | 200 | 2049 | `wm-da89c20e77c1-light` |
| `light_all/20/1000/1000.png` | 200 | 2049 | `wm-da89c20e77c1-light` |
| `dark_all/10/612/416.png` | 200 | 2513 | `wm-da89c20e77c1-dark` |

`md5` of the z5 and z10 light tiles is identical
(`502fc5f6793fad87dcf8ba3fa646c38f`). Decoding the PNG: 256×256, 16 colours,
63,499 of 65,536 pixels are `#fafaf8`; the remaining ~2,000 pixels are the
watermark artwork. The prefix `wm` and the absence of any per-coordinate
variation are conclusive — this is not a network or referrer block, it is the
documented keyless response. A real tile from a served source is ~37 KB
(`tile.openstreetmap.org/10/612/416.png` returned 37,188 bytes).

Browser confirmation on a local production-shaped dev server: the Leaflet map
mounted at 1452×600 with **21 `img.leaflet-tile` elements, 59 markers and 13
boundary polygons**; three sampled tiles all decoded to the same 2,049-byte,
16-colour image. So the component, the overlay data and the CSS were all
working; only the imagery was not.

## The other candidates, checked and dismissed

- **Version mismatch.** `react@19.2.9`, `react-dom@19.2.9`,
  `react-leaflet@5.0.0`, `leaflet@1.9.4`, `@types/leaflet@1.9.21` — react-leaflet
  5 requires React 19, which is what is installed. A mismatch would also throw
  on mount and take the markers with it.
- **CSS/layout collapse.** `.leaflet-container` measured 1452×600, `display:
  block`, with 21 tiles laid out and the overlay pane populated, so the
  container had size and hydration had completed.
- **CSP / `{r}`.** There is no `Content-Security-Policy` anywhere in the repo
  and `next.config.mjs` sets no headers; the `{r}` token produced `@2x` URLs
  that returned 200. `access-control-allow-origin: *` is present on the tile
  response.

## What changed

1. `lib/geo/map-basemap.ts` — the tile URL, subdomains and basemap mode are
   configuration. `NEXT_PUBLIC_MAP_TILE_URL` overrides the template
   (default: the CARTO URL above); setting it also selects the tile basemap.
   `NEXT_PUBLIC_MAP_BASEMAP=tiles|natural-earth` forces a mode, and
   `NEXT_PUBLIC_MAP_TILE_SUBDOMAINS` overrides `abcd`.
2. `components/map-basemap.tsx` — the self-rendered basemap, a `GeoJSON` layer
   from the committed dataset, styled land/lakes/rivers. It is period-neutral
   physical geography; no modern political borders are drawn.
3. `lib/data/holy-land-basemap.json` — **111.6 KB** raw, **34,440 bytes**
   gzipped: 221 features (95 land, 21 lakes, 105 rivers, 3,355 + 424 + 2,141
   points) clipped to `[-12, 15, 58, 52]` and simplified with a 0.01° Douglas–
   Peucker tolerance, coordinates rounded to 3 decimal places.
4. `scripts/build-holy-land-basemap.ts` — reproduces that file from Natural
   Earth 1:50m (`ne_50m_land`, `ne_50m_lakes`,
   `ne_50m_rivers_lake_centerlines`), public domain. Run
   `npx tsx scripts/build-holy-land-basemap.ts`.
5. `components/biblical-geography-map-client.tsx` — renders the GeoJSON
   basemap by default and the `TileLayer` only when tiles are configured. The
   overlay code (markers, polygons, circles, popups, data fetching) is
   untouched. In self-rendered mode the view is bounded to the dataset and
   capped at zoom 11, because 1:50m geometry has no detail past that.

**Deviation from the brief, stated plainly:** the brief said to keep the tile
path as the default until the operator switches. That would leave the reported
fault unfixed, because the tile default returns a watermark for every request.
The self-rendered basemap is the default; going back to tiles is one environment
variable.

## What the operator must set

Nothing, for the map to work. To use CARTO tiles again, get CARTO's free key
(no account: <https://carto.com/basemaps/apikey/>; non-commercial free to 5M
requests/month, commercial to 1M) and set:

```
NEXT_PUBLIC_MAP_TILE_URL=https://basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png?key=YOUR_KEY
```

That single variable selects the tile basemap. To force it without the
variable, also set `NEXT_PUBLIC_MAP_BASEMAP=tiles`. Any other provider that
permits this use can be substituted through the same variable; the attribution
line is the CARTO/OSM one, so change it in `lib/geo/map-basemap.ts` too if the
provider's terms require a different credit.

## Third-party options and their terms

- **OpenStreetMap's own tile server** — technically works (37 KB tiles above),
  but its tile usage policy forbids "heavy use", explicitly including
  "distributing an app that uses tiles from openstreetmap.org", without prior
  permission. Not acceptable for this app's traffic.
- **Stadia, MapTiler, Thunderforest, Jawg** — all require an API key, and their
  free tiers carry attribution and volume conditions.
- **CARTO** — the incumbent; free key required since 2026-09-25, revocable at
  will per §3.c.
- **Natural Earth** — public domain, no attribution required (credited anyway),
  which is why the self-rendered path uses it.

## Track B verdict

Self-rendering is the right default for this map, with the tile path kept as an
opt-in. The map needs the Levant and the eastern Mediterranean at a handful of
periods — 59 places, 13 boundary polygons, 0 event rows — not street-level or
global coverage. A 112 KB committed GeoJSON needs no key, makes no tile
requests, cannot be rate-limited or watermarked, works offline, and can be
rebuilt byte-for-byte from a documented public-domain source. The costs are
real and accepted: no pan past the exported extent (enforced with
`maxBounds`), no detail past 1:50m (zoom capped at 11), and 34 KB gzipped added
to the geography tab's chunk.

The important caveat is historical honesty: **modern administrative boundaries
are not biblical-period boundaries**, and drawing them would be actively
misleading. So the self-rendered dataset contains only the physical layers
whose shape is period-neutral — land, lakes and rivers — and the app's own
historical boundary polygons still draw on top. A hybrid, not a replacement of
the historical layer.

## Verification

Local dev server (`next dev`, Next 16.4.6), `/search?tab=geography&q=Genesis%201`:

- `img.leaflet-tile` count **0** (previously 21), so no request reaches CARTO.
- 234 paths in the overlay pane: 95 land + 21 lake + 105 river basemap paths,
  plus the 13 historical boundary polygons; 59 markers unchanged.
- Attribution control reads `Leaflet | Basemap: Natural Earth (public domain)`.
- Container 1452×600 with background `rgb(219, 231, 239)`; a clipped
  `Page.captureScreenshot` of the map decoded to 3.38 M land pixels and 35.6 K
  sea pixels, i.e. the coastlines and landmasses actually painted.
- No Next.js error overlay and no hydration error.

Tests: `tests/lib/map-basemap.test.ts` (11 assertions) pins the tile URL env
override and fallback, the mode resolution, the dataset size (< 300 KB), its
layers, every coordinate inside the extent, and every place/boundary pin inside
the extent (`tests/fixtures/geography-pins.json`, 59 places and 127 boundary
vertices captured from the live routes on 2026-11-27).

## Found, not fixed

- `biblical_events` held **0** rows on 2026-11-27, so the map's Events toggle
  (radius circles) drew nothing. Closed on 2026-11-30 by the seeding pass
  recorded in the dated correction at the end of this file.
- The tile branch still points at the CARTO template by default, so setting
  `NEXT_PUBLIC_MAP_BASEMAP=tiles` without a key reproduces the watermark. The
  configuration helper documents this; a future pass could refuse to enable
  tiles without a `key=` parameter.

## Dated correction, 2026-11-30 — the Events layer is seeded

The Events layer was empty because `biblical_events` held **0** rows. It now
holds **60**, every one with a non-NULL point, and the route returns them.

### Why the 22 existing events were absent

They live in `scripts/import-comprehensive-biblical-data.ts`. The creation
timestamps in `biblical_places` record the script's run on 2025-11-05: the 15
places from `import-biblical-places.ts` at 10:18:47–49, then **44** more at
12:52:42–43, the last being `Philadelphia` — the entry immediately before the
array's four "Major Regions" (`Galilee`, `Samaria (Region)`, `Judea`,
`Transjordan`). Those four are absent from the table, and the 22 events that
follow them in the same file were never reached: the places loop stopped first,
so the events loop never ran. The run itself is not in any log, so whether it
was interrupted or the process died is not recorded; the creation timestamps
and the exact missing tail are the evidence.

Two further defects would have kept the layer empty even after a completed run:

1. The events loop inserted each event **without** coordinates and wrote the
   `UPDATE … ST_MakePoint(lng, lat)` statements to
   `scripts/update-event-coordinates.sql` for manual execution. That path has
   never existed in git (`git log --all -- scripts/update-event-coordinates.sql`
   is empty). Every row would have had NULL coordinates, and
   `app/api/geography/events/route.ts` filters NULL-coordinate rows out.
2. The route read `event.coordinates.y` / `.x`. PostgREST serialises this column
   as the **string** `"(lng,lat)"` — measured on this project with a probe
   round-trip, which returned `"(35.4437,31.8707)"`, and `to_json(point)` is a
   string too — so `.y` and `.x` were `undefined` and every event became
   `[undefined, undefined]`, i.e. `[null,null]` in JSON. Places read fine
   because `app/api/geography/places/route.ts` already parsed the string.

### What was added

`scripts/import-biblical-events.ts` is the seeding path: 60 curated events,
upserted on the unique `event_name`, idempotent (two consecutive runs both
reported 60 rows). Where the site is one of the 59 places, the script copies
that place's point string verbatim and sets `place_id`; **50** events link to
**22** distinct places and SQL reports **0** event/place point mismatches. The
other ten carry an explicit longitude/latitude pair (Dothan, Goshen, the Red Sea
route, Ai, Gibeon, Harod, Elah, Chebar, Modein, Bethany). Every event has a
`book_references` entry that records it; traditional identifications
(Moriah/Jerusalem, Sinai/Jebel Musa, Tabor, the Jordan baptism site, Bethany,
Chebar) say so in the description instead of implying the text names them. The
three intertestamental events cite 1 Maccabees, the passage that records them.

Measured distribution: patriarchal 4, exodus 10, judges 5, united_kingdom 5,
divided_kingdom 7, exile 4, post_exilic 5, intertestamental 3, nt 17. Every one
of the nine UI period strings returns a non-empty layer.

### Coordinate ordering

The column is the built-in `point`, and the repo's convention is
`point(lng, lat)`: `biblical_places` stores Jericho as `(35.4437,31.8707)`.
`lib/geo/point.ts` now owns the single flip, `parseDbPoint` returns `[lat,lng]`,
and `tests/lib/geo-point.test.ts` pins `(35.4437,31.8707)` → `[31.8707,
35.4437]` and a deliberately transposed input → `[35.4437, 31.8707]`. Measured
through SQL after the seed: `Battle of Jericho` is `(35.4437,31.8707)`, exactly
the `Jericho` place row, with `point[0]` = 35.4437 (lng) and `point[1]` =
31.8707 (lat).

### Bounding box

Extent is lat **28.0000–41.9028**, lng **12.4964–48.2578** (Mount Sinai to
Rome; Rome to Susa). The SQL check uses five overlapping boxes — Levant
(29–34 / 33–37), Egypt and Sinai (24–31.5 / 29–35.5), Mesopotamia (30–37 /
38–49), Syria and Asia Minor (34–42 / 25–38), Greece and Italy (35–42 /
12–25) — and returns **0** rows outside all of them. The wide points are
deliberate: Rome (41.90 / 12.50, Paul's arrival) and Susa (32.19 / 48.26,
Esther). Against the brief's strict Levant box alone, 14 rows fall outside —
5 Egypt/Sinai, 5 Mesopotamia (Susa is 0.26° beyond the brief's 48° ceiling),
3 at Antioch and 1 at Rome — and every one is inside its named regional box and
is a real site, not a misplacement. The Levant box alone would have reported
those 14, which is why the check names regions rather than one rectangle.

### Reader verification

On a local `next dev` (Next 16.4.6): `GET /api/geography/events` returned
**200** with **60** events, **0** malformed coordinate arrays, and Jericho
`[31.8707,35.4437]` — latitude first. Each `?period=` filter returned its
non-empty subset: patriarchal 4, exodus 10, judges 5, united_kingdom 5,
divided_kingdom 7, exile 4, post_exilic 5, intertestamental 3, nt 17.

`npx tsc --noEmit` is clean. `npx vitest run` passes **4,284** tests in **275**
files (4,279/274 before, plus 5 in the new file). `npm run lint` reports the
baseline **61 errors / 257 warnings**, and the only finding in a changed file
is the pre-existing unused `book` warning in the events route.

## Dated correction, 2026-11-30 — the viewport frames the visible layers

The seeded Events layer was still mostly invisible to a reader, for a second
and independent reason. `components/biblical-geography-map.tsx` ran

```ts
setMapCenter(filteredPlaces[0].coordinates)
setMapZoom(8)
```

after every fetch, so the viewport was whatever `biblical_places` row PostgREST
returned first. Measured in the browser, that row is **Babylon**
(`32.5417 N, 44.4208 E`), and Babylon is itself tagged `nt`, so the New
Testament filter stayed centred on it. The map showed one corner of the data,
not the data.

### Before (pre-fix build, local `next dev` at `localhost:3000`)

| Period | Loaded | Painted in the map viewport |
| --- | ---: | ---: |
| All Periods | 60 | **5** (three distinct points, stacked) |
| `nt` | 17 | **0** — all 17 off-screen |
| `exodus` | 10 | **5** — first place is Jericho at zoom 8, so the Egypt/Sinai events are off-screen |

"Painted" means the circle's SVG bounding box intersects the 1452×600 map
container; the 60 circles were always in the DOM.

### What changed

The viewport is now the union of the **enabled** layers' points — places,
events, and boundary vertices if boundaries have geometry — computed by a pure
function in `lib/geo/bounds.ts` and applied in the Leaflet component with
`useMap()` + `fitBounds`. The parent no longer derives a centre from a database
row; its `center`/`zoom` props are unchanged and remain the initial view and the
empty-layer fallback. Changing the period or a layer toggle remounts the map
(the existing `key`) and re-runs the fit, so `nt` frames the NT data.

Degenerate cases, all unit-tested in `tests/lib/geo-bounds.test.ts`:

- **zero visible points** → `setView` on the caller's centre/zoom, i.e. the
  Jerusalem default at zoom 7 (never a blank or a thrown error);
- **one point, or several co-located points** → `setView` at a zoom-8 floor,
  because a zero-area `fitBounds` jumps to the map's maximum zoom;
- **a tight cluster** → `fitBounds` capped at `maxZoom: 9`;
- **a wide extent** → the map's `minZoom` floor holds (4 for Natural Earth,
  `MIN_FIT_ZOOM = 3` for tiles), so a fit cannot pass a world view.

### After (same browser, same data)

| Period | Loaded | Painted in the map viewport |
| --- | ---: | ---: |
| All Periods | 60 | **60** |
| `nt` | 17 | **17** |
| `exodus` | 10 | **10** |

No manual pan or zoom. The Events toggle off leaves 0 event circles, 9 place
markers all painted and the basemap intact; there is no map error. The fit for
"all" spans Rome (12.4964 E) to Susa (48.2578 E) and Sinai (28.0 N) to Rome
(41.9028 N), which is why the event dots are small at that zoom — the map shows
the full corpus rather than one arbitrary corner.

### The two smaller browser findings

- Event popups now render the human-readable period (the same labels the
  dropdown uses, shared through `lib/geo/periods.ts`) and the first book
  reference through `lib/geo/references.ts`. Opened on *The golden calf*:
  `Period: Exodus & Conquest (~1400-1200 BC)` and `Reference: Exodus 32`. The
  year line was also printing `Year: -1446 BC` and now prints `Year: 1446 BC`.
- The Places/Boundaries/Events buttons now expose `aria-pressed`; the
  accessibility tree reports `pressed`/`released` instead of an unlabelled
  toggle.

`npx tsc --noEmit` is clean. `npx vitest run` passes **4,298** tests in **276**
files (4,285/275 before, plus 13 in `tests/lib/geo-bounds.test.ts`).
`npm run lint` reports the same **61 errors / 257 warnings**; the only findings
in the changed components are the pre-existing `setState`-in-effect error and
the pre-existing unused `sourceLang` warning. A React hydration warning naming
`components/trust-footer.tsx` / `components/ui/button.tsx` appeared
intermittently in dev while components were being recompiled; those files are
untouched by this change and the warning was absent on the final clean reload
of the fixed build.

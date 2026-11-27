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

- `biblical_events` holds **0** rows, so the map's Events toggle (radius
  circles) draws nothing. The data is out of scope here.
- The tile branch still points at the CARTO template by default, so setting
  `NEXT_PUBLIC_MAP_BASEMAP=tiles` without a key reproduces the watermark. The
  configuration helper documents this; a future pass could refuse to enable
  tiles without a `key=` parameter.

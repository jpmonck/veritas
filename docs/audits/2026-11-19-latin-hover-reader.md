# Does the Latin hover work in the reader? Yes — after a wiring fix

Measured 2026-11-19 against `be0acb5` plus this pass. No migration, no import,
no row written: the payload is computed from the committed Whitaker's index and
travels with the chapter response the reader already makes.

## The answer in one line

**The reader does have a Latin surface — the Clementine Vulgate (`VUL`) edition
line — and it rendered that line as one plain text node. The lemma card was
wired only into `/translate`, so it did not reach the reader. It does now, behind
the same `LATIN_LEMMA_HOVER` flag, on the two Vulgate chapter paths the reader
actually uses.**

## 1. The reader's Latin surface

`app/word/read/page.tsx` renders `components/bible-reader.tsx`. The edition list
is `BIBLE_EDITIONS` in `lib/bible/versions.ts`; it contains

```
code: 'VUL'  language: 'la'  upstreamId: 'lat_clv'
```

so a reader who selects VUL reads Latin scripture in the ordinary verse column.
`POST /api/bible/verse` serves it from two places in
`app/api/bible/verse/route.ts`:

| reference | path | provider |
| --- | --- | --- |
| a Psalm | `fetchVulgatePsalmChapter` | `lat_clv` renumbered onto English psalm numbering |
| every other Vulgate chapter | `fetchVulgateChapter` | `lat_clv`, one chapter document |

The interlinear source line below it is Greek/Hebrew/Aramaic only
(`lib/bible/verse-unit.ts`), and the other Vulgate-based edition, `DRA`, is
English. So **VUL's verse line is the reader's one Latin surface**, and it was
rendered by `renderWordStudies(verseData.text, …)` — plain text for a VUL verse,
because only AIV carries word studies.

Before this pass, `rg latinHover` found one producer and one consumer:

- `lib/services/translate-view.ts` → `components/translate-layers-view.tsx`
- `lib/services/translate-view.ts` calls `latinHoverFor(...)`; the reader never
  did, and no reader component imported the card.

That is a wiring gap, not a data gap. The 42,199-form index was already built
and committed; nothing was re-imported.

## 2. What was wired, and why the reader needs a portal

Additive changes only:

| file | change |
| --- | --- |
| `components/latin-hover.tsx` (new) | the card extracted from the translate view: `LatinVerseText` (CSS-anchored, unchanged for `/translate`), `LatinCardBody` (content only), `LatinWord` |
| `lib/latin/reader.ts` (new) | `withReaderLatinHover(verses, editionCode)` — attaches the payload server-side, only for an `la` edition, and only when a verse has at least one readable word |
| `app/api/bible/verse/route.ts` | both VUL chapter responses now return `verses` through that helper |
| `components/latin-hover-live.tsx` (new) | `LatinVerseLive`: renders the words and portals the shared `LatinCardBody` to `document.body` |
| `components/bible-reader.tsx` | `VerseDisplay.latinHover`; the verse line renders `LatinVerseLive` when the payload is present, and the old `renderWordStudies` branch otherwise |

The card could not stay CSS-anchored in the reader. Its verses live in a
fixed-height `ScrollArea` whose Radix viewport computes `overflow-x: hidden;
overflow-y: scroll`. Measured in the browser with the CSS card forced visible:

| word | word y | card y | viewport top | result |
| --- | --- | --- | --- | --- |
| Genesis 1:1 `In` | 382 | 243 | 353 | **card entirely above the viewport — clipped** |
| Genesis 1:1 `principio` | 382 | 210 | 353 | **clipped** |
| Genesis 1:2 `Terra` | 453 | 296 | 353 | **clipped** |

So the reader would have shipped a card nobody could see. `LatinVerseLive`
portals the same card and positions it with the reader's existing
`placeWordMeaning` arithmetic (below by default, flip above when the space is
short, clamp to the window), the same geometry `WordMeaningPopover` already uses
for Greek and Hebrew tokens. The content is not a second implementation: it is
`LatinCardBody`, the component the translate card now also renders.

Interaction matches the translate card's contract: hover (pointing device),
keyboard focus, click/tap, `role="tooltip"` linked with `aria-describedby`, and a
roving tab stop per verse so a chapter does not add 500 stops. A word Whitaker's
Words cannot read stays a bare `<span>`; a verse with no readable word gets no
payload at all.

## 3. The flag, both ways

- **Off**: `latinHoverFor` returns `null`, `withReaderLatinHover` adds no key
  (`'latinHover' in verse === false`), and the reader's `renderWordStudies`
  branch renders exactly the text node it rendered before. The reader markup is
  byte-identical to `be0acb5`.
- **On**: the chapter response carries `latinHover` per readable verse; the
  reader renders the dotted words and the portalled card. The card's footer is
  the payload's own `source`, which ends `· no Strong’s number`; no Strong's
  number, chippable or otherwise, is claimed anywhere.
- **Failed lookup**: `Noë` and `Joseph` have no Whitaker entry, so they render as
  bare text with no empty card; `Moyses/Moysen` **does** have an entry and the
  card quotes it.

No locale file was touched. The five card strings already ship as English
fallbacks in `components/latin-hover.tsx` (the translate card used the same
fallbacks), so the reader and `/translate` say the same thing.

## 4. Measured

```
cached_translations rows        31,354   (unchanged)
prose digest                    0d2b9a50…2fb29 (baseline; no write path ran)
metadata digest                 311af09f…7b56 (baseline; no write path ran)
payload, Genesis 3 (VUL)        210,129 bytes raw / 21,975 gzipped
```

The payload is larger than the bare text because every resolved word carries its
lemma, parse and gloss. Gzipped it is ~22 KB for a 24-verse chapter; the reader
already fetches the chapter in one request, so this adds no request.

Tests: `npx tsc --noEmit` clean; `npx vitest run` → **205 files / 3,038 tests**
(baseline 204 / 3,025; +1 file, +13 tests).

## 5. Local browser check (before deploy)

`LATIN_LEMMA_HOVER=1 npm run dev`, `/word/read?translation=VUL&book=Genesis&chapter=1`:

- 535 Latin words are anchors, 535 cards; focusing `principio` renders the card
  at `743,414–1031,545`, visible inside the window and clear of the scroll clip.
- Genesis 6: `Noë` renders as bare text in all 5 occurrences and is not an
  anchor; 358 other words are.
- With VUL selected, the Hebrew interlinear token `בְּ/רֵאשִׁית` still opens the
  existing `[data-word-meaning-popover]` with its `H7225` record — the source
  line is not regressed.

## 6. Production

Deployed `0b3fef7` to `https://www.veritasapp.au`
(`dpl_DoBnLMFxedcy5zALcmsiPvzaBfJr`, READY, production target). The flag
`LATIN_LEMMA_HOVER=1` set on 2026-11-19 for the previous pass was already live,
so no environment change was needed.

API, `POST /api/bible/verse` `{reference:"Genesis 1",version:"VUL"}`:

```
success true   version VUL   verses 31   with latinHover 31
v1 "In principio creavit Deus cælum et terram."
7 readable words; "In" -> in; source "Whitaker's Words, a Latin dictionary (WORDS 1.97F)"
```

Reader, spot-checked in the browser against production:

| passage | result |
| --- | --- |
| Genesis 1 | 535 Latin words are anchors; hovering `principio` opens the card at `649,356–937,520`, visible inside the window, with `principium, principi(i) · noun, dative singular · beginning;` and the footer `Whitaker's Words, a Latin dictionary (WORDS 1.97F) · no Strong’s number`; `role="tooltip"`, linked by `aria-describedby` |
| Genesis 6:9 | `Noë` renders as bare text in all **5** occurrences (`Noë vero invenit gratiam coram Domino.`); 358 other words carry cards; **0** cards on `Noë` |
| Matthew 1:16 | `Jacob autem genuit Joseph virum Mariæ…` — `Joseph` bare in all 5 occurrences; `Maria` has a card, because Whitaker's does carry that name |
| John 1:45 | `Moyses` has a card: `Moyses, Moysis · noun, nominative singular · Moses;` — the dictionary being quoted, not a name invented |
| Greek source line | with VUL selected and `?interlinear=on`, `Ἐν` opens the existing `[data-word-meaning-popover]` with `G1722` |
| Hebrew source line | `בְּ/רֵאשִׁ֖ית` opens the existing popover with `H7225`, lemma `רֵאשִׁית/reshit/` |

`Moyses` in John 1 sits below the 700 px verse viewport on first paint; the
card correctly stayed closed until the word was scrolled into view, which is the
`anchorOutOfView` rule the Greek/Hebrew popover already enforces.

## Files

- `components/latin-hover.tsx` (new) — `LatinVerseText`, `LatinWord`, `LatinCardBody`
- `components/latin-hover-live.tsx` (new) — `LatinVerseLive`, the portalled reader card
- `lib/latin/reader.ts` (new) — `withReaderLatinHover`, `isLatinEdition`
- `app/api/bible/verse/route.ts` — both VUL chapter responses
- `components/bible-reader.tsx` — payload field and verse-line branch
- `components/translate-layers-view.tsx` — uses the shared card; rendering unchanged
- `tests/latin/reader-hover.test.ts` (new) — 13 tests

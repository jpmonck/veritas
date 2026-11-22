# Touch access, keyboard access and mobile layout — 2026-11-22

Measured at 375×667 with real touch emulation (`isMobile`, `hasTouch`, iPhone UA,
touchscreen taps dispatched as CDP touch events — not mouse clicks), against
production `https://www.veritasapp.au` at `e0eba54`. Fixes were then verified on a
local dev server of the same tree (`next dev -p 3100`).

Tool: the cached Playwright 1.65.1 (`~/.npm/_npx/41b79885fbdb2a18/node_modules/playwright`)
with the cached Chromium. No AI route was called, no row in `cached_translations`
was written, no migration or RLS change was made.

## Verdict: a phone user can open a gloss

**Yes.** A 375×667 touch tap on a source token opens the same meaning card a mouse
hover does, for Hebrew, Greek and Latin.

| Surface | Word tapped | Element | Card |
| --- | --- | --- | --- |
| `/read/genesis/1` | `בְּ/רֵאשִׁ֖ית` (`lang="he"`) | `button[data-reader-token]` | visible: lemma `רֵאשִׁית`, `/reshit/`, H7225, morphemes `בְּ in/on/with`, TBESG-style gloss |
| `/read/john/1` | `Ἐν` (`lang="grc"`) | `button[data-reader-token]` | visible: lemma `ἐν`, `/en/`, G1722, PREP, gloss |
| `/word/read` VUL | `In` / `Deus` | `span[data-latin-word]` | visible: `in — preposition`, `Deus, Dei — noun, nominative singular`, Whitaker's Words citation |

Evidence screenshots (outside the repo): `1-hebrew-tap.png`, `2-greek-tap.png`,
`3-latin-tap.png`, `8-vulgate-card.png` in `/tmp/veritas-a11y/`.

Two implementation details already make this work and must not regress:

- `SourceTokenView` (`components/source-language-line.tsx`) is a real `<button>`:
  `onPointerEnter` returns early for `pointerType === 'touch'`, and `onClick` opens
  the card immediately, so a tap is not mistaken for a hover/dismiss pair.
- `LatinVerseLive` (`components/latin-hover-live.tsx`) ignores touch on
  pointerenter/leave and opens on `onFocus`/`onClick`.

The first Latin run in the sweep reported "no card" only because the probe tapped
`y = 1355` while the element was 688px below the 667px viewport — a probe bug, not
a site bug. Scrolled into view, the card opens (above).

## Keyboard: reachable with Enter/Space on desktop

`/read/john/1` at 1280×800, from the top of the document:

- 11 `Tab` presses reach the first source token `Ἐν` (`button[data-reader-token]`,
  roving tab stop per verse). Focus ring is the 2px `accent/45` box-shadow ring.
- `Enter` opens the meaning card (visible, same content as the hover card).
- `Escape` closes it; `Space` reopens it (native button activation).
- `ArrowRight` moves the roving stop to the next token (`ἀρχῇ`), `Home`/`End`
  jump to the verse ends.

Latin on `/word/read` VUL: the first `[data-latin-word]` is the 63rd tab stop;
focus alone opens the card (visible, correct text), so Enter/Space are not needed.
63 stops is the page's chrome plus the interlinear line before the verse column,
not a broken tab order.

## Defect found and fixed: the card measured its own clamp

On 375×667 the meaning card rendered **154px tall while its content was 207px**,
and the "Open the full lexicon entry" link sat at `y = 673`, below the viewport.
Neither the gloss tail nor the link could be reached: the card is
`pointer-events: none` (by design, so it cannot steal the hover that opened it),
so it also cannot be scrolled by touch.

Cause: both cards re-measure after content arrives with
`card: { height: card.offsetHeight }` while the previous placement's
`maxHeight` is applied inline. `offsetHeight` therefore reports the *clamped*
height — the short "Reading the stored word record…" state (154px) became a
ceiling the loaded card could never grow past, even when the viewport had 300px
free above the token.

Fix (`components/word-meaning-measure.ts`, used by `word-meaning-popover.tsx` and
`latin-hover-live.tsx`): clear the inline `maxHeight` for the measurement, read
the natural height, restore it before the next paint. Placement math is
unchanged.

Verified on the local dev server of this tree:

| Case | Before | After |
| --- | --- | --- |
| Token at `y = 652` (card above) | 154px box / 207px content, link `y = 673` (off-screen) | 184px box / 182px content, link `y = 618–633`, inside the viewport |
| Token scrolled to `y = 323` (card below) | 154px box / 207px content, link below the card's visible area | 208.5px box / 207px content, link `y = 538–553`, inside the viewport |

Residual limitation, not fixed: a card whose content genuinely exceeds the space
above and below a token is still clamped and still cannot be touch-scrolled
because the card keeps `pointer-events: none`. That needs a design decision
(e.g. a `@media (pointer: coarse)` rule that re-enables pointer events on the
card only where hover does not exist), not a measurement change.

## Horizontal overflow at 375px: none

`document.documentElement.scrollWidth` vs `clientWidth`; `scrollX` stayed 0 when
the window was told to scroll sideways.

| Path | clientWidth | scrollWidth (doc) | body scrollWidth | Verdict |
| --- | ---: | ---: | ---: | --- |
| `/` | 375 | 375 | 375 | none |
| `/read/psalms/119` | 375 | 375 | 375 | none |
| `/word/read` | 375 | 375 | 375 | none |
| `/lexicon` | 375 | 375 | 375 | none |
| `/lexicon/hebrew/501` | 375 | 375 | 375 | none |
| `/lexicon/H7225` | 375 | 375 | 375 | none |
| `/education` | 375 | 375 | 375 | none |
| `/education/greek` (course) | 375 | 375 | 375 | none |
| `/education/greek/alphabet` (lesson) | 375 | 375 | 375 | none |

Two pages report many elements whose rect extends past 375 (`/lexicon` 1,687,
`/lexicon/hebrew/501` 553). They are clipped by `<li class="truncate">` (the
500-number window list), not by page overflow; the document never scrolls
sideways. Consequence worth a design look: a long lemma + transliteration + gloss
is ellipsised on a phone (e.g. `בְּאֵרֹת בְּנֵי־יַעֲקָן …`), so part of the gloss
is hidden with no way to read it. That is truncation, not overflow.

## Tap targets under 44px and text under 16px (reported, not fixed)

Non-inline controls (the ones a thumb must hit deliberately):

- Header on every surface: menu `36×32`, wordmark link `163×28`, `Sign in` `71×32`,
  `Study` `63×32`, `Prepare` `77×32`, `Language` `91×32`, `Ask` `57×36`, edition
  picker `112×40`.
- `/lexicon`: Greek/Hebrew/Aramaic/Latin tabs `59–91×32`, search input
  `257×36`, Search button `78×36`.
- Breadcrumbs `32–80×16`, `← hebrew lexicon` `114×18`, `full source and licence
  details` `190×18`.
- `/education` and `/education/greek`: nav links 18–21px high; 1,083 of 1,089
  interactive elements on `/education/greek` are under 44px (the course list is
  a dense link list).
- Reader source tokens are `20.9px` tall and lexicon list rows are inline links;
  they are text-sized by design, so the 44px rule does not meaningfully apply,
  but they are the densest tap surface on the site.

Font sizes: minimum measured 10px (`/read/psalms/119` verification marks and
micro-labels, `/word/read` ledger labels), 11px on `/lexicon/H7225`, 12–14px on
`/`, `/education`, `/education/greek`. The reader's English verse is
`text-[15px]`; 2,771 text elements on `/word/read` are under 16px. None changed.

## Accessibility checks

**`sr-only` on verification marks — present.** `/read/psalms/119` renders 85
marks; each is
`<span data-verification-state="…"><span aria-hidden="true">~</span><span class="sr-only">Partially verified. Some checkable claims matched the source index; some did not, or could not be settled.</span></span>`.
The glyph is hidden from assistive tech and the full claim is in the DOM, so the
mark is not colour- or glyph-only. `verified` verses carry no mark, as intended.

**`lang` on original-language text.**

- Reader tokens: `lang="he"` / `lang="grc"` on every `<button>` (1,064 Hebrew on
  Psalm 119; 1,704 Greek on `/word/read`).
- Vulgate: 31 verse containers carry `lang="la"`; `span[data-latin-word]` has no
  own tag but resolves to `la` through its ancestor. Correct.
- Lexicon hub `/lexicon` and the 500-number windows: `he`/`grc`/`arc`/`la` on the
  500/500/500/40 heads.
- **Lexicon entry pages were the gap.** `/lexicon/H7225` and `/lexicon/G3056`
  had no `lang` anywhere: `<h1 class="font-serif text-5xl leading-none">λόγος</h1>`
  under `<html lang="en-AU">`, so a screen reader pronounced the headword with an
  English voice.
  Fixed for the headword (`components/lexicon-entry.tsx`):
  `<h1 lang="he" dir="rtl">רֵאשִׁית</h1>`, `<h1 lang="grc" dir="ltr">λόγος</h1>`.
  Still missing on those pages (reported, not fixed): the lemma in the
  breadcrumb, the gloss/definition runs and the imported reference-work rows
  (67 original-language runs were flagged by the audit on `/lexicon/G3056`).
  Fixing them is a systematic pass over `lexicon-entry.tsx` and
  `lexicon-reference-works.tsx`, not a one-line change.
- `/education/greek/alphabet`: Greek letters sit in `div`s whose nearest `lang`
  is `en` — no `grc` run on the lesson, so the alphabet is read in an English
  voice. Reported, not fixed (lesson content, outside this pass).

## What changed

- `components/word-meaning-measure.ts` (new): `naturalCardHeight`.
- `components/word-meaning-popover.tsx`, `components/latin-hover-live.tsx`: use
  it when measuring the card.
- `components/lexicon-entry.tsx`: `lang`/`dir` on the entry `<h1>`.

`npx tsc --noEmit` clean; `npx vitest run` 231 files / 3,356 tests pass (baseline).

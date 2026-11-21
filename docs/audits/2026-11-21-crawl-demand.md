# Crawl demand: the N/A rows are valid pages Google has never fetched

Measured 2026-11-21 against production (`https://www.veritasapp.au`, sitemap of
18,793 `<loc>` entries) at base `14a92df`. The report the user brought back
lists URLs whose **Last crawled** column reads **N/A**: mostly
`/education/aramaic/*` lessons, plus `/docs/augustine-chat`.

Last-crawled N/A means *discovered, never fetched*. It is not an indexation
error, a redirect, or a `noindex`. The question is whether these URLs are
broken or merely ignored, so this audit checked all three mechanisms — status,
indexability directives, and server-rendered content — and then the one input
we control: the internal link graph.

## Verdict

**Every listed URL class is valid, indexable, self-canonical, server-rendered,
and present in the sitemap. None is blocked. They are valid-but-uncrawled.**

The crawler-shaped defect is not on the lesson pages; it is on the listing
pages that were supposed to point at them. `/education/aramaic` exposed **12 of
its 536 lessons** in server HTML, and 473 aramaic lessons had **no inbound link
from any education listing surface at all**. A URL that exists only in the
sitemap is the textbook input to "Discovered – currently not indexed", and
Google's last-crawled column stays N/A until something gives it a reason to
spend a fetch.

`/docs/augustine-chat` is **not** one of the two `noindex` docs guides and is
not broken: it returns 200, self-canonicalises, carries no robots directive,
holds 6,228 characters of readable text, is in the sitemap, and already has six
inbound links from other docs pages. It stays in the sitemap unchanged.

## 1. Status and redirects

All 536 `/education/aramaic/*` lesson URLs were fetched (HTTP GET, browser UA,
six at a time). **536/536 returned 200 with zero redirects and the final URL
identical to the requested URL.** Three requests hit a transient read timeout
on the first pass and were retried individually: all three then returned 200
in under 1.1 s. That is a cold dynamic render, not a redirect or a block.

The section's own URL behaviour, checked separately:

| Request | Result |
| --- | --- |
| `/education/aramaic/` | 308 → `/education/aramaic` (sitemap URL does not use the slash) |
| `https://veritasapp.au/education/aramaic/alphabet` | 308 → `https://www.veritasapp.au/...` |
| `/education` | **404** before this change — the section had no index (fixed below) |
| `/Education/aramaic` | 200, canonical `/education/aramaic` (case variant, not advertised) |

None of the sitemap URLs pays a redirect. The trailing-slash and apex hops are
one hop each and only affect unadvertised spellings.

## 2. Indexability

For every fetched page:

- **`<meta name="robots">`: absent.** No `noindex`, `nofollow` or any directive.
- **`X-Robots-Tag`: absent** in the response headers.
- **`rel=canonical`: exact self-reference**, absolute, `https`, `www`, no
  trailing slash, no query string. The `/education/**` canonical bug recorded
  in `docs/audits/2026-11-21-indexation-diagnosis.md` §3 is fixed in production;
  this sweep confirms it on the aramaic family.
- Sitemap presence: **536/536** lesson URLs are `<loc>` entries in the served
  sitemap (which currently carries 18,793 entries, including the 1,189
  `/read/**` chapter pages).

There is therefore no canonical, robots, or redirect explanation for N/A.

## 3. Content without JavaScript

The lesson body is server-rendered. A no-JS fetch contains the title, aim,
step bodies, letter/word tables, checks, breadcrumb, chapter list and previous/
next navigation. Readable text after stripping tags and scripts (includes site
chrome): **1,856–2,902 characters** across the sample, median about 2,400. The
course home is ~2,336 characters of visible text around its links. Nothing in
this family is a client-side shell.

Sampled rows (all 200, 0 redirects, self-canonical, no robots, in sitemap):

| URL | Readable HTML text (chars) |
| --- | ---: |
| `/education/aramaic` | 2,336 |
| `/education/aramaic/alphabet` | 1,856 |
| `/education/aramaic/sounds` | 2,835 |
| `/education/aramaic/words` | 2,902 |
| `/education/aramaic/a-little-horn` | 2,405 |
| `/education/aramaic/ezra-whether-for-death` | 2,556 |
| `/education/aramaic/syn-we-have-no-need` | 2,236 |
| `/education/aramaic/syn-more3-ezra-4-14` | 2,255 |
| `/education/aramaic/exe-more-blessed-their-god` | 2,132 |
| `/education/aramaic/exe-more3-daniel-5-19` | 2,570 |
| `/education/aramaic/cor-more-daniel-2-31` | 2,733 |
| `/education/aramaic/cor-more4-daniel-3-31` | 2,791 |
| `/education/aramaic/wb-more-2-30` | 2,171 |
| `/education/aramaic/wb-more2-daniel-6-29` | 2,380 |
| `/docs/augustine-chat` | 6,228 |

Sample spans the six aramaic stages (reader, syntax, exegesis, corpus, research,
workbench) and the first-to-last positions in the sitemap list, so the result is
not a front-of-course artifact.

## 4. Inbound internal links before the fix

Crawled the five course homes and each course's six `?stage=` server views
(they are real server-rendered pages whose canonical collapses to the course
home), counted distinct `/education/<course>/<lesson>` anchors, and compared
against the lessons each course advertises in the sitemap.

| Course | Lessons | Linked from plain course home | Union including every `?stage=` view | **Zero inbound** |
| --- | ---: | ---: | ---: | ---: |
| Greek | 914 | 74 | 140 | **774** |
| Hebrew | 727 | 89 | 190 | **537** |
| Aramaic | 536 | **12** | 63 | **473** |
| Latin | 919 | 74 | 219 | **700** |

Distribution of listing-page links per lesson:

| Course | 0 links | 1 link | 2+ links |
| --- | ---: | ---: | ---: |
| Greek | 774 | 66 | 74 |
| Hebrew | 537 | 101 | 89 |
| Aramaic | 473 | 51 | 12 |
| Latin | 700 | 145 | 74 |

Two mechanisms produced this:

1. The course home rendered chapters only for the **selected** stage (`?stage=`
   selects it), so five of six stages' chapter rows never appeared in the
   default HTML.
2. Even inside the selected stage, each chapter linked **only its first
   lesson**. A chapter of eight scenes exposed one URL.

So 2,484 of the 3,096 lessons (80%) were sitemap-only. For aramaic that is
473/536 = **88%**. This is the finding that explains an N/A column that does
not move.

## 5. What changed

Bounded, additive changes inside the education section only.

### Course homes now enumerate their whole corpus

`components/language-course/course-home.tsx` renders every stage and, within
each stage, every chapter and **every lesson in that chapter** as a real
`<a href>` in the server HTML. Non-selected stages stay collapsed visually via
`<details>`; the anchors are still in the document, so crawlability does not
depend on JavaScript or on a click.

Measured by rendering the real component:

| Course | Lesson links on the course home before | After |
| --- | ---: | ---: |
| Greek | 74 | **914 of 914** |
| Hebrew | 89 | **727 of 727** |
| Aramaic | 12 | **536 of 536** |
| Latin | 74 | **919 of 919** |

Zero-inbound lessons after the change: **0 of 3,096** (every lesson appears on
its own course home). The old `?stage=` views remain, canonicalise to the course
home, and are now redundant for discovery rather than the only path.

### `/education` is a real index again

`app/education/page.tsx` is new. `/education` answered **404** before; the only
way into the courses was the header dropdown. The page lists all four language
courses with lesson/stage counts and links to each course home, plus the
Systematic Theology course. That gives the section a crawlable parent:
`/education` → course home → every lesson.

### Lessons link to their chapter passage

`components/language-course/passage-link.ts` parses the lesson's existing
`passage.reference` and resolves the book through
`resolvePassageBook`/`passagePath`; `LessonView` renders
`Read Daniel 2 with the interlinear →` to `/read/daniel/2`. This is the new
chapter address added in `docs/audits/2026-11-21-chapter-pages.md`, so the
eleven chapters the aramaic lessons cite (Daniel 2–7, Ezra 4–7, Jeremiah 10)
are now linked from lesson text as well as from the sitemap. Unparseable
references and
out-of-canon chapters return no link rather than a 404. Lexicon cross-links were
already present where a lesson discusses a word (for example
`/lexicon/H1934?language=aramaic` in the aramaic steps) and were not duplicated.

### Sitemap: one URL added

`/education` is added to `STATIC_ROUTES` so the new index is advertised:
**18,793 → 18,794** URLs on the next regeneration (`revalidate = 86400`). No
URL was removed. `/docs/augustine-chat` stays.

### Tests

`tests/language-courses/education-links.test.ts` (9 tests) renders the real
`CourseHome` for all four courses and asserts every advertised lesson has an
`<a href>`, renders the new index and asserts it links every course home,
pins `/education` in the sitemap sources, and covers the passage-link resolver
(including the Song of Solomon spelling and out-of-canon rejection).

Baseline in this tree: 218 files / 3,162 tests passing, `tsc --noEmit` clean.
That is the stated 216/3,132 baseline plus the concurrent worker's 21
verification tests (committed separately as `4c99a20`) and the 9 tests here.
No verification file was touched by this change.

## 6. `/docs/augustine-chat`

| Check | Result |
| --- | --- |
| HTTP | 200, zero redirects |
| Canonical | `https://www.veritasapp.au/docs/augustine-chat` (self) |
| `<meta name="robots">` | absent |
| `X-Robots-Tag` | absent |
| Sitemap | present |
| Readable text | 6,228 chars |
| Inbound links | `/documentation` plus five other docs pages |
| One of the two `noindex` guides? | **No** — those are `/docs/comparative-theology` and `/docs/theological-debate` |

**Verdict: keep it, unchanged.** It is a real 6,000-character guide, not a stub
or a planned-feature note, and it does not share the `noindex` pattern of the
two pages that were removed from the sitemap. Its N/A is the same crawl-demand
symptom as the lessons, not a metadata contradiction.

## 7. What actually moves "N/A"

Internal links shorten the path between a page Google already trusts and a page
it has never fetched, and the change above removes the 88% orphan rate in the
education section. They are the structural fix, but they **do not force a
crawl**: Google decides when, and a new link on a young domain can take weeks to
translate into a fetch.

The reliable lever for the handful of URLs that matter most is **URL Inspection
→ Request indexing** in Search Console, a few at a time. Use it on the course
homes and the most substantive lessons first, then let the new listing links
carry the rest. Do not add fake `lastmod` values or duplicate routes to try to
force recrawl; neither changes the demand signal that produced N/A.

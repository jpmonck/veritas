# Logos and Veritas: what the incumbent has, what Veritas has, and where the free corpus can win

**Prepared 2026-11-27.** This is a documentary comparison, not a hands-on review: I did not buy or
install Logos, so I make no claims about its speed, UX or reliability. Logos statements are from
Logos-operated pages (`logos.com`, `support.logos.com`, `community.logos.com`) accessed that day,
or are marked **unverified**. Veritas statements were checked in the repository or against the live
database (Supabase project `quxkresmbyfgfzaemadj`).

## The short version

- Logos is a licensed-library business with deep desktop tools: 2,270+ volumes in its top library,
  $244.99–$2,099.99 libraries, and a monthly subscription (Pro $12.50) rising on 7 December 2026.
- Veritas is a free, server-rendered corpus: 29,155 sitemap URLs, 441,652 linked tokens, 31,237
  cached rows with a verification report, five lexicons and 79 public-domain historical works.
- Veritas is genuinely behind on reverse interlinears, morphology/clause search, apparatus,
  text-anchored notes, reading plans and library breadth.
- Veritas can win on a different axis: making a *word* and a *claim* addressable and checkable in
  public. Logos cannot copy that without changing what it sells.

## Method

Logos facts are tagged and listed at the end. The 2026 Diamond page lists 2,270+ volumes from 222
publishers; I could not verify a current 100,000+ resource count, so I do not use one. I found no
public corpus API at Logos, but absence of evidence is not proof, so that claim is "not found".
Veritas was measured on 2026-11-27 with read-only `execute_sql` and `curl` against production.

## What Logos is, by area

**Library and formats.** A package is a theological library plus a feature set. Libraries are
one-time and the books remain yours; feature sets are subscription `[L1]`. The 2026 libraries are
Silver (220+ books, $244.99), Gold (more than triple Silver, $594.99), Platinum (1,140+, $1,049.99) and Diamond
(2,270+ volumes, 222 publishers, $2,099.99) `[L11]`; subscriptions include 250+–600+ books and AI
credits `[L3]`. A resource cannot be shared with a group member who does not own it `[L1]`.

**Original languages.** Reverse interlinears (RI), morph-tagged texts and RI-enabled translations
`[L5]`; Morph Search `[L6]`; Bible Word Study with lemma, Septuagint translation, root, senses,
clause participants, preposition use, phrases and case frames `[L7]`; Exegetical Guide with
variants, grammars, constructions and visualizations `[L8]`; Clause Search by grammatical or
semantic role, gated to Max and above `[L4]`. Apparatuses are licensed: NA28 with apparatus $99.99;
NA28 + BHS *mit Apparat* $172.99 `[L11]`.

**Search.** `lemma.g:ἀγαπάω@VF`, `@`/`morph.g:` morphology, boolean/proximity (`BEFORE`, `AFTER`,
`WITHIN`), `EQUALS`/`NOT EQUALS` for RI same-location matches `[L5]`. The current help page
documents neither `~`/`~~` as morphology/lemma operators nor `ANDEQ`, so I did not repeat them.
Morph, Clause and Syntax Search are distinct `[L5]`; Smart Search is AI over the library, metered by credits `[L3]`.

**Tools.** Factbook: 20,000+ pages on people, places, events and concepts `[L11]`. Bible Browser is
a faceted, online-only text browser; Concordance (Pro/Max, online-only), Advanced Timeline and
Atlas are separate tools, Atlas online-only `[L10]`. Sentence Diagramming is desktop-only `[L10]`.
Lexham Cultural Ontology supplies 1,000+ concepts across 80,000 tags `[L11]`.

**Workflows and notes.** Notes, Highlights, Reading Plans, Prayer Lists, Passage Lists, Canvases
and Sermon documents `[L1][L9][L10]`. Reading Plans work on all platforms; creation is desktop/tablet
`[L10][L12]`. Sermon Builder produces a manuscript, slides, handouts and questions in Pro and above
`[L10]`. Personal Books import `.docx` and are desktop-only `[L10]`. Community documents can be
shared with groups or publicly `[L9]`.

**Platforms and price.** Desktop is full; mobile and web are partial `[L12]`. RI is partial on
mobile/web; Sentence Diagramming, Morph Query and several document types are unavailable `[L12]`.
Mobile streams the library and supports offline reading, but full search, Passage Guide and Bible
Word Study need a connection `[L12]`. Desktop offline is reduced; monthly subscribers must log in
monthly `[L12]`. The page displays Pro at $12.50/mo; Premium and Max did not render a static price, so I
quote only Pro. Most subscribers see Premium +$1.00, Pro +$1.50, Max +$2.00 a month from 7 December 2026 `[L2][L13]`.

## What Veritas actually has, measured

| Fact | Measurement | Where |
| --- | ---: | --- |
| Cached AIV rows | 31,289 rows; 31,255 distinct references; 52 with no report | `cached_translations` |
| Grades | verified 13,535; partial 17,321; contradicted 317; unverified 64; no report 52 | `metadata.verification` |
| Claim ledger | 327,998 category checks: 309,467 matched (94.3%), 23,793 unresolved; plus 275,541 unverifiable claims | ledger sums |
| Greek | 142,096 tokens; 7,958 verses; 27 books; NA 141,890, TR 206 | `greek_occurrences` |
| Hebrew/Aramaic | 305,507 word rows; 23,213 verses; 39 books; 5,951 with no `hebrew_word_id` | `hebrew_occurrences` |
| Hebrew morphemes | 125,932 rows covering 60,675 occurrences | `hebrew_occurrence_morphemes` |
| Lexicon | 5 works, 40,678 reference entries; 14,362 word pages (8,723 H, 5,599 G, 40 L) | `lexicon_reference_entries` |
| Linked tokens | 441,652 | `lexicon_corpus_tokens` |
| Historical | 79 works, 42 authors, 10,440 rows, 10,278 section paths; all public domain | `historical_texts` |
| Historical refs | 2,258 rows carry 9,101 `passage_references` | `historical_texts` |
| Sitemap | 29,155 `<loc>` served by production | live `curl` |

Two corrections. First, 60,675 is the Hebrew occurrence count *covered by morpheme rows*, not the
total (305,507 word rows). Second, `cached_translations` is stored study prose, not published
translations; the edition picker fetches those upstream. Of 15 edition codes, NIV/NLT need API.Bible
keys, ESV needs its own key or falls back to a per-verse provider, AIV needs a model key, NRSVue is unavailable,
and NASB/CSB read WEB (`lib/bible/versions.ts`, `app/api/bible/verse/route.ts`, `edition-availability.ts`).

## Where Veritas is plainly behind

- **No reverse interlinear.** The reader shows a source line with gloss and morphology per token
  (`components/source-language-line.tsx`), but no stored alignment between a published English edition and
  the source tokens: it cannot answer "how did the ESV render this Hebrew word?"
- **No reader-facing morphological search.** Codes are stored and used by the verifier and phrase
  search (`lib/services/phrase-search.ts`), but no UI or route accepts a morphology query.
- **No clause, syntax or discourse search.** `greek_occurrences.syntax_role` 0 of 142,096;
  `hebrew_occurrences.discourse_function` 0 of 305,507; `syntax_role` 40; BHSA clause and phrase
  arrays empty. `lib/services/bhsa-discourse-service.ts` reads columns with no data.
- **No apparatus or manuscripts.** `manuscript_variants` is empty on every Greek and Hebrew row.
  `lib/services/manuscript-analysis.ts` has no route or UI and calls a vision model; not an apparatus.
- **No text-anchored notes, highlights or reading plans.** `/word-study` stores word-level notes with
  Markdown/JSON export (`word_study_entries`, 1 row); `community_annotations` is a passage-keyed
  community table with 0 rows, not a reader note layer; `personal_lexicon_entries` (gloss overlay)
  is 0. The only "plan" is a cron daily-devotional passage
  (`app/api/cron/daily-devotional/reading-plan.ts`).
- **No Factbook, faceted Bible Browser or standalone concordance; no curated Timeline.** Word pages
  list occurrences, but `biblical_events` 0, `biblical_places` 59, `historical_boundaries` 13,
  `cultural_concept_mappings` 0, `cross_references` 619; the map is thin and the timeline is model-generated.
- **No modern commentary library, full modern translation corpus, offline mode or native app.** 79
  public-domain works, including Calvin's *Psalms*, but no verse-keyed commentary reader.
  `biblical_texts` holds 118 ESV rows (33 books, 96 chapters); editions are otherwise fetched
  upstream. `public/` has only images; no service worker, manifest or native package.

## Three things the brief undersells

1. **A public read-only API exists.** `/api/lexicon`, `/api/bible/verse` and
   `/api/research/lexical-cross-references` are public by design (`proxy.ts`); the lexical route
   has explicit `ok`/`no_cross_references`/`occurrence_not_linked`/`occurrence_not_found` statuses,
   capped results and canonical ordering (`lib/services/lexical-cross-references.ts`).
2. **The statistics are more than a lexicon.** `/lexicon/analysis` publishes NPMI clusters,
   concentration outliers and collocations over 441,652 linked tokens
   (`components/lexicon-corpus-analysis.tsx`); I found no equivalent in Logos' primary pages.
3. **Phrase search and word notes are shipped.** `lib/services/phrase-search.ts` searches
   consecutive source tokens with transliteration and gloss handling; `/word-study` stores private
   notes with export. The notes table is barely used (`word_study_entries`: 1 row), so capability, not traction.

## Where Veritas can leapfrog

The incumbents' weakness is not data. It is that their data is licensed, their prose is authored,
and their pages are gated. Veritas' assets are structurally different: machine-checked prose,
occurrence-level identifiers, public-domain sectioned texts and public URLs. These moves are ranked
by value × feasibility, ties broken by how much they distinguish Veritas from Logos.

### 1. Address the occurrence, not just the chapter (value 5, feasibility 5)

**What.** Give every stored token a canonical address (`/read/genesis/1#w3` or `/occurrence/{id}`)
showing form, lemma, Strong's number, morphology, Greek text base, context, attestations, lexicon
links and verses that use the word, plus "copy link". **Why Logos cannot copy it cheaply.** A Logos link
does not give a non-owner the text; its FAQ says each member must own a copy `[L1]`, so a shared link
cannot substitute for a licence. **Data and work.** The 142,096 Greek and
305,507 Hebrew rows already carry `id`, a word index (`position`/`word_index`), `form`,
`morphological_code`, `strongs_number`/`hebrew_word_id` and `context_window`; this needs a route,
canonical metadata, fragment handling and URL-stability tests, no schema change. **How a reader
notices.** Click a word, copy the link, send it; it opens that word's card, and a footnote can cite it.

### 2. Make the verification ledger a public document (value 5, feasibility 4)

**What.** A canonical `/verify/{reference}` page and JSON for every cached row: grade, claim
classes, checked/matched/unresolved counts, annotations, verifier version, oracle rows, and a "what
this does not check" section, linked from the chapter marker. **Why Logos cannot copy it cheaply.**
Logos sells authored content whose trust signal is publisher provenance; I found no public oracle of
tagged occurrences against which it grades its own sentences, and per-sentence checks would be an
architecture change, not a feature. **Data and work.** 31,237 reports, 327,998 checked and 309,467
matched category checks, annotations, `verifierVersion` and `oracleRows` already sit in
`metadata.verification` (`lib/verification/index.ts`, live `aiv-22`); this needs a read-only route
plus JSON. **How a reader notices.** A partial verse shows `~`; clicking opens e.g. "15 checks, 1
unresolved; this is what was not checked", and a teacher can link the ledger beside the verse.

### 3. Document and version the public corpus API (value 4, feasibility 5)

**What.** Publish `/api/v1/...` for lexicon entries, occurrences, lexical cross-references,
historical sections and verification ledgers, with OpenAPI, examples, stable status semantics,
rate-limit documentation and a data-use page. **Why Logos cannot copy it cheaply.** Its corpus is
licensed per user, so a public query API would undermine the licence model; its public tools are
widgets and sermon pages, not corpus services. **Data and work.** Three read routes exist (`/api/lexicon`,
`/api/bible/verse`, the lexical route); occurrences, historical sections and ledgers need new ones.
`lib/services/lexical-cross-references.ts` already has bounded results, explicit "not found" versus
"not linked", ranking and caching; work is versioning, documentation and terms. Do not expose
upstream licensed translation text: restrict the API to source-language tokens, public-domain
historical text and Veritas-generated data. **How a reader notices.** A developer builds a lesson or
fact-checker against a stable endpoint; a student cites a URL that returns JSON.

### 4. Build the historical citation graph (value 4, feasibility 3)

**What.** Link each historical section to the Scripture it cites and each verse to the works that
cite it: "cited by" on the chapter page, "cites Scripture" on the section page, with citation
export. **Why Logos cannot copy it cheaply.** Logos' Exegetical Guide draws on ancient literature
`[L8]`, but those resources are licensed and gated; it cannot make a section publicly linkable to
a stranger without breaking the licence, while Veritas' texts are public domain and already
sectioned. **Data and work.** 10,440 rows carry `full_text`, `source`, `source_url`, `translator`,
`public_domain` and `content_sha256`; 2,258 rows already carry 9,101 `passage_references`. It needs
normalised references, a join table, extraction for the other 78% of sections and two panels;
extraction quality control is the hard part. **How a reader notices.** Reading Genesis 1, a "cited
by" panel lists Calvin's *Genesis* commentary and Augustine's *Confessions* with exact section links.

### 5. Publish the corpus's receipts and distributions (value 3, feasibility 4)

**What.** Per-source provenance pages (edition, translator, source URL, licence, extractor, row
count, last import, checksum, public-domain rationale) and per-lemma distribution pages
(collocations, concentration outliers, NPMI clusters, compare-two-words, method note). **Why Logos
cannot copy it cheaply.** Its library is licensed, so it can publish publisher metadata but not a
reproducible edition/checksum trail. Its Bible Word Study is resource-driven (translation ring,
senses, example uses, case frames); I found no corpus-wide NPMI or concentration publication in its
primary pages, and I found no way to export its token table for recomputation. **Data and work.** Provenance
fields and `import_key` are in `historical_texts`; the statistics are served by
`lexicon_collocations`, `lexicon_concentration`, `lexicon_concentration_outliers`,
`lexicon_cluster_seeds`, `lexicon_cooccurrence_matrix` and the materialised `lexicon_word_verses`.
Generate provenance pages from DB and repo, expose analysis on entry pages, refresh the view after
imports. **How a reader notices.** A work page says which edition it is, where it came from and how
to verify it; a word page says "co-occurs with X in 12 verses, NPMI 0.41" and "83% of its tokens are
in Ezekiel", with the threshold stated.

| Rank | Move | Value | Feasibility | Why it matters |
| ---: | --- | ---: | ---: | --- |
| 1 | Occurrence permalinks | 5 | 5 | Turns the corpus into a citable unit; no new data |
| 2 | Public verification ledger | 5 | 4 | Category difference: machine-checked prose, linkable |
| 3 | Versioned public API | 4 | 5 | Makes the corpus usable outside the site |
| 4 | Historical citation graph | 4 | 3 | Unique public-domain content; references are partial |
| 5 | Receipts and distributions | 3 | 4 | Cheap trust and a different Word Study |

## What not to do

- **Do not build clause or syntax search yet.** 0 Greek `syntax_role`, 0 Hebrew
  `discourse_function`, 40 Hebrew `syntax_role`, empty BHSA arrays. A treebank means a new schema
  and a query engine for too little gain over lemma/morphology search today.
- **Do not acquire NA28/BHS apparatus, modern translations, modern commentaries or Lexham datasets.**
  They are licensed (NA28 apparatus $99.99; BHS bundle $172.99 `[L11]`) and would break the
  public-domain model. Kill these. Do not scrape Logos or mirror a purchased library.
- **Do not compete on library size or build an offline desktop client.** A licensed catalogue of
  that breadth is a 30-year acquisition business; Logos' desktop is the moat, not the gap, while a
  Veritas URL works anywhere with no install.

## The one next move

**Make the occurrence the addressable unit, and let the existing ledger hang off it.** Add
`/read/{book}/{chapter}#w{index}` (or `/occurrence/{id}`) with a copy-link control, then link the
verse's verification report from the same anchor. Token IDs, word indices, the ledger and the
in-page anchor logic exist. Success is a shared link that opens the exact word with its card open,
and a citation that points at a word rather than a chapter — a primitive Logos cannot match without
breaking its licences.

## Sources

**Logos (accessed 2026-11-27).**
`[L1]` https://www.logos.com/faq — packages, ownership, platforms, offline limits, sharing.
`[L2]` https://www.logos.com/logos-explore-pricing — Pro $12.50/mo. `[L3]` https://support.logos.com/hc/en-us/articles/21081346488205-What-s-included-in-Logos-subscriptions — 250+–600+ books, AI credits, Smart Search.
`[L4]` https://support.logos.com/hc/en-us/articles/360017524912-Search-Original-Language-Structures-with-Clause-Search — Clause Search. `[L5]` https://community.logos.com/wiki/logos-user-wiki/search-help/new-search-help/ — morph syntax, `EQUALS`, proximity (community wiki).
`[L6]` https://support.logos.com/hc/en-us/articles/360017524952-Morph-Search — Morph Search. `[L7]` https://support.logos.com/hc/en-us/articles/360016688811-Studying-Words-Using-the-Bible-Word-Study-Guide — Word Study.
`[L8]` https://support.logos.com/hc/en-us/articles/360016462852-Study-a-Passage-with-the-Exegetical-Guide — Exegetical Guide.
`[L9]` Documents — https://support.logos.com/hc/en-us/articles/360018349331-Working-with-Logos-Documents (Prayer Lists, Passage Lists, Canvases), https://support.logos.com/hc/en-us/articles/360016747271-Organize-Your-Prayers-with-Prayer-Lists (Prayer Lists), https://support.logos.com/hc/en-us/articles/360016747311-How-to-Create-and-Use-a-Passage-List (Passage Lists), https://support.logos.com/hc/en-us/articles/18364899150989-How-can-I-share-a-Logos-document (sharing).
`[L10]` Tool help — https://support.logos.com/hc/en-us/articles/360016187991-How-to-Use-the-Bible-Browser (Browser), https://support.logos.com/hc/en-us/articles/360015929112-Concordance-Tool (Concordance), https://support.logos.com/hc/en-us/articles/360015929052-Advanced-Timeline (Timeline), https://support.logos.com/hc/en-us/articles/360015929072-Atlas (Atlas), https://support.logos.com/hc/en-us/articles/360017978492-Using-Sentence-Diagrams-to-Help-Understand-the-Biblical-Text (diagramming), https://support.logos.com/hc/en-us/articles/360015926452-How-Do-I-Add-and-Manage-Personal-Books (personal books), https://support.logos.com/hc/en-us/articles/360016525132-Work-Through-Your-Books-with-Reading-Plans (reading plans), https://support.logos.com/hc/en-us/articles/360016747391-Writing-Sermons-Using-Sermon-Builder (Sermon Builder).
`[L11]` Product pages — https://www.logos.com/product/420424/2026-silver-library, https://www.logos.com/product/420425/2026-gold-library, https://www.logos.com/product/420426/2026-platinum-library, https://www.logos.com/product/420427/2026-diamond-library (2,270+ volumes, 222 publishers), https://www.logos.com/product/29980/nestle-aland-greek-new-testament-28th-edition-with-critical-apparatus, https://www.logos.com/product/231268/nestle-aland-28-and-biblia-hebraica-stuttgartensia-mit-apparat, https://www.logos.com/product/175509/factbook-collection, https://www.logos.com/product/182776/lexham-cultural-ontology-dataset.
`[L12]` https://support.logos.com/hc/en-us/articles/9785956686349-Logos-Platform-Comparison and https://support.logos.com/hc/en-us/articles/31380627570957-Which-Logos-features-require-an-online-connection — platform limits.
`[L13]` https://community.logos.com/forums/topic/239417-subscription-prices-are-changing-december-7-faq/ — 7 December 2026 increase (community post).

**Veritas (accessed 2026-11-27).** `AGENTS.md`; `execute_sql` on `quxkresmbyfgfzaemadj`;
`lib/verification/`; `components/chapter-verification.tsx`; `lib/services/chapter-passage.ts`,
`components/source-language-line.tsx`; `lib/services/phrase-search.ts`;
`lib/services/lexical-cross-references.ts`; `lib/bible/versions.ts`,
`lib/bible/edition-availability.ts`; `app/lexicon/entry-view.tsx`,
`components/lexicon-corpus-analysis.tsx`; `app/scholar/historical-texts/page.tsx`;
`app/word-study/page.tsx`; `proxy.ts`; `tests/seo/sitemap.test.ts`; live `curl` of the sitemap.

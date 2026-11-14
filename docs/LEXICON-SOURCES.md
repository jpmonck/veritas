# Lexicon reference works and corpus statistics

This is the provenance record for the two additions on `/lexicon/[strongs]`:
attested reference entries imported from published lexica, and occurrence
statistics computed from Veritas's own corpus.

The governing rule is: **no generated scholarship**. An entry body is the
source's text; a statistic is a count of rows. Nothing on the page is a model's
paraphrase of a lexicon, and no etymology or semantic range is inferred.

## What was verified, and what was decided

Licences were read from the source's own file header or repository, not assumed.

| Source | Covers | Licence (verified) | Bulk data? | Decision |
| --- | --- | --- | --- | --- |
| **TBESH** — Translators Brief lexicon of Extended Strongs for Hebrew (STEPBible.org / Tyndale House Cambridge) | Hebrew and biblical Aramaic, keyed by Extended Strong's | CC BY 4.0, stated in the file header. Senses derive from Abridged BDB (1906, public domain). | Yes, TSV on GitHub | **Import** (`tbesh`, 10,258 entries over 8,181 numbers) |
| **TBESG** — Translators Brief lexicon of Extended Strongs for Greek | Greek New Testament, keyed by Extended Strong's | CC BY 4.0, stated in the file header. Senses derive from Abbott-Smith (1922, public domain). | Yes, TSV on GitHub | **Import** (`tbesg`, 5,784 entries over 5,598 numbers) |
| **Strong's Hebrew and Chaldee Dictionary** (1890) | Hebrew and Aramaic, original Strong's numbers | Public domain work. OpenScriptures publishes the machine-readable transcription and asserts no separate licence file. | Yes, XML on GitHub | **Import** (`strongs-h`, 8,674 entries) |
| **TFLSJ** — LSJ, formatted by STEPBible | Classical Greek | CC BY 4.0 per STEPBible; the 1940 LSJ text is public domain. Perseus's digital edition adds its own terms. | Yes, 23 MB TSV | **Reject for import** — keys numbers this corpus does not carry; would add unreachable rows. Listed on `/credits`. |
| **Jastrow**, Dictionary of the Targumim (1903) | Talmudic and Targumic Aramaic | Public domain text; UniquePixels digitisation is MIT. | Yes, JSON | **Reject for import** — no Strong's keys, and 387 matched headwords have more than one Jastrow entry. Automatic joining would risk attaching the wrong sense. Listed on `/credits`. |
| **BDB** full XML (OpenScriptures) | Hebrew | Public domain (1906) | Yes | **Not imported here.** TBESH already supplies the Abridged BDB senses keyed directly to Strong's; the full XML is organised by three-letter root and needs index resolution. A parallel change later imported an unabridged BDB transcription (see below), and the page renders it because the register now has entries. |
| **Gesenius** (Tregelles, 1846) | Hebrew and Chaldee | Public domain | OCR only | **Not imported by this workstream.** No reliable Strong's alignment; joining it automatically would require editorial judgement. A parallel change attached it by exact folded-headword match only (see below); its consonantal-only matches were withdrawn on 2026-11-14. |
| **Thayer** (1889) | Greek New Testament | Public domain | Yes | **Reject** — superseded by Abbott-Smith (already imported via TBESG); importing both would duplicate senses under a second name. |
| **Sefaria, Perseus, Logeion, CAL** | Various | Terms vary per collection; some forbid bulk caching | API/link | **Link only**. No text stored. |

### The TBESH/TBESG caveat, recorded rather than hidden

The TBESH header asks that permission be sought from Online Bible before the
Abridged BDB definitions are applied in a project, while the same header grants
CC BY 4.0 and explicitly permits inclusion in software. The underlying BDB
(1906) is public domain. The request is recorded in `lexicon_sources.notes` and
shown under the TBESH attribution on the word page and on `/credits`, so a
reader can see the provenance and the publisher's request rather than having it
silently resolved.

## Schema

Migration: `supabase/migrations/20261114100000_lexicon_reference_works.sql`
(plus `20261114101500_lexicon_corpus_summary_forms.sql` and
`20261114103000_lexicon_summary_form_cleanup.sql`).

- `lexicon_sources` — one row per work: `id`, `title`, `short_title`, `author`,
  `year`, `covers`, `licence`, `licence_url`, `attribution`, `source_url`,
  `notes`.
- `lexicon_reference_entries` — one row per source *entry*, not one row per
  Strong's number. `(source_id, strongs_number, source_order)` is unique, so a
  number can carry several senses from one work (TBESH's `H7225G`/`H7225H`) and
  several works without flattening them. `body_raw` is the imported text;
  `body_text` is the same text with citation markup unwrapped and line breaks
  preserved; `entry_ref` is the source's own entry label; `content_hash` and
  `import_run` make re-imports auditable.
- Both tables have RLS enabled with a public `select` policy and no write
  policy; only the service role (the import script) writes.

## Import

```bash
node_modules/.bin/tsx scripts/import-lexicon-references.ts          # dry run
node_modules/.bin/tsx scripts/import-lexicon-references.ts --apply  # write
```

The script downloads the three sources into `data/lexicon-sources/` (gitignored),
parses their own columns, and keeps only numbers present in `hebrew_words`,
`aramaic_words` or `greek_words` — the numbers the app can actually serve. It
upserts on `(source_id, strongs_number, source_order)`, stamps every row with a
fresh `import_run` UUID, and then deletes rows of that source still carrying an
older run id. Re-running on unchanged files changes no visible data.

Verified counts after the run:

| source | rows | distinct numbers |
| --- | --- | --- |
| `tbesh` | 10,258 | 8,181 |
| `tbesg` | 5,784 | 5,598 |
| `strongs-h` | 8,674 | 8,674 |

Audit:

```sql
select source_id, count(*), count(distinct strongs_number)
from public.lexicon_reference_entries
group by 1 order by 1;
```

## Statistics: the view and the function

`public.lexicon_corpus_tokens` is one row per stored token that resolves to a
Strong's number:

- Hebrew and Aramaic both live in `hebrew_occurrences`; the number comes from
  `hebrew_words`. Language comes from the token's morphology prefix, the same
  rule as `lib/bible/token-language.ts` (`H` Hebrew, `A` Aramaic). It is not
  inferred from the book or the number.
- `aramaic_occurrences` is deliberately not unioned. Every positioned row there
  has a twin in `hebrew_occurrences` at the same reference (verified 2026-11-14),
  so unioning would double-count Aramaic tokens.
- Greek rows join `greek_words` and carry `text_base` (`na` critical text, `tr`
  Textus-Receptus-only).
- Tokens with no `hebrew_word_id` are excluded. That is 5,951 rows: 5,854 fused
  H-coded forms and 97 A-coded bound morphemes. Attributing a fused form to one
  of its parts would double-count the token and invent an alignment the source
  does not make.

`public.lexicon_corpus_summary(strongs)` aggregates that view: total tokens,
total verses, language split, critical vs TR-only, book counts, top stored forms
and the earliest place in each book. The page prints the exact statement in its
audit disclosure. The UI performs no arithmetic beyond formatting.

To audit any number shown:

```sql
select language, book, chapter, verse, form
from public.lexicon_corpus_tokens
where strongs_number = 'H7225';

select public.lexicon_corpus_summary('H7225');
```

Known values used in tests: H7225 = 51 tokens / 49 verses, all Hebrew;
G3056 = 332 tokens / 318 verses, all Greek, no TR-only tokens. Daniel 2:4
classifies H4428 as Hebrew and H4430 as Aramaic in the same verse.

## Deliberately not claimed

- **Per-edition word renderings.** Veritas stores source words and English
  verses in separate layers and has no word-level translation alignment. The
  page lists the editions `BIBLE_EDITIONS` serves (and the NASB/CSB → WEB
  substitution) but does not claim how any edition renders the word.
- **Etymology and cognates.** Nothing is inferred. Strong's derivation notes are
  shown only as "Strong's own", attributed; TBESH senses are shown as TBESH's.
- **A number with no imported entry.** The section says so and stays empty.
- **A number with no linked token.** The statistics section says the count is
  zero and explains the bound-form exclusion.

## Sources added by a parallel change

A concurrent workstream registered and then populated two further works:
`bdb` (Brown-Driver-Briggs unabridged, Eliran Wong transcription) and
`gesenius` (Tregelles translation, yesudas dataset). This import did not add
them, but the page renders any registered source that has entries, so they now
appear with their own attribution, licence and entry labels — no code change was
needed, and no text of theirs was hand-entered.

Gesenius is **headword-exact only** (5,329 entries). The concurrent import also
attached 1,365 entries on a "unique consonantal" match; a 2026-11-14 audit found
it attaching different lexemes (H5083 "gift" to נָדַן "sheath", H3070 Jireh to
יִרְאָה "fear") and reusing one headword across numbers Strong's distinguishes
(בֹּר under H1247–H1253). Those rows were removed and the rule was deleted from
`alignGesenius`; every printed entry now says "Attached by headword-exact".
Presentation order is
`bdb`, `tbesh`, `gesenius`, `tbesg`, `strongs-h`: full works before the
abridgements and compendia derived from them. A source the order list does not
name still renders, after the known ones, so a new import cannot be hidden.

`lexicon_sources` can also hold a row for a work whose import has not run. The
credits page separates those into "Registered, awaiting import" and no entry
from them is shown on a word page.


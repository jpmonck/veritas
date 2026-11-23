# Translator provenance and legacy residue, 2026-11-23

**Scope:** `app/scholar/historical-texts/**`, `components/library/historical-section-view.tsx`,
`lib/historical/provenance.ts` (new), `lib/library/catalog.ts`, `scripts/lib/ccel/catalog.ts`,
and the `public.historical_texts` metadata column `translator`.

**Rules observed:** `POSTGRES_URL` in `.env.local` is stale (`28P01`) and was not used; every
database read and write went through the Supabase MCP `execute_sql` / `apply_migration`
against project `quxkresmbyfgfzaemadj`. No model, translation, embedding or verifier call was
made. `full_text`, `prose_length`, `content_sha256` and every prose column were untouched.

---

## 1. The defect

The work page printed `Translator: {index.translator}`, and `data.ts` defaulted the column to
`not stated in source`. The live City of God page therefore printed

```
Translator: not stated in source
Project Gutenberg eBook #45305 (Marcus Dods translation, Volume II)
```

— a page contradicting itself in the two lines that exist to establish provenance.

Census before the fix (read-only, `historical_texts` grouped by author/work):

| Work | Rows | Rows with sentinel | Stored edition |
| --- | ---: | ---: | --- |
| Augustine, City of God | 683 | 683 | Gutenberg #45304 + #45305 (Dods) |
| Augustine, On Christian Doctrine | 154 | 154 | `CCEL: ccel.org/ccel/augustine/doctrine` |
| Augustine, Enchiridion | 34 | 34 | `CCEL: ccel.org/ccel/augustine/enchiridion` |
| Athanasius, On the Incarnation | 8 | 8 | `CCEL: ccel.org/ccel/athanasius/incarnation` |
| Bernard of Clairvaux, On Loving God | 16 | 16 | `CCEL: ccel.org/ccel/bernard/loving_god` |
| John Calvin, Commentary on Romans | 93 | 93 | `CCEL: ccel.org/ccel/calvin/calcom38` |
| John Calvin, Institutes | 102 | 102 | Gutenberg #45001 |
| Martin Luther, Table Talk | 40 | 40 | `CCEL: ccel.org/ccel/luther/tabletalk` |
| Thomas Aquinas, Summa Contra Gentiles | 104 | 104 | `CCEL: ccel.org/ccel/aquinas/gentiles` |

Table total 6,651 rows across 39 works; 48 of those rows were `legacy:*` residue (section 4).

## 2. Per-work verdict, with the sentence that decided it

Every value below was read from the work's own front matter (the stored `full_text` head, the
public-domain download at the URL recorded in `scripts/lib/ccel/catalog.ts`, or the CCEL ThML
metadata). Nothing was inferred from a publisher's reputation.

| Work | Read where | Evidence sentence | `translator` set |
| --- | --- | --- | --- |
| Augustine, City of God | Gutenberg #45304/#45305 title pages | `=Translated by the= REV. MARCUS DODS, M.A. VOLUME I.` / `VOLUME II.` Volume I adds: `Books IV. XVII. and XVIII. have been translated by the Rev. GEORGE WILSON, Glenluce; Books V. VI. VII. and VIII. by the Rev. J. J. SMITH.` | `Rev. Marcus Dods, M.A.` |
| Augustine, Enchiridion | `enchiridion.txt` title block, stored at book 1 / chapter 0 | `Handbook on Faith, Hope, and Love` / `Saint Augustine` / `Translated by Albert C. Outler` | `Albert C. Outler` |
| John Calvin, Commentary on Romans | `calcom38.txt` title page, stored at book 1 / chapter 0 | `TRANSLATED AND EDITED BY THE REV. JOHN OWEN, VICAR OF THRUSSINGTON, LEICESTERSHIRE` | `Rev. John Owen` |
| John Calvin, Institutes | Gutenberg #45001 title page, stored at book 1 / chapter 0 | `Translated from the original Latin, and collated with the author's last edition in French, by John Allen. Sixth American Edition, Revised and Corrected.` | `John Allen` |
| Martin Luther, Table Talk | `tabletalk.txt` title page, stored at book 1 / chapter 0 | `THE TABLE-TALK OF MARTIN LUTHER TRANSLATED BY WILLIAM HAZLITT, Esq.` | `William Hazlitt` |
| Thomas Aquinas, Summa Contra Gentiles | `gentiles.txt` title page, stored at book 1 / chapter 0 | `Of God and His Creatures An Annotated Translation (With some Abridgement) of the SVMMA CONTRA GENTILES Of SAINT THOMAS AQUINAS By JOSEPH RICKABY, S.J., M.A.` | `Joseph Rickaby, S.J.` |

1,056 rows across six works now carry the name their edition prints.

**One hint was wrong and was not followed.** The task suggested Gutenberg #45001 was Henry
Beveridge's translation. The edition's own title page says **John Allen**; the CCEL
`calvin/institutes` download is the Beveridge text (4,618,322 chars) and was recorded as
`Henry Beveridge` in the importer catalogue as the fallback source. The stored rows came from
#45001, so they carry `John Allen`.

### Left as `not stated in source` — verified silence

| Work | Read where | What the source says | Why left |
| --- | --- | --- | --- |
| Augustine, On Christian Doctrine | `doctrine.txt` head; CCEL ThML `doctrine.xml` | Title block prints only `ON CHRISTIAN DOCTRINE, IN FOUR BOOKS by St. Augustine` and `INTRODUCTORY NOTE BY THE EDITOR`. The metadata element `<DC.Creator scheme="ccel" sub="Translator" />` is empty. | A translator (Shaw, in the NPNF printing) is known to scholarship, but this file does not print one. Naming him would be an outside attribution, not a reading of the edition. |
| Athanasius, On the Incarnation | `incarnation.txt` head; CCEL ThML | Header: `Title: On the Incarnation of the Word / Creator(s): Athanasius, St. Archbishop of Alexandria (c.296-c.373)`. No translator in the text; the ThML translator element is empty. | The popular C.S.M.V. translation is not what this file prints, and it names nobody. |
| Bernard of Clairvaux, On Loving God | `loving_god.txt` head/colophon | `Made available to the net by Paul Halsall <HALSALL@MURRAY.FORDHAM.EDU>.` | Halsall is the transcriber, not the translator. No translator is stated. |

These three works (178 rows) keep the sentinel. The copy that claims provenance was narrowed
to "its translator where the edition states one" so the sentinel cannot contradict it.

## 3. Original-English works

Nine catalogue works were composed in English and never had a translator: Bunyan's *Grace
Abounding* and *The Pilgrim's Progress*, Edwards' *Sinners in the Hands of an Angry God*, and
Newman's six works (122 stored rows). For these, `not stated in source` is true but reads as a
defect.

The fix is a fact in the catalogue, not an author check:

- `lib/library/catalog.ts` gains `originalEnglish?: boolean` on the nine entries and
  `isOriginalEnglish(author, title)` (slug-normalised, so an ASCII or typographic apostrophe
  resolves to the same work). Translations are simply the entries without the flag.
- `lib/historical/provenance.ts` (new) resolves a stored value plus that fact into
  `named` / `original` / `unstated`. A stored value equal to the sentinel is treated exactly
  like NULL (trimmed, case-insensitive), so a re-import cannot smuggle the sentinel through as
  a name.
- `app/scholar/historical-texts/data.ts` exposes `translator` (the label) and `translatorKind`
  on both `WorkIndex` and `SectionDetail`. Both former fallback sites now go through the
  resolver.
- The work page prints `Translator: <name>` or `Language: Original English`.
  The section footer prints `… · Translator: <name>` or `… · Original English`.

## 4. Legacy residue

The `legacy:*` bucket was 48 rows in three works, every one of them fully contained in the
modern hierarchy:

| Work | Legacy rows | Legacy non-ws chars | Modern rows | Modern non-ws chars | Containment |
| --- | ---: | ---: | ---: | ---: | --- |
| Bunyan, The Pilgrim's Progress | 7 | 245,476 | 16 (#131) | 245,476 | all 7 found verbatim at positions 1, 39,102, 78,567, 118,013, 157,106, 196,591, 234,753 |
| Calvin, Institutes | 40 | 1,531,399 | 102 (#45001) | 1,531,399 | all 40 found verbatim |
| Luther, Table Talk | 1 | 45,596 | 40 (CCEL) | 640,158 | letters-only body (43,497) found at index 36,817; the two 17-char CCEL `« Prev … Next »` navigation strings are furniture, not prose |

Character accounting:

| | Rows | Non-whitespace chars |
| --- | ---: | ---: |
| Before | 6,651 | 33,793,963 |
| Deleted | 48 | 1,822,471 |
| After | 6,603 | 31,971,492 |

Every deleted character was present in the kept rows, so the delta is exactly the duplicate
text. No legacy row remains (`select count(*) … where source_edition like 'legacy:%'` → 0).

Sitemap: the reader and both sitemap sources already filter `.not('import_key', 'is', null)`,
so these rows never contributed a URL. The generated sitemap still serves **25,124** `<loc>`
entries — the same count as the deployed site — and no advertised URL lost its row.

## 5. SQL applied

Both migrations are idempotent and recorded in `supabase_migrations.schema_migrations`.

`20261123190000_prune_contained_legacy_chunks` deletes only the three named works, and only
rows with `import_key is null` and the `legacy:` edition:

```sql
do $$
declare removed bigint;
begin
  delete from public.historical_texts
  where source_edition = 'legacy:gutenberg'
    and import_key is null
    and ((author like 'John Bunyan%' and work_title = 'The Pilgrim''s Progress')
      or (author like 'John Calvin%' and work_title = 'Institutes of the Christian Religion'));
  get diagnostics removed = row_count;
  raise notice 'pruned % legacy:gutenberg rows', removed;
  delete from public.historical_texts
  where source_edition = 'legacy:ccel'
    and import_key is null
    and author like 'Martin Luther%'
    and work_title = 'Table Talk';
  get diagnostics removed = row_count;
  raise notice 'pruned % legacy:ccel rows', removed;
end;
$$;
```

`20261123190500_historical_texts_translator_fill` writes only where the column is still NULL,
empty or the sentinel, so re-running it never overwrites a real name:

```sql
update public.historical_texts
   set translator = 'Rev. Marcus Dods, M.A.'
 where author like 'Augustine%' and work_title = 'City of God'
   and (translator is null or btrim(translator) = '' or translator = 'not stated in source');
-- …the same shape for Outler, Owen, Allen, Hazlitt and Rickaby…
```

The importer catalogue (`scripts/lib/ccel/catalog.ts`) now carries the same translators on the
source candidates, so a future re-import cannot reintroduce the sentinel. On Christian
Doctrine, On the Incarnation and On Loving God deliberately carry none.

## 6. Verification

`npx tsc --noEmit` clean. `npx vitest run`: **246 files / 3,666 tests passed** (baseline 245 /
3,661; the new file is `tests/historical/provenance.test.ts`, five tests).

Work pages rendered on a local dev server and the field read back:

| Work | Rendered field |
| --- | --- |
| augustine-of-hippo/city-of-god | `Translator: Rev. Marcus Dods, M.A.` beside both Dods volumes |
| augustine-of-hippo/enchiridion | `Translator: Albert C. Outler` |
| augustine-of-hippo/on-christian-doctrine | `Translator: not stated in source` (verified silent) |
| athanasius/on-the-incarnation | `Translator: not stated in source` (verified silent) |
| bernard-of-clairvaux/on-loving-god | `Translator: not stated in source` (verified silent) |
| john-calvin/commentary-on-romans | `Translator: Rev. John Owen` |
| john-calvin/institutes-of-the-christian-religion | `Translator: John Allen` |
| martin-luther/table-talk | `Translator: William Hazlitt` |
| thomas-aquinas/summa-contra-gentiles | `Translator: Joseph Rickaby, S.J.` |
| Newman's six, Bunyan's two, Edwards' sermon | `Language: Original English` |

Section footers: `Project Gutenberg eBook #45001 · Translator: John Allen · Public domain` and
`Project Gutenberg eBook #131 · Original English · Public domain`.

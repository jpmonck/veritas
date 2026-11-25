# The Apostolic Constitutions and Sulpitius Severus; Gregory's *Dialogues* deferred

Measured and imported 2026-11-25. **Three works, 128 rows**: *The Apostolic
Constitutions* out of ANF07, and *The Life of St. Martin* and the *Dialogues of
Sulpitius Severus* out of NPNF2-11 — both volumes already sliced for Lactantius
and Cassian. **Gregory the Great's *Dialogues* is deferred**: no public-domain
English text of it is clean enough to pass the gates that every other work here
passes (section 2, with measurements).

Every number below was measured on the downloaded bytes and re-read from
Postgres after the import.

## 1. Sources

Both downloads are the files the previous import read (identical sha256), so
the volume-level evidence in `docs/audits/2026-11-25-patristic-volume-slices.md`
still applies.

| Volume | URL | Bytes | sha256 |
| --- | --- | ---: | --- |
| ANF07 | `https://www.ccel.org/ccel/s/schaff/anf07/cache/anf07.txt` | 3,986,919 | `b69327af0a84dd247c8e32848ad158b038125b534fa6333bba734c5de22e261c` |
| NPNF2-11 | `https://www.ccel.org/ccel/s/schaff/npnf211/cache/npnf211.txt` | 3,470,230 | `8b1206d4e7488c65b5391875fd9570a8a6bcc83270dea35ffe44010c3575d267` |

ANF07 prints the *Teaching of the Twelve Apostles* apparatus, the
*Constitutions* and, as a separate work, the *Ecclesiastical Canons of the Same
Holy Apostles*. NPNF2-11 prints the *Works of Sulpitius Severus* (editor's Life,
*On the Life of St. Martin*, the *Letters*, the *Dialogues*, the *Doubtful
Letters*), Vincent of Lerins and Cassian. Only the three works below are taken;
neither volume's other contents are touched.

## 2. Deferred: Gregory the Great, *Dialogues*

> **Superseded 2026-11-25 (same day).** The deferral below is correct about
> every scan it measured, but it did not test H. J. Coleridge's 1874 Burns &
> Oates reprint of the same P. W. translation, which is reset roman type: 91.06%
> dictionary coverage, 245 of 272 chapter heading lines readable, speaker labels
> present. The text is importable. See
> `docs/research/2026-11-25-gregory-dialogues-sourcing.md`. This section stands
> as the record of why the 1608 and 1911 witnesses fail.

NPNF2-13 contains the *Pastoral Rule* and *Selected Epistles*, not the
*Dialogues*, so there is no CCEL text. The public-domain route is a scan, and
IA's English scans of the *Dialogues* are these:

| Identifier | Edition | Text file | OCR quality |
| --- | --- | --- | --- |
| `dialoguesofsaint00greg` | P.W. 1608 tr., ed. E. G. Gardner, 1911 | `dialoguesofsaint00greg_djvu.txt`, 685,407 B | 86.48 % dictionary coverage |
| `cu31924029222076` | the same 1911 edition, second scan | `cu31924029222076_djvu.txt`, 684,924 B | 86.22 % |
| `bim_early-english-books-1475-1640_the-dialogues-of-s-greg_gregory-i-saint_1608` | the 1608 folio (EEBO) | `…_djvu.txt`, 683,619 B | 55.70 % |
| `dialoguesofgrego00greg`, `dialogues0000greg`, `bwb_W8-BOE-038`, `dialogues0000greg_p0o3` | 1959/1967/1978 editions | n/a | in copyright |

Each identifier above was fetched from `archive.org/metadata/<id>` on
2026-11-25 and its `_djvu.txt` downloaded; the 1911/1608 files were then measured
(sha256 `b2a5bdce…`, `e4024669…`, `a805017f…`). The French Anglo-Norman
translations (`dialoguesofgrego00clor*`) are not English and were not
considered.

**No Project Gutenberg edition exists to fall back on.** Open Library's
`search.json?q=title:(dialogues) author:(gregory)` returns 40 records and
**0 carry an `id_project_gutenberg`**; a wider `q=dialogues gregory great` sweep
(79 records) likewise names only IA scans, in-copyright 1959/1967/2002
translations and a Latin *Dialogi* (1479). On 2026-11-25 `gutendex.com` answered
nothing (curl 28, 0 bytes in 60 s) and `www.gutenberg.org` returned HTTP 503 from
this host; the `gutenberg.pglaf.org` mirror serves files but its 21 MB catalog
downloaded at ~32 KB/s, so the catalog itself was not enumerated — the Open
Library field is the evidence, and it is the same index gutendex republishes.

**Measurement 1 — dictionary coverage.** Over the 11,380 non-blank lines of the
primary scan, 81,107 alphabetic tokens of three letters or more occur; 70,143
are in `/usr/share/dict/words` (86.48 %). The other **10,964 tokens** are not
words in any dictionary. The second 1911 scan is not better (86.22 %); the 1608
scan is much worse (48,976/87,925 = 55.70 %).

**Measurement 2 — chapter headings.** 175 lines begin `Chapter`. Of these, 82
are endnote lines and are cleanly parseable (`Chapter IV. p. 15. The province of
Valeria included …`). The **81 body chapter headings all match
`^Chapter TOKEN :` and only 2 of the 81 TOKENs are a plain cardinal**; the other
79 are corrupted spellings of the number:

```
Ctoo | Cftree | JTout | %>ix | ^etien | Bint | Ctoetoe | jFfoe | Cbirteen |
fourteen | jfifteen | §>irteen | ^>etoenteen | <£igbteen | Jftineteen |
Ctoentp | Ctoent^one | Ctoent^ttoo | … | jTift^nine
```

A human reads `Ctoo` as two, `Cftree` as three, `Ctoetoe` as twelve and
`Ctoent^one` as twenty-one. A parser cannot: `Cftree` differs from `Ctree`
(three) by one character, and the second scan spells the same heading `Ctree`.
There is no rule that maps these tokens without inventing numbers, so
`assertConsecutive` cannot be satisfied honestly.

**Measurement 3 — the dialogue speakers.** In the 1911 edition the speakers are
printed as `PETER.` and `GREGORY.` at the head of a speech. **0 lines begin
`PETER.` and 0 begin `GREGORY.`** in the body (the one `GREGORY` line in the
file is the index entry `GREGORY,1;` at line 13). The dialogue turns are
OCR'd as:

```
3t)t)Cp.  ^  (^rCffOrp,  The  reverent  man,  Libertinus,
```

that is `GREGORY. The reverent man, Libertinus,` — the marker every dialogue
turn hangs from is gone.

**What the same page shows a human.** The printed contents list survives well
enough to prove the corruption is in the body, not the text as a whole:

```
I.  Of  Honoratus,  Abbot  of  the  Monastery  of  Funda  .          .  6

II.  Of  Libertinus,  Prior  of  the  same  Abbey         ...  9
```

and the body heading for that same chapter reads
`Chapter  Ctoo :  of  iUbertmus,  prior  of  tfre  same  3t)t)Cp.` (`iUbertmus`
is Libertinus, `tfre` is the, `3t)t)Cp.` is Abbey).

**What would be required.** A human would have to transcribe the four books'
chapter headings, the two speakers' markers and the proper names from the page
images — i.e. produce a new transcription. Character reconciliation could not
reach diff 0 even then, because no machine-readable printed text exists to count
against. That is not an import, and it is not done here. This is the same
disposition as Hooker, Bernard, Luther's *Bondage of the Will* and Chrysostom on
Matthew.

### 2.1 Independent re-measurement, 2026-11-25 08:40

A second reader re-fetched the 1911 scan and re-ran the checks without reusing
the figures above. The conclusion is unchanged, and two counts came out slightly
worse than recorded here:

| Check | Section 2 above | Independent run |
| --- | --- | --- |
| Chapter-heading lines matching `^Chapter .* :` | 81 | 70 |
| Headings whose token is a clean cardinal | 2 | **0** |
| Lines beginning `PETER.` or `GREGORY.` | 0 | 0 |
| Dictionary coverage | 86.48 % | 86.87 % |

The heading count differs because the two runs used different regexes over the
same corruption; the corruption itself is identical and is the deciding fact.
Verbatim sample from the independent run, with HTML escaping intact:

```
Chapter  Ctoo :  of  iUbertmus,  prior  of  tfre  same
Chapter  Cftree :  of  a  certain  monk,  t&at  toas
Chapter  %&gt;ix :  of  ^arcellinus,  16i0f)op  of  ancona
Chapter  ^etien :  of  Jftonnosus,  Iptior  of  tbe  abfcep
```

`Ctoo`/`Cftree`/`%&gt;ix`/`^etien` are Two/Three/Six/Seven. A gate that counts
headings cannot match against this, and no printed text exists to reconcile
characters against, so diff 0 is unattainable by construction. The deferral
holds on either run's numbers.

## 3. What was imported

| Work | Author | Volume | Rows | Unit |
| --- | --- | --- | ---: | --- |
| The Apostolic Constitutions | Pseudo-Clement of Rome | ANF07 | 38 | 8 `Book N.` + 34 `Sec. I.--` |
| The Life of St. Martin | Sulpitius Severus | NPNF2-11 | 28 | `Chapter I.`–`XXVII.` + the Preface row |
| Dialogues of Sulpitius Severus | Sulpitius Severus | NPNF2-11 | 62 | 3 `Dialogue N.` + 59 `Chapter N.` |

The *Constitutions* store the printed `Sec.` division as the unit and keep the
numbered paragraphs (Book II prints 63) in the body, exactly as Chrysostom's
homilies keep their internal divisions. Books I, II, VII and VIII print a book
title page before `Sec. I.` and get one chapter-0 row each. Books III–VI print
none: the volume sets `Book III.`, a rule, then `Sec. I.--Concerning Widows.`
directly, so no chapter-0 row is created and the `Book III.` line is claimed by
the first Section's body span. The row is labelled `Section 1` and the reader
sees the book heading at the head of its text. No character is lost; this is
recorded rather than papered over with an invented heading.

The *Life* contradicts the note in
`docs/research/2026-11-24-angelology-demonology-exorcism.md` that it has no
chapter headings: the edition prints `Preface to Desiderius.` then
`Chapter I.`–`Chapter XXVII.`, each with its own title line. The *Dialogues* do
have the three printed `Dialogue N.` divisions the note records, each restarting
at `Chapter I.`, so the Dialogue is the book and each row is
`dialogue:N chapter:M`.

## 4. The translators, read from the volumes themselves

**ANF07 — the Constitutions are Whiston's translation as Donaldson revised it,
not Fletcher's.** The volume gives no translator bracket for this work of the
kind it prints for Lactantius. What it does print, at line 36371 of the
download:

```
      [Edited, with Notes, by James Donaldson, D.D.]
```

and Donaldson's own Introductory Notice, lines 36582–36585:

```
   Constitutions. Whiston devoted the second volume of his Primitive
   Christianity to the Constitutions and Canons, giving both the Greek and
   English. It is his translation which we have republished, with
   considerable alterations.
```

Recorded as `William Whiston (revised by James Donaldson, D.D.)`. The author is
recorded as `Pseudo-Clement of Rome` because the Edinburgh title page is what
names Clement — footnote `[2537]`, line 37117:

```
   [2537] [On the titlepage of the Edinburgh edition is subjoined: "by
   Clement, bishop and citizen of Rome."]
```

**NPNF2-11 — both Severus works are Roberts', not Gibson's.** The Severus part
title page (lines 60–70) reads:

```
                        The Works of Sulpitius Severus.

        Translated,

  with preface, and notes,

        by

Rev. Alexander Roberts, D.D.,

      Professor of Humanity, University of St. Andrews, Scotland.
```

`Rev. Edgar C. S. Gibson, M.A.` (line 14092) is the translator of the Cassian
portion of the same volume; his name appears nowhere in the Severus front
matter. Recorded as `Rev. Alexander Roberts, D.D.` on both works.

## 5. Slice boundaries

Each slice starts at the work's own title line and ends at the next work's
title; the surrounding source lines are quoted from the downloads.

**Constitutions.** Starts at line 36648, `constitutions of the holy apostles.
[2537]`, after the preceding work's footnote `[2536]` (36643–36644) and a rule at
36645. Ends at line 47666:

```
   [3768] Acts viii. and ix.                    <- last stored line, 47663
     __________________________________________________________________

    The Ecclesiastical Canons of the Same Holy Apostles. [3769]
```

The Canons' own text (line 47667 onward) is outside the slice. The source also
repeats a running head `constitutions of the holy apostles` (no period, no
bracket) before Books II–VIII; the start regex requires the period and bracket,
so only line 36648 matches.

**The Life of St. Martin.** Starts at line 212, `On the Life of St. Martin.`,
after the part title `Sulpitius Severus` at 210. Ends at line 1621:

```
   Cardinal Newman's Essays on Miracles, p. 127, 209, &c.   <- last stored line, 1617
     __________________________________________________________________
     __________________________________________________________________

The Letters of Sulpitius Severus.
```

**Dialogues.** Starts at line 2178, `Dialogues of Sulpitius Severus.`, after the
Life's last endnote `[82]` and two rules. Ends at line 4901:

```
   less sorrow from our own lamentations.          <- last stored line, 4896
     __________________________________________________________________
     __________________________________________________________________
     __________________________________________________________________

The Doubtful Letters Of Sulpitius Severus.
```

## 6. Reconciliation

Non-whitespace characters in the source region, minus the decorative CCEL rule
lines the clean step removes, against the stored rows. Diff 0 in all three.

| Work | Rows | Openings | Source nws | Rule lines | Rule chars | Stored nws | Diff |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Constitutions | 38 | 4 | 464,068 | 84 | 5,544 | 458,524 | **0** |
| Life of St. Martin | 28 | 1 | 68,898 | 49 | 3,234 | 65,664 | **0** |
| Dialogues | 62 | 3 | 134,868 | 97 | 6,402 | 128,466 | **0** |

Printed heading counts equal parsed counts: 8 book headings / 8 parsed and 34
`Sec.` headings / 34 parsed for the Constitutions; 27 / 27 for the Life; 3 / 3
dialogues and 59 / 59 chapters for the Dialogues. The extractors assert
consecutive numbering, assert every non-blank line inside the region is claimed
exactly once (`claim` raises on any overlap), and fail closed on a lost heading,
a renumbered book or a lost boundary — all four cases are now pinned by tests
(section 8).

## 7. Database verification (live, after the import)

```
authors 39   works 75   historical_texts rows 10,193
```

| Work | Rows | min/max book | min/max chapter | stored nws | translator |
| --- | ---: | --- | --- | ---: | --- |
| The Apostolic Constitutions | 38 | 1–8 | 0–8 | 458,524 | William Whiston (revised by James Donaldson, D.D.) |
| The Life of St. Martin | 28 | 1–1 | 0–27 | 65,664 | Rev. Alexander Roberts, D.D. |
| Dialogues of Sulpitius Severus | 62 | 1–3 | 0–27 | 128,466 | Rev. Alexander Roberts, D.D. |

The stored nws totals equal the dry-run totals exactly (458,524 / 65,664 /
128,466), so the import wrote what the extractor validated.

First and last stored text, read back from Postgres:

- Constitutions 1/0 opens `Book I.` / `constitutions of the holy apostles.
  [2537]` / `Concerning the Laity.`; 8/5 closes `… had four daughters, as says
  Luke in the Acts." [See pp. [294]452, [295]492, supra.]` / `[3768] Acts viii.
  and ix.`
- Life 1/0 opens `On the Life of St. Martin.` / `Preface to Desiderius.` /
  `Severus to his dearest brother Desiderius sendeth greeting.`; 27 closes
  `… Cardinal Newman's Essays on Miracles, p. 127, 209, &c.`
- Dialogues 1/0 opens `Dialogue I.` / `Dialogues of Sulpitius Severus.` /
  `Concerning the Virtues of the Monks of the East.`; 3/18 closes `… departed,
  certainly with a profound admiration for Martin, but with no less sorrow from
  our own lamentations.`

**The 10,065 pre-existing rows are untouched.** Measured with `execute_sql`:

```
author not in ('Pseudo-Clement of Rome','Sulpitius Severus')
  rows 10065   max(updated_at) 2026-11-24 13:05:39.156625+00
new rows
  Pseudo-Clement of Rome  38 rows  2026-11-24 21:17:07.638209+00
  Sulpitius Severus       90 rows  2026-11-24 21:17:12.895836+00 – 21:17:25.510138+00
```

The pre-existing count is exactly the pre-import total and the newest of their
`updated_at` stamps is still the patristic import's, so no existing row was
rewritten. Nothing was deleted.

## 8. Tests: old value → new value

| File | Old | New | Why |
| --- | --- | --- | --- |
| `tests/library/library-catalog.test.ts` | `CATALOG` length 72 | 75 | three new catalog entries with blurbs |
| `tests/library/author-pages.test.ts` | 37 authors | 39, plus `AUTHOR_NOTES` keys for both | live `count(distinct author)` after the import |
| `tests/historical/source-scope.test.ts` | 57 enabled titles | 60 | one slice heading per new work |
| `tests/historical/source-identity.test.ts` | comment "five works" | "eight works" | the URL set is **unchanged**: anf07 and npnf211 were already verified, so the set comparison still passes without a new URL (checked, not assumed) |
| `tests/seo/sitemap.test.ts` | comment 72 works / 9,903 URLs | 75 / 10,031 | derived count, section 9 |
| `tests/library/section-labels.test.ts` | — | three new cases | `Book N`/`Section N`, `Preface`, `Dialogue N`/`Chapter N` |
| `tests/historical/sections.test.ts` | — | 8 new tests + 2 fixtures | slices, boundaries, nws diff 0 and fail-closed cases for all three extractors |

One code fix came out of writing the label tests. The three new branches in
`app/scholar/historical-texts/data.ts` had been placed **after** the generic
`if (chapterNumber === 0) return `Book ${bookNumber} — Introduction``, so the
Constitutions' book title pages, the Life's preface and each Dialogue's opening
would have rendered "Book 1 — Introduction". They now sit above that block and
return `Book 1`, `Preface` and `Dialogue 1`. The navigator noun for the
Constitutions is `Sections`.

## 9. Sitemap

Derived from the live corpus, then verified against a local production build.
Each term:

```
14,407  lexicon surfaces (unchanged)
 4,347  other listing/static/education/chapter/library surfaces (unchanged)
   114  corpus pages (39 authors + 75 works)
10,031  section URLs = librarySectionRoutesForRows over the 10,193 readable rows
─────
28,899  <loc>
```

The 10,031 is the de-duplicated path count, not the row count: 10,193 rows
collapse by 162 duplicate coordinates — the same 162 that collapsed at 10,065
rows, so all of them predate this import. It was measured by calling
`librarySectionRoutesForRows` on the live rows, and equals the previous 9,903
plus the 128 new rows.

The new works contribute 133 URLs: 128 section rows + 3 work pages + 2 author
pages (`28,766 + 133 = 28,899`).

`npm run build` (Next 16.4.6) then served `/sitemap.xml` with exactly **28,899**
`<loc>`, all unique (`sort | uniq -d` empty). Spot checks: the two author pages,
the three work pages, and
`/scholar/historical-texts/pseudo-clement-of-rome/the-apostolic-constitutions/1/0`
are present and return 200; the reader pages render `Section 2`, `Preface` and
`Dialogue 3` / `Chapter 18`.

## 10. Verification run

```
npx tsc --noEmit      clean
npx vitest run        256 files, 4,018 tests, all passing
```

## 11. Files changed

- `scripts/lib/ccel/types.ts` — three extractor ids.
- `scripts/lib/ccel/sections.ts` — `apostolicConstitutions` (`bookedVolume`, 8
  books, `Sec.` unit), `severusLife` (custom: title + preface + 27 chapters),
  `severusDialogues` (`bookedVolume`, `bookUnit: 'dialogue'`); registered in
  `EXTRACTORS`.
- `scripts/lib/ccel/catalog.ts` — three seeds with the translator evidence and
  slice notes quoted above.
- `lib/library/catalog.ts`, `lib/library/authors.ts` — blurbs and author notes.
- `app/scholar/historical-texts/data.ts` — section/part/navigator labels.
- the six test files above, and `AGENTS.md` (dated sitemap correction).

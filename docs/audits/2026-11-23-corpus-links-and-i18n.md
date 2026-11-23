# Corpus links and i18n — 2026-11-23

Three questions, answered from the data and the printed text:

1. **Is the Acts 21:6 filing defect isolated or systematic?**
   One provable cross-lexeme mis-filing in 142,096 Greek tokens, and it is
   Acts 21:6. 2,860 rows differ from TAGNT's dictionary form, but 2,859 of them
   are coarser numbers for the *same* lexeme (pronoun family heads, compound
   components, inflectional and principal-part numbers). None is a different
   word. The one defect was corrected (`G782` → `G645`) and the cached row
   regraded `contradicted` → `verified` with no prose change.
2. **Are the five locales complete?**
   Yes after this pass: 2,561 keys in each of `en`, `es`, `fr`, `zh`,
   `zh-Hant`, zero missing, extra or empty. Five Latin hover strings referenced
   in the reader were absent from every catalogue and were added. A guard test
   now fails if a static `t()` key is referenced in code but absent from the
   catalogue.
3. **Highest-value remaining defect.** `/scholar/historical-texts` — the index
   naming all 65 works by era — was missing from the sitemap while every work
   and all 9,326 chapter/article units were advertised. Added; the sitemap is
   now 28,167.

---

## Phase A — corpus link integrity

### Method

Every `greek_occurrences` row was matched to its STEPBible TAGNT line by
`(book, chapter, verse, position)`, with duplicate positions resolved the same
way the importer does (`resolveCollisions`: the Nestle reading wins). All
**142,096** occurrences matched a line; the source has **119,509** word lines
(one line can serve two amalgamated editions' readings, and a position can
carry variants).

The link under audit is `greek_occurrences.greek_word_id` →
`greek_words.lemma`, written by `scripts/load-stepbible-greek.ts` `linkToken`:
the number TAGNT prints in the grammar column, resolved against
`greek_words.strongs_number`, falling back to the dictionary form's lemma only
when that number does not exist. The comparison is therefore:

```
fold(greek_words[linked].lemma)  vs  fold(TAGNT[4] dictionary form)
```

with NFD folding, lower case and final sigma normalised. A difference is a
**divergence**, not yet a defect. Evidence for a defect has to come from the
printed form and the lexicon:

> A link is wrong only when the linked entry's **lexeme** is not the token's
> lexeme. A different inflected form, a family-head case number, or a compound
> filed under a component it contains is a coarse number for the same word —
> recorded, but not a misreading.

That line is the same one the 2026-11-23 phase-G pass and the earlier
contradiction-floor audit used: the prose cites the family head (ἐγώ, σύ,
δοῦλος), and re-keying a form to its exact case number would make the prose's
canonical lemma wrong without changing which word the verse prints.

Three probes were run:

| Probe | Rows | Purpose |
| --- | ---: | --- |
| Full divergence scan (this pass) | 2,860 | all grammar-number/dictionary-form differences |
| High-signal subset (`docs/audits/2026-11-23-greek-link-candidates.json`) | 177 | difference where the dictionary form resolves to a *different existing* `greek_words` row — TAGNT itself offers another filing |
| Prefix/stem probe | 21 | surface stem diverges from the linked lemma by a prefix or one letter (the `ἀποσπάω`/`ἀσπάζομαι` shape) |

### The full scan: 2,860 divergences, three classes

`docs/audits/2026-11-23-greek-link-full-scan.json` holds every row with its
TAGNT grammar column, Strong's column, alternate column, dictionary form and
class.

| Class | Rows | What it is | Example |
| --- | ---: | --- | --- |
| A. pronoun family head | 2,235 | TAGNT prints one case-number for every first/second-person form; the exact form number is in the alternate column | `ἡμῶν` filed `G3165 μέ` (TAGNT grammar `G3165=P-1GP`, alternate `G2257 ἡμῶν`) — 2,035 rows; `G1473 ἐγώ` 121; `G4771 σύ` 79 |
| B. compound / crasis component | 255 | one word written as a compound, filed under one of its own components (TAGNT's Strong's column lists the components) | `κἀγώ` under `G2532 καί` (alternate `G2504`); `μήποτε` under `G4218 ποτέ` (`G3379`); `προσάββατον` under `G4521 σάββατον` (`G4315`); `ἀπέπνιξαν` under `G4155 πνίγω` (`G638`) |
| C. inflectional / principal-part number | 370 | the linked entry is the exact inflected form or a verb's principal part | `εἶναι` `G1511`; `ῥηθέν` `G2046 ἐρέω`; `ὄψονται` `G3700`; `ἴσασιν` `G2467`; `ἅγιον` `G39`; `χρησάμενος` `G5530` |
| **D. cross-lexeme misfiling** | **1** | the linked entry's lemma is a different word from the printed form and TAGNT's own dictionary column | **Acts 21:6** `ἀπησπασάμεθα` filed `G782 ἀσπάζομαι` (to greet), dictionary `ἀποσπάω` (to draw away) |

Top number pairs in the divergence scan (`filed → dictionary-form entry`,
dictionary-form lookup, so a pair can stand for more than one exact number):

| filed → dictionary form | rows | class |
| --- | ---: | --- |
| G3165 → G1473 (`μέ` / `ἐγώ`) | 2,035 | A |
| G1511 → G1510 (`εἶναι` / `εἰμί`) | 128 | C |
| G2532 → G2504 (`καί` / `κἀγώ`) | 85 | B |
| G1473 → G1699 (`ἐγώ` / `ἐμός`) | 76 | A |
| G3700 → G3708 (`ὀπτάνομαι` / `ὁράω`) | 53 | C |
| G2089 → G3756 (`ἔτι` / `οὐ`) | 50 | C |
| G2046 → G2036 (`ἐρέω` / `ἔπω`) | 49 | C |
| G4483 → G2036 (`ῥέω` / `ἔπω`) | 46 | C |
| G4771 → G4572 (`σύ` / `σεαυτοῦ`) | 43 | A |
| G1473 → G1683 (`ἐγώ` / `ἐμαυτοῦ`) | 37 | A |

The remaining pairs are the same shapes: `G4771→G4674/G5212`,
`G1473→G2251`, `G4218→G3379`, `G1565→G2548`, `G3385→G3361`,
`G1437→G2579`, `G4458→G4459`, `G3112→G3117`, `G5530→G5531`, `G39→G40`,
`G1563→G2546`, `G1564→G2547`, `G4236→G4240`, `G4235→G4239`,
`G4991→G4992`, `G1401→G1399`, `G5101→G2443`, `G5104→G2532`, and the
prefix/compound rows below.

### The one correction — Acts 21:6

The TAGNT line is `Act.21.6#01=N(k)O`:

| column | text |
| --- | --- |
| printed form | `ἀπησπασάμεθα` (`ἀποσπάω`, "to take leave of / draw away") |
| grammar | `G0782=V-AMI-1P` |
| dictionary | `ἀποσπάω=to draw away` |
| variant column | `ἀσπασάμενοι … G0782=V-ADP-NPM` (TR/Byz) |
| Strong's column | `G0782` |
| alternate column | `G2009` |

The grammar number G0782 is also the number the **variant** reading
(`ἀσπασάμενοι`, "greeting", TR/Byz) carries; it is on the main reading as well,
where the dictionary column says `ἀποσπάω`. The printed form and
TAGNT's own dictionary column are `ἀποσπάω`; `ἀσπάζομαι` (to greet) has no
σπ-stem and its aorist middle is `ἠσπασάμην`, without the ἀπο- prefix. `G645`
`ἀποσπάω` exists in `greek_words`.

| field | before | after |
| --- | --- | --- |
| `greek_occurrences.id` | `bc964bf6-4716-4136-8431-c7522aa6be8e` | unchanged |
| `greek_word_id` | G782 `ἀσπάζομαι` | G645 `ἀποσπάω` |
| `strongs_number` | `G782` | `G645` |
| `lexicon_word_verses` | — | refreshed |
| cached grade (`097aac85-…`) | `contradicted` | `verified` (12/12 claims) |
| prose digest | `6211a10f…` | `6211a10f…` (unchanged) |

The regrade ran through `scripts/aiv-12-regrade.ts --ids-file`, cache-recheck
only, `model requests attempted: 0`. The artifact is
`docs/audits/2026-11-23-acts216-regrade.json`: `prose_moved: []`,
`metadata_moved` exactly the one row, `new_contradictions: []`,
`degradations: []`.

### The 176 rejected candidates

The 177-row high-signal subset is `docs/audits/2026-11-23-greek-link-candidates.json`.
176 were kept. They are the derived-lemma families:

| family | rows | why kept |
| --- | ---: | --- |
| `ἐμός` under `G1473 ἐγώ` | 61 | possessive adjective of the same pronoun; the head is what the prose and the reader gloss cite |
| `σεαυτοῦ` under `G4771 σύ` | 37 | reflexive of the same pronoun |
| `ἐμαυτοῦ` under `G1473 ἐγώ` | 27 | reflexive of the same pronoun |
| `σός` under `G4771 σύ` | 23 | possessive of the same pronoun |
| `ὑμέτερος` under `G4771 σύ` | 8 | possessive plural of the same pronoun |
| `ἡμέτερος` under `G1473 ἐγώ` | 5 | possessive plural of the same pronoun |
| `πραΰτης` under `G4236 πρᾳότης` | 5 | the same noun under Strong's two spellings |
| `σωτήριον` under `G4991 σωτηρία` | 4 | the adjectival form of the same noun |
| `πραΰς` under `G4235 πρᾷος` | 3 | the same adjective under two spellings |
| `δούλη` under `G1401 δοῦλος` | 3 | feminine of the same noun |

Repointing these was tested in an in-memory simulation and refused: the
regrade produced regressions in cached verse analyses because the prose cites
the family head (`ἐγώ`, `σύ`, `δοῦλος`), while the verse still prints the
derived form. That is not a misreading of the text; it is the family-head
convention. The counts are in the candidate artifact under `pairs`; the
simulation wrote nothing to the database.

### The 12 compound rows with an exact entry — recorded, not re-keyed

These are class B rows where TAGNT's alternate column names the compound's own
Strong's number and `greek_words` has that row. The component link is
family-correct (the token contains the component), but the exact number is
available:

| reference | token | filed | exact entry |
| --- | --- | --- | --- |
| Mark 15:42 | `προσάββατον` | `G4521 σάββατον` | `G4315 προσάββατον` |
| Luke 8:7 | `ἀπέπνιξαν` | `G4155 πνίγω` | `G638 ἀποπνίγω` |
| Hebrews 2:16 | `δήπου` | `G4225 πού` | `G1222 δήπου` |
| Romans 9:11 | `μήπω` | `G4452 -πω` | `G3380 μήπω` |
| Hebrews 9:8 | `μήπω` | `G4452 -πω` | `G3380 μήπω` |
| Romans 3:30, 8:9, 8:17; 1 Corinthians 8:5, 15:15; 2 Thessalonians 1:6 | `εἴπερ` | `G4007 -περ` | `G1512 εἴ περ` |
| Mark 7:37 | `ὑπερπερισσῶς` | `G4057 περισσῶς` | `G5249 ὑπερπερισσῶς` |

They were **not** re-keyed. The other 243 component rows have no exact entry in
`greek_words` (`G6029`, `G6088` are outside the standard range), so re-keying
only these 12 would split one convention across two filings. The exact-number
migration is a separate pass: it would move occurrences between lexicon pages
and has to re-derive the lexicon census and re-check the affected prose, which
is beyond a misreading audit. The row-by-row evidence is in the full-scan
artifact (`class: "B"`, `tagnt.alternateColumn`).

The 21-row prefix/stem probe, every row accounted for:

| reference | token | filed | dictionary form | decision |
| --- | --- | --- | --- | --- |
| Acts 21:6 | `ἀπησπασάμεθα` | G782 | ἀποσπάω | **repointed** |
| Luke 21:5 | `ἀναθήμασιν` | G334 ἀνάθημα | ἀνάθεμα | kept — the corpus is right; the dictionary column has the near-homograph |
| Luke 24:49 | `Ἱερουσαλήμ` | G2419 | Ἱεροσόλυμα | kept — spelling variant, the printed form's own number |
| Acts 9:19, 9:26 | `Σαῦλος` | G4569 | Σαούλ | kept — Greek vs Hebrew name, printed form is `Σαῦλος` |
| Acts 26:4 | `ἴσασιν` | G2467 ἴσημι | εἴδω | kept — TAGNT's grammar number for the form |
| Acts 27:3, 27:17; 1 Cor 7:21, 7:31, 9:12, 9:15; 2 Cor 1:17, 3:12, 13:10; 1 Tim 1:8, 5:23 | `χράομαι` forms | G5530 | χράω | kept — deponent/middle of the same verb |
| Acts 27:12, 27:29; Romans 1:10, 11:14, 11:21; 1 Cor 8:9, 9:27; 2 Cor 2:7, 9:4, 11:3, 12:20; Gal 2:2, 4:11; Phil 3:11; 1 Th 3:5 | enclitic `πως` | G4458 | πῶς | kept — the unaccented enclitic is G4458, not G4459 |
| John 8:8 | `κατακύψας` | G2955 κύπτω | κάτω | kept — `κατακύπτω` has no separate number; G2955 serves it |
| 2 Peter 1:19 | `διαυγάσῃ` | G826 αὐγάζω | διά | kept — same, no separate number for `διαυγάζω` |
| Revelation 5:14 | `εἴκοσιτέσσαρες` | G5064 τέσσαρες | εἴκοσι | kept — no number for 24; four is the head |
| Revelation 9:16 | `δισμυριάδες` | G3461 μυριάς | δίς | kept — no number for 20,000; myriad is the head |
| Luke 13:4, 13:11 | `δεκαοκτώ` | G3638 ὀκτώ | δέκα | kept — G3638 is the eight component; no single number for eighteen |
| Mark 7:37 | `ὑπερπερισσῶς` | G4057 περισσῶς | ὑπέρ | kept — component; exact G5249 recorded above |
| Mark 14:31 | `ἐκπερισσῶς` | G4057 περισσῶς | ἐκ | kept — no G6029 entry |
| Ephesians 3:20 | `ὑπερεκπερισσοῦ` | G1537 ἐκ | ὑπέρ | kept — alternate column names four numbers, none an exact entry |
| 2 Corinthians 11:5, 12:11 | `ὑπερλίαν` | G3029 λίαν | ὑπέρ | kept — no G6088 entry |
| Hebrews 2:16 | `δήπου` | G4225 πού | δή | kept — component; exact G1222 recorded above |
| Hebrews 8:2, 9:1, 9:2, 9:3 (×2), 9:8, 9:12, 9:24, 9:25, 10:19, 13:11 | `ἅγιον/ἅγια/ἁγίων` | G39 ἅγιον | ἅγιος | kept — G39 *is* the neuter of G40; the printed forms are neuter |
| 1 Cor 4:21; 2 Cor 10:1; Eph 4:2; Col 3:12; 2 Tim 2:25; Titus 3:2; James 1:21, 3:13; 1 Peter 3:16 | `πραΰτης` forms | G4236 | πραΰς | kept — same noun, two spellings |
| Romans 3:30 etc. | `εἴπερ` | G4007 | εἰ | kept — component; exact G1512 recorded above |

### Hebrew filings

The same class can exist in Hebrew: a form that shares consonants with a
homograph but belongs to another root. Six entries were checked against their
`hebrew_occurrences` forms (the pairs named in the brief plus the two other
`סוּר` homographs):

| number | lemma | occurrences | forms (sample) | verdict |
| --- | --- | ---: | --- | --- |
| H5493 | סוּר (turn aside) | 300 | `הֵסִיר`, `הוּסַר`, `אָסִיר`, `סוּרוּ` | clean — every form is the סור root |
| H5494 | סוּר (dung) | 1 | `סוּרֵי` | clean |
| H5495 | סוּר (Tyre) | 1 | `סוּר` | clean |
| H5637 | סָרַר (be stubborn) | 17 | `סֹרֵר`, `סוֹרְרִים`, `סָרַר` | clean — the סרר root, not סור |
| H5381 | נָשַׂג (reach) | 50 | `הִשִּׂיג`, `הַשֵּׂג`, `אַשִּׂיג` | clean — the נשׂג root, not שׁגה |
| H7686 | שָׁגָה (go astray) | 21 | `שֹׁגֶה`, `יִשְׁגּוּ`, `מַשְׁגֶּה` | clean — the שׁגה root, not נשׂג |

No Hebrew occurrence was re-linked. The `סוּר`/`סָרַר` and `שָׂגָה`/`נָשַׂג`
defects recorded earlier were **prose** claims (a model naming the wrong root),
not filings; the phase-G repairs addressed those rows.

### Reverse direction

The reverse test — a form whose surface supports a lemma but which is filed
under a different number — is the same dictionary-form scan read the other way
round, and it found exactly one: Acts 21:6. The prefix/stem probe adds the
21 rows above; every one is either a component of the token or a spelling/name
variant, and the two near-homographs it surfaces (`ἀνάθημα`/ἀνάθεμα`,
`Ἰερουσαλήμ`/`Ἱεροσόλυμα`) are filed to the form the verse prints.

### Grade and census effect

| measure | before | after |
| --- | ---: | ---: |
| rows | 31,289 | 31,289 |
| `verified` | 13,534 | **13,535** |
| `partially_verified` | 17,321 | 17,321 |
| `contradicted` | 318 | **317** |
| `unverified` | 64 | 64 |
| no report | 52 | 52 |
| prose digest | `6211a10f…` | `6211a10f…` |

`aiv-22` reports are now 99 (was 98). The 317 rows are legitimate readings the
verifier should not credit; the Acts 21:6 row was the only one that was a
correct reading with a wrong filing.

---

## Phase B — i18n completeness

### Resources and shape

`locales/{en,es,fr,zh,zh-Hant}/` — nine namespaces each
(`books`, `common`, `components`, `docs`, `editions`, `footer`, `home`,
`search`, `translate`), loaded by `lib/i18n.ts` (`SUPPORTED_LOCALES`,
`loadAllMessages`) and resolved in `components/i18n-provider.tsx`.

| namespace | keys |
| --- | ---: |
| `components` | 1,222 |
| `docs` | 920 |
| `translate` | 176 |
| `common` | 122 |
| `books` | 68 |
| `editions` | 52 |
| `footer` | 26 |
| `search` | 21 |
| `home` | 4 |
| **total** | **2,561** |

### Completeness (measured this pass)

| locale | keys | missing vs en | extra | empty |
| --- | ---: | ---: | ---: | ---: |
| `en` | 2,561 | 0 | 0 | 0 |
| `es` | 2,561 | 0 | 0 | 0 |
| `fr` | 2,561 | 0 | 0 | 0 |
| `zh` | 2,561 | 0 | 0 | 0 |
| `zh-Hant` | 2,561 | 0 | 0 | 0 |

Every key is present in every locale with a non-empty value. The five locales
are key-for-key identical.

### The gap found and fixed

The Latin word-chip hover in `components/latin-hover.tsx` and
`components/translate-layers-view.tsx` referenced five keys that were in **no**
catalogue; they survived only on the English default passed at the call site,
so a non-English reader saw English on a hover (not a raw key, but the same
class of gap):

- `translate.source.latinHoverNote`
- `translate.source.latinHoverSyncope`
- `translate.source.latinHoverPrefix`
- `translate.source.latinHoverAttached`
- `translate.source.latinHoverNoStrongs`

All five were added to `translate.json` in all five locales. No translation of
these five strings exists in the repository — their only in-repo text was the
English default at the call sites — so the values are that English source
(which the call site already passes as `defaultText`); a human translation can
replace the value later without touching code. The reader
navigation labels the class was discovered in — `reader.nav.previous`,
`reader.nav.next`, `reader.status.loading` — are present and translated in all
five.

### Why the fallback is real

`components/i18n-provider.tsx` now exports `translateMessage(messages, key,
defaultText)`:

```ts
return messages[key] ?? defaultText ?? key
```

The locale string wins; the call site's English source is second; a raw key is
the last resort, chosen over `undefined` because a raw key is visible and can be
screenshotted while `undefined` renders as nothing. The guard test exercises all
three branches (`Capitulo anterior` → locale; missing key + default → English;
missing key without default → key itself).

### The guard test

`tests/i18n/catalogue-guard.test.ts` (6 tests) pins three independent
invariants:

1. every locale carries exactly the English key set, with no empty value;
2. every **static** `t('…')` key in `app`, `components` and `lib` resolves in
   the English catalogue — 400 keys in 29 files, read from the TypeScript AST,
   not by text matching, so a key in a comment or fixture cannot satisfy it and
   a multi-line call is still seen;
3. the runtime resolver falls back locale → English source → key, and the five
   Latin hover strings resolve in all five locales through `loadAllMessages`.

Dynamic keys (`nav.${item.key}.name`) are outside the static check by
construction; their values are closed lists and their call sites pass an
English default, which the resolver test covers. The reader-labels incident
cannot recur silently: a key referenced in code but absent from the catalogue
fails test 2.

### Browser check

With the reader and the translation layer, `zh` and `zh-Hant` were selected and
`/`, `/read/psalms/1`, `/lexicon`, `/scholar/historical-texts` and
`/scholar/historical-texts/athanasius/on-the-incarnation` were inspected: no
raw keys, no `undefined`, and the reader navigation labels rendered translated.
The locale selector's `values: ["zh-Hant"]` API shape is what the browser tool
requires (a bare `value` is rejected).

---

## Phase C — the sitemap's missing parent index

`/scholar/historical-texts` is the page that names all 65 works by era. The
sitemap advertised the works (`/scholar/historical-texts/<author>/<work>`) and
all 9,326 chapter/article units derived from `historical_texts`, but not the
listing itself — the same orphaned-index shape `/education` and `/blog` had.
`/explore` links the listing ("Browse the same works as a library, shelf by
shelf"), so a crawl that entered from the sitemap reached the children with no
parent.

Fix: one route in `lib/seo/sitemap-sources.ts`:

```ts
{ path: '/scholar/historical-texts', changeFrequency: 'monthly', priority: 0.7 },
```

Measured sitemap total moves **28,166 → 28,167**; the URL is unique (the
library route list previously had no entry for it). `tests/seo/sitemap.test.ts`
and `tests/library/library-seo.test.ts` both pin it.

---

## Verification

| check | result |
| --- | --- |
| `npx tsc --noEmit` | clean |
| `npx vitest run` | 254 files / 3,911 tests green |
| `tests/i18n/catalogue-guard.test.ts` | 6 passed |
| `tests/seo/sitemap.test.ts` | 7 passed |
| `tests/library/library-seo.test.ts` | 15 passed |
| model requests | 0 (regrade: cache-recheck; no translation, embedding or verifier model call) |
| `POSTGRES_URL` | not used (stale `28P01`); all SQL through Supabase MCP |
| migrations | none applied; no schema change |
| lexicon grants | untouched (privilege-hardening state preserved) |

Artifacts:

- `docs/audits/2026-11-23-greek-link-full-scan.json` — the 2,860-row scan with
  class, TAGNT columns and decision per row.
- `docs/audits/2026-11-23-greek-link-candidates.json` — the 177-row
  high-signal subset with per-row reasons.
- `docs/audits/2026-11-23-acts216-regrade.json` — the one grade transition and
  the digest proof.

# Gregory the Great's *Dialogues*: a clean public-domain English text does exist

**Verdict.** Yes — a usable public-domain English text exists, and it is not the 1911 Gardner scan the library already measured. H. J. Coleridge's **1874 Burns & Oates edition** of the P. W. 1608 translation is **reset nineteenth-century roman type**, and Internet Archive holds a complete, downloadable scan of it: `dialoguesofstgre0000henr`, `_djvu.txt` = **557,253 bytes**, **89.8 % raw dictionary coverage** of the body (96.6 % after inflection folding), **145 of 148 printed chapter headings recovered**, and **236 speaker-marker lines** (`PETER.—` / `GREGORY.—`) intact enough to normalise deterministically. The earlier deferral was correct about the 1911 and the 1608 folio; it simply never tested this edition, which is the same translation in a typeface that OCR reads.

Prepared 2026-11-25, read-only. No source file, test, migration or database row was touched; the only writes were to `/tmp` and this file. Raw downloads, checksums and commands are in §10.

---

## 1. The find

`archive.org/details/dialoguesofstgre0000henr` — GTU copy, 362 page images.

Title page (OCR, lines 16–45 of `_djvu.txt`):

```
POR DIALOGUES OF
REeGREGORY THE GREAT.

AN OLD ENGLISH VERSION.
Ldited by ~~ or 362.0 _—

HENRY JAMES COLERIDGE
OF THE SOCIETY OF JESUS.

LONDON: OSE 14° CRRA
BURNS AND OATES,' PORTMAN STREET
AND PATERNOSTER ROW.
1874.
```

Half-title: `Quarterly Series.` / `NINTH VOLUME.` The editor's own account of the text (lines 966–1010) settles provenance:

> "It has been taken from a small duodecimo volume, printed in the beginning of the seventeenth century … it is dated January 1, 1608, and is signed P. W." … "In the present reprint all these additions are omitted, as well as the dedication and preface. The original translation has been scrupulously adhered to, except as to the spelling, which has been corrected, and as to places where the original was wrongly rendered."

So: **same translator as the 1911 (P. W., 1608), same wording, new type, spelling modernised, fewer than six lexical changes, and the non-Gregorian appendices (Augustine, Bernard, Eusebius, Sozomen, Evagrius) dropped.** That last point makes it *better* for import than the 1911, which carries them.

Parallel-text proof that this is the 1911's translation and not a different one — Book IV, end of ch. 57:

| 1874 (clean) | 1911 (same place, OCR) |
| --- | --- |
| `is that all may know how, if their sins be not ir-`<br>`remissible, that they may after death obtain pardon`<br>`and absolution for them by the oblation of the holy Sacrifice.` | `<£>t0£Otp.  I,  for  my  part,  do  verily  believe,  that  the`<br>`reason  why,  by  God's  providence,  this  thing  falleth  out`<br>`… is  that  all  may  know  how,  if  their  sins  be  not`<br>`irremissible,  that  they  may  after  death  obtain  pardon` |

Identical wording; only the blackletter speaker label differs.

---

## 2. Measurement method

The audit's rule, applied unchanged so the numbers line up with `docs/audits/2026-11-25-constitutions-severus-dialogues.md` §2: alphabetic tokens of **three or more letters**, found or not in `/usr/share/dict/words` (a `web2` symlink, 235,976 entries). Whole-file figures are given for comparability; body figures for the 1874 start at line 3076 (`BOOK THE FIRST`), which excludes Coleridge's 28-page introduction.

Two additions, because `web2` contains no inflections (`things`, `called`, `began`, `answered` are all absent) and therefore depresses every score: an **inflection-adjusted** coverage that also accepts `-s/-es/-ed/-ing/-ly` stems and de-doubled forms, and a **bad-line count** (lines of ≥4 tokens with >40 % OOV), which is dominated by footnote citation strings in every file.

```
dictionary coverage = (# tokens of ≥3 letters found in /usr/share/dict/words) / (# tokens)
heading readability = # of `^Chapter <TOKEN>` lines whose TOKEN is a plain cardinal or roman numeral
speaker markers      = # of lines beginning `PETER.` / `GREGORY.` (and the OCR variants in §6)
```

`measure2.py` / `adj.py` are in §10; both are 40 lines of stdlib Python.

---

## 3. Every identifier and edition tested

| # | Source · identifier | Edition | Translator | Bytes | Dict. cov. (whole file) | Headings readable | Speaker-marker lines | Verdict |
| ---: | --- | --- | --- | ---: | ---: | ---: | ---: | --- |
| 1 | IA `dialoguesofstgre0000henr` | **Coleridge, 1874**, Quarterly Series IX, Burns & Oates | P. W. 1608, reprint | 557,253 | **88.95 %** (body **89.81 %**, adj. **96.58 %**) | **145 / 148** chapters have a printed heading line; 133 parse to a numeral within edit-distance 1 | **236** | **USABLE** |
| 2 | IA `dialoguesofsaint00greg` | Gardner, 1911, Philip Lee Warner | P. W. 1608, reprint | 685,407 | 86.42 % | 180 `Chapter` lines; **1** parses; 79 of the 81 body headings are `Ctoo`/`Cftree`/`%>ix` | 0 | corrupt |
| 3 | IA `cu31924029222076` | 1911, Cornell copy | P. W. 1608, reprint | 684,924 | 86.17 % | 156 `Chapter` lines; **2** parse | 0 | corrupt |
| 4 | IA `PopeSt.GregoryTheGreatDialogues` | 1911, third scan (user upload) | P. W. 1608, reprint | 507,715 | 88.26 % | 97 `Chapter` lines; **0** parse | 0 | corrupt |
| 5 | IA `bim_early-english-books-…_the-dialogues-of-s-greg_…_1608` | 1608 folio (EEBO) | P. W. 1608 | 683,619 | 55.62 % | 38 `CHAPTER` lines; 5 parse | 0 at line start | corrupt |
| 6 | IA `bim_early-english-books-…_the-second-booke-…_1638` | 1638, **Book II only** | P. W. 1608 | 234,558 | 61.16 % | 14 lines; 8 parse | 0 | corrupt + incomplete |
| 7 | IA `DialoguesGregoryTheGreatPopeSt.O5089` | **Zimmerman, 1959**, Fathers of the Church 39 | Odo John Zimmerman | 556,265 | 87.92 % | `BOOK ONE–FOUR` + TOC clean; 0 `Chapter` lines | 303 | **in copyright** |
| 8 | IA `DialoguesGregoryTheGreatPopeSt.5089` | same scan, second upload | — | — | — | — | — | **HTTP 401** (login required) |
| 9 | IA `dialoguesofgrego00clorrich`, `dialoguesofgreg00cloruoft`, `IA41537328_0111` | Cloran, 1901 | — | — | — | — | — | not English (Anglo-Norman French) |
| 10 | HathiTrust (catalogue + babel) | — | — | — | — | — | — | **403, Cloudflare challenge** |
| 11 | en.wikisource.org | — | — | — | — | — | — | no transcription |
| 12 | ccel.org | — | — | — | — | — | — | no *Dialogues* (Pastoral Rule + Register only) |
| 13 | gutenberg.org | — | — | — | — | — | — | HTTP **503** (one attempt, 18 s) |

Row 7 opens with a garbled Greek/Latin frontispiece, which is why its first measured lines look like Latin; the body is English Zimmerman. It is the cleanest-structured English *Dialogues* on the Archive and the one text that must not be used.

Beyond the Advance Search sweep (`title:(dialogues) AND creator:(gregory)`, 51 records; `subject:("Gregory I, Pope, ca. 540-604")`, 58 records; `year:[1600 TO 1930] AND (dialogues OR dialogi)`, 45 records), the only pre-1930 English *Dialogues* on Internet Archive are rows 1–6. **There is no seventh.**

---

## 4. The same page at four quality levels

**1608 folio (55.6 %)** — long-s, blackletter, words run together:

```
ſuche tymeas Bonrfacru dwelt with his
mother, and wentabroade, that ſom-
tyme he cam home without his shirte
and oftentymes vvithourhis coate:for
```

**1638 quarto, Book II (61.2 %)** — the same folio type, worse scan:

```
Since my fir{t zeale of prin-.
;.nge this worke 1 haue han,
two notable obieftions : the faſt )
becauſe IT could not vſe means
```

**1911 Gardner (86.4 %)** — the body prose survives, the display blackletter does not:

```
Chapter  Ctoo :  of  iUbertmus,  prior  of  tfre  same  3t)t)Cp.
3t)t)Cp.  ^  (^rCffOrp,  The  reverent  man,  Libertinus,
Ip0t0t.  I  marvel  very  much  how  so  great  a  Bishop  could
Ip0t0t*  I  cannot  deny,  but  that  your  words  have  given
```

`Ip0t0t` is **PETER** and `3t)t)Cp.` is **GREGORY**; there is no rule that maps `Ip0t0t` to a word without knowing the book.

**1874 Coleridge (89.8 %)** — Book I, ch. 1:

```
BEING upon a certain day too much overcharged with the
troubles of worldly business, in which oftentimes men are
enforced to do more than of duty they are bound, I re-
tired myself into a solitary place, very fit for a sad and
```

Book IV, ch. 23 — a possession narrative, with its markers. Note the layout trap: the reply is printed *after* the next chapter heading, so the `Grecory.—` that opens ch. 24 is the answer to ch. 23's question.

```
PETER.—What is the reason, I beseech you, that
Almighty God suffereth them to be put to death whom
afterward He doth make known to the world, that they
were holy men and His dear servants ?

CHAPTER XXIV.
Of the death of the man of God that was sent to
Bethel.

Grecory.—Seeing we find it written that what death
```

The 1874's worst lines are not prose at all; they are the footnote and citation strings:

```
1 Tsaias lvii. ? Jerem. 1, ® Hocles, iii,
1St. Luke xvii. ° Philipp.i. 32Cor.v. 4Isai.Ixi, 5 Apoc., vi.
monks Anthony, Merulus,and Fohn
```

One dropped space in running prose (`writeth ; “As aman dieth, so do beasts die:`), no paragraph of gibberish anywhere in 11,580 body lines.

---

## 5. What the 1874 prints, for the importer

- **Four books**, divisions printed as `BOOK THE FIRST`, `BOOK THE SECOND` (OCR `Beeeook THE SECOND,`), `BOOK THE TH` (Third), `BOOK THE FOURTH`. Book II additionally prints `LIFE AND MIRACLES OF ST. BENNET.`
- **Chapter counts are the canonical 12 / 38 / 38 / 60.** Heading lines recovered: **I 12/12, II 37/38, III 36/38, IV 60/60.** The three absent heading lines are Book II ch. 3 and Book III ch. 7 and 10 — and in each case the printed **chapter title** survives at the boundary (`Of Andrew, Bishop of Fondi.` for III.7), so the division is recoverable by position without inventing a number.
- **Each chapter prints a heading line `CHAPTER N.` followed by a title/argument line**, then continuous prose. That title line is the natural `section_title` for the importer.
- **Speaker labels** are printed as `PETER.—` / `GREGORY.—` at the head of a speech. 236 lines carry one; the OCR variants form a closed, deterministic family (§6).
- **Running heads and page numbers are interleaved mid-sentence** (`The Holy Mystertes. 305`, `56 The Broken Steve.`, `240 Lhe Holy Deacon.`): ~125 short numbered lines to strip, and 509 hyphen-broken line ends to rejoin.
- **Body starts at line 3076** (`BOOK THE FIRST`). Lines 1–3075 are Coleridge's 28-page editorial introduction — not part of the *Dialogues* and must not be imported.
- The volume ends at Book IV ch. 60 (`Lorgiveness of Injuries. 307`), followed by the publisher's catalogue. Nothing is abridged: 87,838 body words, 27 occurrences of `possessed`, 69 of `devil`. Note for anyone building a phrase index: the 1608 translation never uses the word *exorcise* — the narratives are `possessed`, `vexed with a devil`, `delivered`.

---

## 6. Residual defects, and the exact fix for each

The 236 marker lines fall into five variant families. 154 of them need rewriting; the other 82 already read `PETER` (56), `GREGORY` (13), `Peter` (4) or a one-character variant of those.

| Defect | Count | Fix |
| --- | ---: | --- |
| `Grecory.—` for `GREGORY.—` | 101 | literal replace; the other `Gregory` spellings are already correct |
| `Preter.` / `Prter.` / `PeTER.` / `PreTER.` / `PrTeR.` / `PreteR.` for `PETER.` | 36 | any marker token matching `^p(re|ete|rte|et)` → `PETER` |
| `GrecorRy`, `GrEGORY`, `GREGoRY`, `GreGory`, `GreGoRyY`, `GrecorY` (case noise inside an otherwise correct word) | 17 | uppercase, then the `^gr(e|ec)` rule above |
| arabic/roman confusion `CHAPTER IL.` = II, `CHAPTER VIL.` = VII, `CHAPTER XIT.` = XII, `CHAPTER XY` = XV, `CHAPTER XVIBEI.` = XVIII, `CHAPTER XXXIT-` = XXXII | 10 lines | edit-distance match against I–LX; a naive parser reads `IL` as 49 and `VIL` as 44, so a tolerant parser is mandatory |
| chapter heading lines entirely lost | 3 | read the printed title line at the boundary (III.7 = `Of Andrew, Bishop of Fondi.`), or check the page image |
| padded spaces (`I  marvel  very  much`) | some lines | whitespace collapse — the 1874 is far less affected than the 1911 |

Nothing here requires transcription from images. Everything is a rule, a sequence, or a single 2-minute check against three page images already served by the Archive.

---

## 7. In copyright — name them and leave them

- **Odo John Zimmerman, *Saint Gregory the Great: Dialogues*, Fathers of the Church 39 (New York: Fathers of the Church, Inc., 1959).** IA `dialogues0000greg`, `fathersofchurchs0000sain`, `saintgregorygreat0000odoj`, `bwb_W8-BOE-038`, and — the trap — `DialoguesGregoryTheGreatPopeSt.O5089` (text readable, `Copyright © 1959, by` + `Imprimatur:` on the verso). Its `_djvu.txt` is the most structurally legible *Dialogues* on the Archive and must not be used.
- **Myra L. Uhlfelder, *The Dialogues of Gregory the Great. Book Two: Saint Benedict* (Indianapolis: Bobbs-Merrill, 1967)** — IA `dialoguesofgrego00greg`, Book II only.
- **Adalbert de Vogüé, *Dialogues*, Sources Chrétiennes 251/260/265 (Paris: Cerf, 1978–80)** — IA `dialogues0000greg_p0o3`, `dialogues0003greg`; French/Latin, copyright.
- Editions not on the Archive but named to keep the list closed: SVS Press, Penguin (abridged), Baronius Press, and the 2026 Chinese translation `dialogues-pope-gregory-great-chinese`. None carries a public-domain English text.

Public domain, for the record: Coleridge d. 1893; Gardner d. 1935; both volumes published before 1929.

---

## 8. Sources that answered nothing (each verified by request, 2026-11-25)

- **HathiTrust.** `catalog.hathitrust.org/Search/Home?lookfor=dialogues+of+st+gregory` → **403** Cloudflare managed challenge; `babel.hathitrust.org/cgi/ls?q1=…`, `/cgi/pt?id=…`, `/cgi/imgsrv/download/pdf?id=…` → **403** each, all serving `Just a moment…`. The JSON API host is alive (`catalog.hathitrust.org/api/volumes/brief/oclc/<n>.json` → 206 for a probe id) but without a record id and with the item host blocked no OCR text is reachable. **This needs a browser session; it was not attempted.** It may hold a second copy of the 1874, which would be welcome but is not necessary.
- **Wikisource.** `en.wikisource.org/w/api.php?action=query&list=search&srsearch=Dialogues of Gregory` returns Catholic Encyclopedia and EB1911 articles, NPNF epistles, and one two-page classroom extract (`Readings in European History/29`). **No transcription of the *Dialogues*.**
- **CCEL.** `ccel.org/ccel/gregory` lists only *On Pastoral Care* and the *Register* (epistles). Confirms NPNF2-13 has no *Dialogues*. Search for `dialogues gregory` returns unrelated titles.
- **Project Gutenberg.** `gutenberg.org/ebooks/search/?query=gregory+dialogues` → **503** (913 bytes). Not retried.
- **Google Books API.** HTTP **429**, `quota_limit_value: 0` — the endpoint is unusable from this key, so no viewability check was possible.
- **sacred-texts.com** and **quod.lib.umich.edu (EEBO-TCP)** → **403** Cloudflare.

---

## 9. If the 1874 had failed: the OCR re-run costing

Not needed, but measured so the option is priced:

| | 1874 (the answer) | 1911 Gardner |
| --- | --- | --- |
| page images | 362 | 380 (Cornell 366) |
| PDF / JP2 zip | 11.9 MB / 101.3 MB | 17.7 MB / 138.5 MB |
| current OCR | IA's pipeline (ABBYY), 96.6 % adjusted coverage | same pipeline, 93.5 % adjusted |
| re-OCR with tesseract 5 / ocrmypdf at 400 dpi | 6–12 min CPU; **little to gain** — body is roman type and already clean | 1–2 h; **uncertain** — the 81 numerals and the speaker labels are blackletter display type, which tesseract's default model fails on too; realistic recovery of the numerals 40–60 %, of the inline `Ip0t0t` labels near zero |
| what a human would still owe | nothing but the 3 boundary checks in §6 | transcribe 148 headings, 148 titles and every speaker label from images: 4–6 h |

The project's gates are therefore met by the 1874 **without** any re-OCR: every chapter has a printed, machine-readable heading or title, and speaker turns hang from printed labels that a two-line normaliser resolves.

---

## 10. Reproduction

```bash
cd /tmp && mkdir -p gd && cd gd

# metadata (text filenames, page counts, derivative sizes)
curl -s https://archive.org/metadata/dialoguesofstgre0000henr | python3 -m json.tool | head -40

# the text
curl -sL -o 1874.txt \
  https://archive.org/download/dialoguesofstgre0000henr/dialoguesofstgre0000henr_djvu.txt
wc -c 1874.txt                                    # 557253
shasum -a 256 1874.txt                            # f24b15c4ab1b19be83729069b8614e57e42ed200da16bb290a32c9066c099932

# page images, if any check is wanted
curl -sL -o 1874_jp2.zip \
  https://archive.org/download/dialoguesofstgre0000henr/dialoguesofstgre0000henr_jp2.zip   # 101,316,303 B
```

Every other file in §3 was fetched the same way from
`https://archive.org/download/<id>/<id>_djvu.txt` (the 1638 and 1608 items use their full
`bim_early-english-books-…` names from `archive.org/metadata/<id>`). Checksums of the six
English files measured:

```
f24b15c4ab1b19be83729069b8614e57e42ed200da16bb290a32c9066c099932  dialoguesofstgre0000henr_djvu.txt
b2a5bdced6ad033eb78fc2caa7d4d52820dd6bb7c6764b694eda60cb0ba3212a  dialoguesofsaint00greg_djvu.txt
e402466922287eb555cd5ceca8b8ca41a0a04b83946d7b8f06f45116f07744e1  cu31924029222076_djvu.txt
72750c0cfd1d1e28dbeef6fb344f6821d797667b9a13022cad16cbe433b13337  PopeSt.GregoryTheGreatDialogues_djvu.txt
a805017f9a89d17767c78bd503e573a235bb27a53c6dfc077af062c767410f9c  bim_…_1608_djvu.txt
d92051e3e9a5108d1f8bdd5b49d52949f09821f6ee587ca071478e576acdd845  bim_…_1638_djvu.txt
```

Measurement (the two scripts are `/tmp/measure2.py` and `/tmp/adj.py`; both reproduce §3 exactly):

```python
import re
W = {w.strip().lower() for w in open('/usr/share/dict/words')}      # web2, 235,976 entries
ok = lambda w: any(c in W for c in (w, w.replace("'s",""), w.replace("'",""), w.replace('-','')))
txt  = open(path, encoding='utf-8', errors='replace').read()
toks = [t.lower().strip("'-.") for t in re.findall(r"[A-Za-z][A-Za-z'\-]*", txt)
        if len(re.sub(r'[^A-Za-z]','',t)) >= 3]
coverage = 100 * sum(1 for t in toks if ok(t)) / len(toks)
# headings: ^[\W]{0,3}chap(?:ter|\.)?\s*([A-Za-z\d]{1,14})\s*$  → edit-distance match against I..LX
# speakers: ^[\W]{0,3}(token)\s*[.—-]{1,2}  with token matching ^(pete|pret|prte|pe|gre|grec)
```

For the 1874, `body_start = 3076`. Raw token counts: 78,411 whole file / 69,865 body; OOV types
1,865 before inflection folding, of which the ten commonest are `things`, `doth`, `called`,
`monks`, `words`, `grecory`, `souls`, `means`, `began`, `prayers` — nine inflections the
dictionary lacks and one OCR error.

---

## 11. Answer in one line

Import `dialoguesofstgre0000henr`. It is the 1608 P. W. translation, reset in 1874, complete in
four books (12/38/38/60), 87,838 words, with 145 printed chapter headings, a printed
title/argument for every chapter (including each of the three whose heading line the OCR lost),
and 236 speaker labels that normalise by rule. The 1911 scans remain corrupt; the 1959
Zimmerman translation remains in copyright.

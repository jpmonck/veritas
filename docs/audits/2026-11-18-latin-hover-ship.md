# Latin lemma hover: closing the blocker and shipping it

Measured 2026-11-19 against `f2b735f` plus this pass. The build is
`lib/data/latin-lemmas.json` (42,199 forms → 10,248 lemmas) from Whitaker's
Words; the card is `components/translate-layers-view.tsx`, gated by
`LATIN_LEMMA_HOVER`.

The previous pass stopped short of production for one stated reason: the
heard-word surface still told the reader Latin **has no lexicon**, and no gloss
is claimed, which the hover makes false. That copy lived in `locales/**`, which
that pass was not allowed to touch. This pass holds the locale pen, so the
blocker is closed here.

## 1. The stale copy, and what replaced it

Three strings on the same surface asserted, directly or by implication, that
Latin has no lexicon. All three are false once the flag is on and all three
would read as false denials while the flag is off. The replacement describes how
Latin is read, not whether a particular card is switched on, so it is accurate
in **both** flag states.

### `translate.heard.group.latinNote` (the key the previous audit named)

Before:

> Latin has no lexicon and no Strong’s numbers in this corpus. These are forms
> recorded in the Clementine Vulgate; no gloss and no Strong’s number is claimed
> for them.

After:

> Latin has no Strong’s numbers, so a word resolves by lemma — the dictionary
> headword its form belongs to — not by a numbered index. These are forms
> recorded in the Clementine Vulgate, matched here by sound; this list claims no
> gloss and no Strong’s number for them.

The no-gloss claim is now scoped to **this list** (which really does show no
glosses), and the lemma sentence describes the Latin reading path whether the
hover card is being served or not.

### `translate.heard.semantic.unavailable` (the same page’s meaning panel)

Before: *“Latin has no lexicon in this corpus, so no meaning match is
possible.”* The meaning search genuinely has no Latin catalogue, but the
sentence named the wrong reason and contradicted the lemma note beside it.

After: *“The meaning search has no Latin lexicon, so no meaning match is
possible. Only attested Vulgate forms are shown for Latin.”*

### `translate.lexiconNote` (the page footer)

Before: *“Every gloss shown here is a stored lexicon entry from BDB, TBESH or
TBESG.”* With the flag on, the Latin glosses are Whitaker’s, not one of those
three.

After: *“Every gloss shown here is a stored dictionary entry: BDB, TBESH or
TBESG for Hebrew, Aramaic and Greek; Latin glosses, where shown, come from
Whitaker’s Words. No gloss, Strong’s number or biblical text is generated for
this page.”*

`where shown` keeps the sentence true with the flag off, when no Latin gloss is
on the page at all.

### Locales

All five locales that carry the neighbouring `translate.*` keys were updated by
hand to the existing register and length: **`en`, `es`, `fr`, `zh`,
`zh-Hant`**. No locale was missing the block, so no fallback convention had to be
invented. `zh-Hant` keeps the traditional forms the existing copy uses (詞典,
詞形, 釋義, 讀音) and `zh` keeps the simplified ones.

English:

> Latin has no Strong’s numbers, so a word resolves by lemma — the dictionary
> headword its form belongs to — not by a numbered index. These are forms
> recorded in the Clementine Vulgate, matched here by sound; this list claims no
> gloss and no Strong’s number for them.

Spanish:

> El latín no tiene números de Strong, así que una palabra se resuelve por lema
> —la entrada del diccionario a la que pertenece su forma— y no por un índice
> numerado. Estas son formas registradas en la Vulgata clementina, emparejadas
> aquí por sonido; esta lista no afirma ninguna glosa ni número de Strong para
> ellas.

French:

> Le latin n'a pas de numéros Strong : un mot se résout par lemme — l'entrée de
> dictionnaire à laquelle appartient sa forme — et non par un index numéroté. Ce
> sont des formes relevées dans la Vulgate clémentine, rapprochées ici par le
> son ; cette liste n'affirme aucune glose ni aucun numéro Strong à leur sujet.

Simplified Chinese:

> 拉丁文没有 Strong 编号，因此词语按词目（lemma，即词形所属的词典条目）来读，而不是按编号索引。这些是克莱孟通俗译本中记录的词形，此处按读音配对；本列表不对它们主张任何释义或 Strong 编号。

Traditional Chinese:

> 拉丁文沒有 Strong 編號，因此詞語按詞目（lemma，即詞形所屬的詞典條目）來讀，而不是按編號索引。這些是克萊孟通俗譯本中記錄的詞形，此處按讀音配對；本列表不對它們主張任何釋義或 Strong 編號。

The component fallbacks in `components/heard-word.tsx` were changed to the same
English strings, so a locale that has not loaded the block cannot fall back to
the old denial.

## 2. The flag, proved both ways

`latinHoverFor(latin, text)` now holds the gate in `lib/latin/lemmas.ts`, and
`translateVerse` calls it. With the flag off it returns `null`,
`buildTranslateLayers` omits `latinHover` entirely (the key is not present, not
present-and-undefined), and the component renders `source.text` as one text
node.

`tests/latin/lemma-hover.test.ts` now covers, in both states:

| test | what it pins |
| --- | --- |
| production + unset → `null`; production + `1` → a hover | the flag's default and its override |
| explicit `0` outside production → `null` | the flag can be withdrawn without a deploy |
| non-Latin source and empty text → `null` | the field cannot appear on a non-Latin verse |
| flag off: `'latinHover' in layers.source === false` | the payload shape is the old shape |
| flag off: exact `<p …>In principio …</p>` markup, no `role="tooltip"` | **byte-identical** to today's rendered verse |
| flag off: absent field renders the same as explicitly `undefined` | no accidental new key in the output |
| flag on: seven tooltips for seven resolved words, lemma + parse + gloss | a Latin verse does render cards |
| proper name with no entry: bare `<span>Noë</span>`, four tooltips, no “unknown” | a failed lookup renders nothing |

`npx vitest run` → **204 files / 3,025 tests** (baseline 204 / 3,011; +14).
`npx tsc --noEmit` clean.

## 3. The card against its own data

Each claim in `2026-11-18-latin-lemma-hover.md` §2 was checked against the code
that renders it.

| claim | rendered from | verdict |
| --- | --- | --- |
| lemma | `LemmaRow.h` in the payload | yes |
| part of speech and parse | `LemmaRow.p` + `parses[parseIndex]` | yes |
| sense, verbatim, cut at a sense boundary | `LemmaRow.g`, written by `sense_text()` (whole sense groups, ≤ 120 chars; all 10,248 glosses non-empty, longest 80) | yes |
| how it was reached | `vias[viaIndex]`; note shown only when `via !== 'direct'` | yes, after the wording fix below |
| alternative readings | the remaining rows, in stored order | **was truncated to two; now all** |
| source line | **was a hardcoded string** | **fixed: now the payload's `source`** |
| failed lookup renders nothing | `segment.readings.length > 0` + `if (!best)` | yes |

Gaps fixed in this pass:

1. **Alternative readings were hidden.** `readings.slice(1, 3)` dropped the
   fourth reading, and 9,991 forms have four stored readings. That is exactly
   the ambiguity the card exists to disclose, so it now renders `slice(1)`
   (at most three alternatives). This also matters for `Maria`, below.
2. **The source line was hardcoded.** It printed *“Whitaker’s Words · no
   Strong’s number”* whatever the payload said. The work name is now
   `source.latinHover.source` from the data file:
   *“Whitaker’s Words, a Latin dictionary (WORDS 1.97F) · no Strong’s number.”*
   Only the “no Strong’s number” half is still a string, because it is the
   honesty statement, not a citation.
3. **Every attached suffix was called an enclitic.** Of the 20 `via` values,
   only `-que`, `-ne`, `-ve`, `-cum`, `-met`, `-dem`, `-dam` and the like are
   particles; `-modi` (`huiusmodi`) and `-familias` (`paterfamilias`) are
   tackons. The note now says “an attached particle or suffix”, which is true
   for all of them.
4. **`in  PREP` was printed as a headword.** The builder appends Whitaker’s
   part-of-speech marker to all 49 indeclinable prepositions, and the card
   printed it twice (once in the headword, once on the parse line).
   `displayHeadword()` in `lib/latin/lemmas.ts` collapses the whitespace and
   drops a trailing `PREP`; nothing else in the headword is rewritten. The
   generated JSON is untouched, so a future builder rebuild can fix the same
   line at source.

Not changed, and why: a capitalised surface form can be a homograph of a
common noun. `Maria` has four readings, and the dictionary’s frequency order
puts `mare, maris` (sea) first; `Maria, Mariae` is the fourth and is now shown
rather than truncated. Reordering by lemma case would make the note (“the first
is the commonest reading in the Vulgate”) false, so the card keeps the measured
order and discloses the alternatives. `Joseph`, `Abimelech` and `Noë` have no
entry and stay plain text. `Moyses` **does** have a Latin entry
(`Moyses, Moysis`) and therefore gets a card — that is the dictionary being
quoted, not a name being invented.

## 4. Measured, not written

No row was read or written to change any of this. The snapshot was re-measured
read-only after the last code change:

```
cached_translations rows       31,354
prose digest                   0d2b9a50a1470f0ba205a043ddfeb63a1f0e7b6074727fea714b93ebec42fb29
metadata digest                311af09f35b3156f864a9fdc5fc59b962fc912076c0929ba83962620c4887b56
```

Both digests match the baselines in `AGENTS.md` and in the previous audit.

## 5. Production

`LATIN_LEMMA_HOVER` is not present in the Vercel project's environment. The
default is `NODE_ENV !== 'production'`, so previews and local development have
had the card since `f2b735f` and production has not.

Enabling requires two ordered actions: the copy fix must be live first, then the
variable must be set for `production` and a new deployment built (Vercel does
not re-snapshot environment variables on an existing deployment). The result is
recorded at the end of this file.

### Result: enabled, and verified

1. `9db5d10` deployed to production (`dpl_4rerK2kiwpm8Qf33HqzH2kdMYTq9`,
   READY). With the flag still unset, the live page served the new copy and
   **0** tooltips on a Latin verse — the copy fix is not conditional on the
   card.
2. `LATIN_LEMMA_HOVER=1` was created for the `production` target only
   (type `plain`, not a secret).
3. `9db5d10` was built again (`dpl_ByrmnKt8reR5DTA16yWBvzSfpeVH`, READY) so
   the build picked up the variable.

Spot check against `https://www.veritasapp.au`, 2026-11-19:

| verse | result |
| --- | --- |
| Genesis 1:1 (`In principio creavit Deus cælum et terram.`) | **7 tooltips** for 7 words; `principio` → `principium, principi(i), dative singular — beginning;`; `In` → `in` (no `PREP` marker); **0** empty cards |
| Genesis 6:9 (`Noë`) | `Noë` renders as a bare `<span>Noë</span>`; 14 tooltips on the other words, still **0** empty cards |
| Matthew 1:16 (`Joseph`) | `Joseph` renders bare; 13 tooltips on the other words |
| John 1:17 (`Moyses`) | a card is shown, `Moyses, Moysis`; Whitaker’s does carry this Latin name, so this is the dictionary being quoted, not a name invented |
| heard-word surface | new `latinNote`, meaning-panel and footer copy all live; the old “Latin has no lexicon” strings return **0** matches |

The card footer in production reads
`Whitaker’s Words, a Latin dictionary (WORDS 1.97F) · no Strong’s number`,
which is the payload’s own `source` field, not a string in the component.


## Files

- `locales/{en,es,fr,zh,zh-Hant}/translate.json` — three strings each
- `components/heard-word.tsx` — the same English fallbacks
- `components/translate-layers-view.tsx` — all readings, data-driven citation,
  tackon wording
- `lib/latin/lemmas.ts` — `displayHeadword`, `latinHoverFor`
- `lib/services/translate-view.ts` — uses `latinHoverFor`
- `tests/latin/lemma-hover.test.ts` — 12 new tests
- `tests/services/heard-word.test.ts` — 2 new copy tests

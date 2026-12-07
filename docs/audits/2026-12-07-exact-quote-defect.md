# A verbatim quotation returns every verse except the quoted one (measured 2026-12-07)

The single most damaging retrieval defect found this week. A reader who quotes
the text word-for-word gets eight verses that merely repeat one common noun, and
the verse they quoted is not among them.

## The measurement

One process per question, `buildStudyPacket(q, 'AIV', '', { mode: 'study' })`,
on `69da22a` (behaviour unchanged since `564964c`; none of this week's curated
arms touch it).

| question | what the corpus stores | what retrieval returned |
| --- | --- | --- |
| `I am the bread of life` | John 6:35, verbatim | 8 `bread` verses: Leviticus 22:11, 1 Kings 17:12, 1 Corinthians 11:26, Genesis 21:14, 2 Samuel 3:35, **John 6:58**, Judges 19:5, 1 Chronicles 23:29 |
| `I am the vine` | John 15:5, verbatim (John 15:1 is "the *true* vine") | 8 `vine` verses, **none from John 15**: Ezekiel 15:6, Hosea 2:12, Deuteronomy 32:32, Judges 9:13, Genesis 40:10, Luke 13:7, Haggai 2:19, 2 Kings 18:31 |
| `the lamb of God` | John 1:29, verbatim | 8 `lamb` verses, **none from John 1:29**: Leviticus 22:27, 1 Samuel 7:9, Revelation 12:11, Numbers 29:20, 2 Chronicles 29:21, 2 Samuel 12:3, Genesis 21:30, Exodus 12:4 |
| `I am the light of the world` | John 8:12, verbatim | 8 `light` verses, **none from John 8:12**: 2 Corinthians 4:6, Isaiah 9:2, 1 Samuel 29:10, 2 Kings 20:10, Psalms 13:3, Isaiah 60:1, 1 John 1:7, Acts 12:7 |
| `I am the good shepherd` | John 10:11, verbatim | 8 `shepherd` verses, **none from John 10**: Revelation 12:5, 1 Samuel 17:34, Psalms 49:14, Exodus 2:17, Luke 2:15, Amos 3:12, 1 Peter 5:2, Matthew 2:6 |
| `the good shepherd` | John 10:11, 10:14 | same 8, none from John 10 |
| `the good shepherd lays down his life` | John 10:11 | **John 10:11** — correct |
| `my sheep hear my voice` | John 10:3, 10:27 | **John 10:3, John 10:27** — correct |

Every quoted verse was re-read from `cached_translations`
(`translation_style = 'theological'`, `generation_mode = 'auto'`) before this
table was written; all seven are present verbatim, so this is a retrieval
defect and not a corpus gap.

## Mechanism

The query is built from **selected topic terms**, and the selector drops the
words that carry the distinction. `good`, `world` and `life` are registered as
light or generic (`TOPIC_LIGHT_WORDS` holds `good`, `world`, `bible`,
`scripture`, `people`, `time`, …), so:

- `I am the bread of life` → `['bread']`
- `I am the light of the world` → `['light']`
- `the lamb of God` → `['lamb']`
- `I am the good shepherd` → `['shepherd']`
- `I am the vine` → `['vine']`

The phrase reader then cannot rebuild the phrase either: `judgedPhrase`
requires every word of the run to be a selected term or in `TOPIC_PHRASE_GLUE`,
and `of`, `the`, `I`, `am` are glue while `life` and `good` are not selected, so
the longest run collapses to the single generic noun. The query that survives is
the one word that every unrelated verse also contains.

The two correct rows are the control that proves the mechanism: `lays down`
survives selection, so `shepherd lays down` is a distinctive two-term AND and it
finds John 10:11; `sheep hear` likewise finds John 10:3 and 10:27. **The defect
appears exactly when the distinctive words are the light ones.** That is why it
hits the most famous self-designations in the New Testament and misses ordinary
prose.

## Why this outranks the other defects fixed this week

The book-name, event-name and story-name defects all concern a name the corpus
never prints; each needed a curated map because no lexical read could answer.
This one is the opposite and therefore worse: **the text is stored, the reader
quoted it, and the retrieval steps around it.** A curated map cannot fix it in
general because there is no finite list of quoted phrases; the fix must be in
how a question is read.

## The fix to build (not built here)

An **exact-quote arm**, tried before the topic plan and only as a miss path:

1. Take the question's content words in order, allow the glue words between them,
   and form the longest candidate phrase of at least three words.
2. Read `cached_translations` for that phrase as an AND-of-words contained in one
   verse (the SQL the corpus already supports; measured: `%good shepherd%` returns
   exactly John 10:11 and John 10:14, 2 rows).
3. Serve the rows only when the phrase is **rare** — a small row ceiling, to be
   measured; a phrase that matches 200 rows is not a quotation and must fall
   through to today's ranking.
4. Keep the whole arm behind the existing outside-subject test, so `the lamb of
   God in Revelation` stays a topical question.

This is the same shape the repo already trusts twice: `searchChurchWriters`
tries all terms and widens only on a miss, and `topicQueryPlan` reads the anchor
phrase first and its fallbacks only when the phrase has no candidate. Here the
phrase is simply built from words the selector discarded.

Do not implement this by adding `good`/`life`/`world` back to the selected terms
wholesale: those words are light precisely because they appear in thousands of
verses, and un-lighting them re-opens the "eight verses that print *like*"
defect that `TOPIC_LIGHT_WORDS` exists to prevent. The distinction is the *whole
phrase's* rarity, not any single word's weight.

## What the story index got wrong about this

`docs/audits/2026-12-07-story-name-index.md` refused *the good shepherd* with the
reason "`shepherd` prints, so the lexical path already answers it". The
measurement above shows the lexical path answers a different question: it returns
eight verses containing *shepherd*, none of them from John 10. A word printing is
not the same as a question being answered — the same mistake the book-name row
made for *acts*. Whether *the good shepherd* belongs in the story index is a
separate question; it is a discourse rather than a narrative, so an exact-quote
arm is the more honest home for it, and the story map does not need it.

## The rarity measurements that make the fix safe (2026-12-08)

I told the reader this defect carried "higher guard risk than anything shipped
tonight" before measuring it. Measured, that was wrong: the exact-quote arm is
the **lowest**-risk change of the week, because the ten guards and the five
quotations separate cleanly on a single axis — how many stored rows contain the
phrase. Counts below are `cached_translations` at
`translation_style = 'theological'`, `generation_mode = 'auto'`, Postgres
`%phrase%` containment, measured 2026-12-08.

| phrase the arm would query | rows | under a ceiling of 5 |
| --- | ---: | --- |
| `bread of life` | 2 | **fires** |
| `lamb of god` | 2 | **fires** |
| `good shepherd` | 2 | **fires** |
| `light of the world` | 3 | **fires** |
| `resurrection and the life` | 1 | **fires** |
| `true vine` | 1 | **fires** |
| `i am the vine` | 1 | **fires** |
| `find rest` (guard 4) | 7 | falls through |
| `holy spirit` (guard 5) | 94 | falls through |
| `burnt offering` (guard 6) | 269 | falls through |
| `the vine` | 65 | falls through |

Every quotation is 1–3 rows; the three guard phrases that could collide are
**7, 94 and 269**. A rarity ceiling of **5** therefore fixes all five
quotations and leaves guards 4, 5 and 6 byte-identical by construction — the
same "identical by construction, not by a suppression rule" property the
pastoral arm already relies on. The ceiling must be **≤ 6**: at 7,
`find rest` would fire and move guard 4. That is the single number the fix must
not loosen, and it is worth pinning in a test rather than a comment.

**A correction to my own table above.** I recorded `I am the vine` as "John
15:1, verbatim". That is wrong: John 15:1 reads "I am the *true* vine", and the
literal phrase "I am the vine" is **John 15:5** ("I am the vine; you are the
branches"). The exact-quote arm finds 15:5 for the literal quote and 15:1 for
`true vine`, which is the correct answer in both cases — exact matching is more
precise here than my hand-written table was. The defect itself is unchanged
(the returned eight verses contain neither).

**The inherent limit, which is not a bug.** The arm fixes a quotation that the
corpus renders **verbatim**. A paraphrased quotation cannot be fixed by exact
matching and must not be forced to fit: a reader who says "I am the vine" when
the text says "I am the true vine" is quoting loosely, and the honest answer is
the ranked topical path, not a silently substituted verse. So the fix's scope is
"quotes the stored text", and the residual for loose quotes belongs to ranking.

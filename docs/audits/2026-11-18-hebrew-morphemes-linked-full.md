# Finishing the linked Hebrew morpheme split: the whole writable class

> **Superseded by the 2026-11-18 Aramaic clitic repair:** the state table below (125,732 / 199 / 1) is now 125,926 `linked` / 6 `no_lexicon_entry` / 0 `unresolved` (measured 2026-11-19).

**Date:** 2026-11-18
**Base:** `4312a19` (the gloss-cleaning worker's commit; this work adds no code)
**Scope:** `public.hebrew_occurrence_morphemes` only. No `hebrew_occurrences`
row was updated, no `cached_translations` row was touched, no prose was
written, no model was called. `scripts/backfill-hebrew-morphemes.ts` and
`scripts/lib/hebrew-morphemes.ts` are unchanged — the classifier's rules are
exactly the ones proven on Genesis 1–3 and the Psalter.
**Cost:** $0. One dry run and 41 apply runs of the existing script.

---

## 1. The answer

The whole writable class is now written: **54,724 linked occurrences,
113,936 child rows**, with **zero boundary errors** and **zero invariant
failures**. 51,814 of those occurrences (107,974 rows) were new tonight; the
other 2,910 (5,962 rows) were the Genesis 1–3 / Psalter slice re-upserted
unchanged.

The table now holds **125,932 rows over 60,675 occurrences**:

| state | rows | occurrences |
| --- | ---: | ---: |
| `linked` | 125,732 | 60,577 |
| `no_lexicon_entry` | 199 | 97 |
| `unresolved` | 1 | 1 |

Every occurrence that has children reconstructs its stored `form` exactly, no
`(occurrence_id, morpheme_index)` is duplicated, no `linked` part lacks a real
`hebrew_words` row, and every stem part is the word its occurrence is already
linked to. The three honest states are still distinguishable and the counts of
the two "gap" states are unchanged from before the run (199/97 and 1/1 — the
same rows the unlinked pass recorded on 2026-11-13).

The 244,832 occurrences that remain deferred were not swept in. Their reasons
are listed in §7.

---

## 2. Independent verification of the contract (before writing)

I did not take the previous audit's word for it. Two checks ran against live
data:

### 2.1 Fresh sample: 1,500 writable occurrences, 37 books

Deterministic stride (34) through the 51,814 writable candidates outside
Genesis 1–3 and Psalms, re-read from the database by id (not from the census
page) with their `hebrew_words(lemma,strongs_number)` embed. On every one:

| Check | Result |
| --- | --- |
| every part list reconstructs the stored `form` exactly | 1,500 / 1,500 |
| unique `(occurrence_id, morpheme_index)`, indices 1…n with no gap | 1,500 / 1,500 |
| every `linked` part's `hebrew_word_id` exists in `hebrew_words` | 1,500 / 1,500 |
| every non-stem part's row's `strongs_number` equals the candidate the classifier claimed (reverse lookup, not the forward map) | 1,500 / 1,500 |
| stem part's `hebrew_word_id` === the occurrence's own `hebrew_word_id` | 1,500 / 1,500 |
| exactly one lexical part, and it is last | 1,500 / 1,500 |
| every clitic surface spells its role, under an **independent copy** of the consonant table (`C`=ו, `R`=בכלמ, `Td`/`Ti`=ה, `Tr`=ש, `To`=את/אות, `Rd` folded to `R`) | 1,500 / 1,500 |
| **failures** | **0** |

Stem-vs-lemma in that sample: 1,048 stems match their lemma's consonants
byte-for-byte, 452 are inflections or spelling variants (69.9 % match, the
same ratio as the corpus).

### 2.2 Whole corpus, whole plan

The same harness classified all 299,556 linked occurrences and checked every
one of the 113,936 planned child rows for the same invariants, plus
`linked_without_stem` (a linked occurrence whose plan has no lexical part).
**0 failures.** That is a check on the plan that was about to be written, not
a sample of it.

### 2.3 The data already in the table

Before writing anything, all 8,861 existing occurrences with children were
checked in SQL: `string_agg(surface,'/' order by morpheme_index)` equalled the
stored `form` for all of them, `max(morpheme_index) = count(*)` for all of
them, and `duplicate_keys`, `orphan_rows`, `linked_without_entry` and
`dangling_word_ids` were all 0. So the invariant held on the data written on
2026-11-17 as well as on the plan.

---

## 3. Dry-run reconciliation

`npx tsx scripts/backfill-hebrew-morphemes.ts --scope=linked` (no writes):

```
linked occurrences classified: 299556
  by source language:  hebrew 294825, aramaic 4731
  by split kind:       deferred 244832, clitic_stem 54724
  morpheme_linked   54724
  child rows to write: 113936
  occurrences receiving child rows: 54724
  stem consonants equal the linked lemma: 38629
  stem consonants differ from the linked lemma: 16095
  boundary failures: 0
```

Against the projection in the brief:

| | Projected | Measured | |
| --- | --- | --- | --- |
| writable occurrences | 54,724 total / 51,814 remaining | 54,724 / 51,814 | exact |
| child rows | 113,936 total / 108,974 remaining | 113,936 / **107,974** | see below |
| deferred | 244,832 | 244,832 | exact |
| boundary failures | 0 | 0 | exact |

**The remaining child-row figure in the brief is 1,000 high.** The measured
whole-corpus plan is 113,936 rows, and the applied slice is 5,962 rows
(confirmed below), so the remainder is **107,974**, not 108,974. The same
slip is in the previous audit's §8 (`113,936 minus 5,962` stated as 108,974).
The occurrence figures are right. Nothing was written on the strength of the
wrong number: the script writes by book and reports its own plan per batch,
which is what §5 records.

The applied slice was re-measured rather than assumed, because another worker
was active tonight:

| Slice | Occurrences | Rows |
| --- | ---: | ---: |
| Genesis 1 | 111 | 240 |
| Genesis 2–3 | 168 | 348 |
| Psalms | 2,631 | 5,374 |
| **Total** (`created_at` 2026-11-17 14:xx) | **2,910** | **5,962** |

So 54,724 − 2,910 = **51,814** occurrences and 113,936 − 5,962 = **107,974**
rows were outstanding, which is what the runs wrote.

**The ±1 in stem-vs-lemma is explained.** The previous audit recorded 38,628
equal / 16,096 different; this run measured 38,629 / 16,095. The total is
unchanged (54,724). The cause is the `hebrew_words` repair another worker
landed tonight: H5868's lemma went from `עוֹנָה` (a neighbour's word) to
`עֲיָם`, and its one writable occurrence's stem now matches its lemma. That is
+1 equal, −1 different, and it is a correct repair, not drift in the
occurrence rows. No `hebrew_occurrences` row changed: the total is 305,507
(299,556 linked + 5,951 unlinked) before and after.

---

## 4. What was applied, in which batches

Batch = one book (`--book=NAME`), which is a bound the script already enforces.
There were 39 book runs in 10 groups; a SQL verification pass ran after each
group, and the script runs its own `verifyWritten` after every run. **No run
exited non-zero and none reported a boundary failure.** A boundary failure
aborts the run before anything is written, so "exit 0 + `Done: child rows
written and verified against the plan.`" is a per-batch zero.

Per-book plan (identical to the harness's independent per-book census, and to
the batch's own `child rows to write`):

| Book | Occ | Rows | Book | Occ | Rows |
| --- | ---: | ---: | --- | ---: | ---: |
| Genesis | 3,114 | 6,415 | Isaiah | 2,618 | 5,531 |
| Exodus | 3,154 | 6,536 | Jeremiah | 3,913 | 8,144 |
| Leviticus | 2,555 | 5,269 | Lamentations | 206 | 415 |
| Numbers | 3,372 | 6,964 | Ezekiel | 3,230 | 6,754 |
| Deuteronomy | 2,768 | 5,827 | Daniel | 501 | 1,088 |
| Joshua | 2,175 | 4,566 | Hosea | 298 | 629 |
| Judges | 1,807 | 3,705 | Joel | 161 | 342 |
| Ruth | 212 | 430 | Amos | 352 | 720 |
| 1 Samuel | 2,365 | 4,880 | Obadiah | 52 | 106 |
| 2 Samuel | 2,057 | 4,250 | Jonah | 127 | 261 |
| 1 Kings | 2,636 | 5,446 | Micah | 239 | 491 |
| 2 Kings | 2,305 | 4,745 | Nahum | 68 | 142 |
| 1 Chronicles | 2,078 | 4,407 | Habakkuk | 102 | 206 |
| 2 Chronicles | 3,182 | 6,744 | Zephaniah | 144 | 296 |
| Ezra | 624 | 1,359 | Haggai | 152 | 312 |
| Nehemiah | 1,219 | 2,615 | Zechariah | 668 | 1,389 |
| Esther | 881 | 1,832 | Malachi | 107 | 232 |
| Job | 907 | 1,888 | Psalms | 2,631 | 5,374 |
| Proverbs | 779 | 1,617 | Song of Songs | 262 | 530 |
| Ecclesiastes | 703 | 1,479 | | | |

Sum: **54,724 occurrences / 113,936 rows**. Because the Genesis and Psalms
batches include the 2,910 occurrences already written, the net insert is
51,814 / 107,974; the table went from 17,958 rows / 8,861 occurrences to
**125,932 / 60,675**, which is exactly the plan.

Per-group SQL verification (`rebuild_bad`, `index_gap`, `stem_bad`,
`dangling`, `strongs_bad`) returned **zeros for every book in every group**.

The 2,910 re-upserted rows did not change shape: Psalms still has 3,054
occurrences with children (2,631 linked-pass + 423 unlinked-pass) and Genesis
3,584 (3,114 linked-pass + 470 unlinked-pass), both exactly
previous + (plan − already-written).

---

## 5. Idempotency

The same two batches were re-run after the whole set was written:

| Batch | Rows / occurrences before | Re-run | Rows / occurrences after |
| --- | --- | --- | --- |
| Obadiah | 120 / 59 | wrote 106/106, `verifyWritten` passed | 120 / 59 |
| Jeremiah | 8,936 / 4,307 | wrote 8,144/8,144, `verifyWritten` passed | 8,936 / 4,307 |
| **table total** | **125,932 / 60,675** | | **125,932 / 60,675** |

Rewrites, not inserts. `created_at` is untouched by an upsert, so the rows
that carry tonight's timestamp still number 107,974 and the 2026-11-17 slice
still numbers 5,962 — the split in the table is still exactly three cohorts
(11,996 unlinked / 5,962 first linked slice / 107,974 this run), which is a
second, independent way to see that the re-run added nothing.

---

## 6. Final coverage and state distribution

| | Rows | Occurrences |
| --- | ---: | ---: |
| `linked` — lexical part | 54,724 | 54,724 |
| `linked` — preposition | 36,414 | 36,292 |
| `linked` — article | 23,660 | 23,660 |
| `linked` — suffix pronoun | 5,852 | 5,852 |
| `linked` — conjunction | 4,290 | 4,290 |
| `linked` — particle | 792 | 792 |
| `no_lexicon_entry` — suffix pronoun | 96 | 96 |
| `no_lexicon_entry` — preposition | 92 | 92 |
| `no_lexicon_entry` — object marker | 6 | 6 |
| `no_lexicon_entry` — conjunction | 5 | 5 |
| `unresolved` — lexical | 1 | 1 |
| **Total** | **125,932** | **60,675** |

- **Writable class covered: 54,724 / 54,724 = 100 %.** Every occurrence the
  dry run called `morpheme_linked` now has children; there is no writable row
  left, and no writable row that produced a `no_lexicon_entry` or
  `unresolved` part.
- Linked occurrences with children: 54,724 / 299,556 = **18.27 %**.
- All occurrences with children: 60,675 / 305,507 = **19.86 %** (the other
  5,951 are the unlinked rows the first pass covered).
- The `lexical` count equals the covered-occurrence count exactly — one stem
  per covered occurrence — which is the expected shape, not a coincidence.

Integrity, measured after every write:

```
total_rows 125932   occurrences_with_children 60675
rebuild_bad 0   index_gap 0   duplicate_keys 0   orphan_rows 0
stem_bad 0   linked_without_stem 0
linked_without_entry 0   dangling_word_ids 0   strongs_mismatch 0
```

`stem_bad` is checked only for occurrences with a link (the unlinked pass has
no stem to compare), and it compares the one `role='lexical'` child to the
parent's `hebrew_word_id`.

---

## 7. Sub-classes declined, and one measured finding

Nothing was added to the classifier. The 244,832 deferred occurrences,
measured this run by reason class:

| Class | Occurrences |
| --- | ---: |
| no bound prefix before the stem (`HNp`, `HNcmsa`, `HNcmsc`, `HV…` with the stem first) | 127,640 |
| Hebrew pronominal suffix (`Sp…`, possessive on a noun or object on a verb) | 39,177 |
| vav immediately before the stem (`HC/V…`, `HC/N…`) | 36,143 |
| head word is itself a bound component (`HR`, `HTo`, `HC`, `HTr`) | 35,293 |
| Aramaic row — no H90xx series in `aramaic_words` | 4,731 |
| other: two lexical segments, almost all `/Sd`, `/Sh`, `/Sn` | 1,848 |
| **Total** | **244,832** |

Every one of these is declined for the reason the classifier already states,
and I did not raise a number by relaxing a rule.

Two corrections to the previous audit's deferred table, both measured:

- Its "pronominal suffix 45,183" does not reconcile. The linked corpus has
  39,638 `Sp` occurrences (39,177 Hebrew + 461 Aramaic, the Aramaic ones
  counted in the Aramaic class); the whole table has 45,586, of which 5,948
  are in the unlinked rows the first pass already handled. 39,177 is the
  linked Hebrew suffix class.
- Its "`HTo` 7,053 / `HC` 5,767 / `HR` 10,715 / `HTr` 4,823" are correct
  individually; they sum into the 35,293 "head is a bound component" class
  above.

**One finding worth recording, not acted on.** The lexicon *does* have the
series the suffix class needs: H9020–H9029 are explicitly "personal
possessive pronoun — suffix for nouns, adjectives", H9030–H9039 are the
object series "for prepositions and verbs", H9040–H9049 the subject series,
and H9011/H9012/H9013 are directional hé, paragogic hé and paragogic nun —
which is exactly the `/Sd`, `/Sh`, `/Sn` tail behind the 1,848 "other" rows.
So a *different* classifier could in principle split the 39,177 suffix rows
by stem type (N/A → possessive, V → object) and the 1,848 by tail type.

I did not do it, for two reasons that are about evidence rather than budget:

1. Reconstruction proof would be free and therefore weak here. The `/` walk
   guarantees the parts sum to the form no matter which series is chosen; what
   needs proving is the *series choice*, and a wrong series is exactly the
   failure mode the brief warns about on the reader's most-used words. The
   real evidence would be gender/number/state agreement between the `Sp` tag,
   the chosen H902x/H903x lemma (ךָ vs ךָּ, הוּ vs וֹ), and the stem's own
   entry — a per-sub-class audit, not a boundary check.
2. It is a classifier change, and the brief asks for it to be a distinct,
   separately reported change with whole-sub-class proof. Finishing the
   writable class did not require it, and doing both in one pass would have
   made the zero-boundary claim above carry a second, weaker claim.

The measured class sizes above are the starting census for that future pass.

---

## 8. Reproduction

```
# nothing written; expect 54,724 writable / 244,832 deferred / 113,936 rows / 0 boundary failures
npx tsx scripts/backfill-hebrew-morphemes.ts --scope=linked

# any one book, idempotent (this is what each of the 39 batches was)
npx tsx scripts/backfill-hebrew-morphemes.ts --scope=linked --book=Jeremiah --apply

# the whole class at once, if a single run is ever preferred
npx tsx scripts/backfill-hebrew-morphemes.ts --scope=linked --apply --all
```

Independent verification used a scratch harness (`scripts/tmp/`, untracked):
it re-reads a deterministic sample and every planned row, and rejects the
sample on any reconstruction, uniqueness, resolution, reverse-Strong's or
stem-identity failure. The SQL used for the per-group passes is:

```sql
with r as (
  select o.id, o.form,
         string_agg(m.surface,'/' order by m.morpheme_index) parts,
         count(*) n, max(m.morpheme_index) maxi,
         max(o.hebrew_word_id::text) link,
         max(case when m.role='lexical' then m.hebrew_word_id::text end) stem
  from public.hebrew_occurrences o
  join public.hebrew_occurrence_morphemes m on m.occurrence_id=o.id
  group by o.id,o.form)
select count(*) occ,
       count(*) filter (where parts<>form) rebuild_bad,
       count(*) filter (where maxi<>n) index_gap,
       count(*) filter (where stem is distinct from link) stem_bad
from r;
```

Read side: `/api/bible/chapter-lexicon?book=Genesis&chapter=1` and
`/api/bible/verse-unit?reference=Genesis%201:1`. No reader code changed
tonight, so a linked occurrence that carries children now renders its head
gloss **and** its parts wherever the reader already fetched them; the fetch
gate is the code deployed in `ff0b8ee`.

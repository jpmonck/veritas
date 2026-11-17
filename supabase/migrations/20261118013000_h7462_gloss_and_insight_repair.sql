-- The 2025-11-07 overwrite of H7462 also reached two pieces of reader-visible
-- prose, not just the transliteration column repaired on 2026-11-17.
--
-- The row for H7462 (רָעָה, "to pasture, tend, graze") was replaced with the
-- row for H1044 (בֵּית־עֵקֶד, "Beth-eked of the shepherds"), a place named
-- twice, at 2 Kings 10:12 and 10:14. The 2026-11-17 repair restored `lemma`
-- and `transliteration`; it did not touch `definition`, which still opened
-- with the place-name gloss. `chapterGloss`/`shortGloss`/`fullGloss` read the
-- first line of `definition` directly, so every reader who opened a verse
-- containing H7462 was shown
--
--     רֹעִי  H7462  ra.ah  gloss: "House of Shepherds"
--
-- at Psalm 23:1, Genesis 4:2, Ezekiel 34:2 and the rest of the 139 verses that
-- carry the word (verified live against /api/bible/verse-unit,
-- /api/bible/chapter-unit and /api/bible/chapter-lexicon on 2026-11-18).
--
-- Statement 1 repairs the lexicon head. Three fragments are H1044's and are
-- removed; everything H7462's own apparatus says is left byte-for-byte:
--
--   · the head line, replaced by the senses the entry's own body states
--     (`1) to pasture, tend, graze, feed`, `1) to associate with, be a friend
--     of`) — the head had carried H1044's place name and a duplicated,
--     half-copied gloss beside it;
--   · `perh. "binding-house of the shepherds"`, H1044's BDB gloss spliced into
--     the Ra'ah = "pasturing" line;
--   · the BDB n.pr.loc block appended before H7462's own `[]..;— vb. denom`
--     entry. `BDB:` itself is kept so the surviving apparatus still opens the
--     same way.
--
-- `part_of_speech` and `gender` are H1044's too: the row says `noun` with
-- gender `l` (the 806 place/proper nouns that carry it), while all 1,616
-- Hebrew verbs in this table have a null gender. Both are corrected.
--
-- `Usage: … pastor, shearing house, shepherd …` is deliberately left alone.
-- "shearing house" is in Strong's own H7462 usage list, because the KJV tags
-- the phrase at 2 Kings 10:12 to this number; it is source data, not the
-- overwrite.
--
-- Statements 2 and 3 remove one insight each. Both insights are fabrications
-- *about the corrupted transliteration* — each quotes the pre-repair form that
-- the 2026-11-17 repair replaced, which is also the proof that these rows were
-- generated from the defective source:
--
--   · Zechariah 11:15 `insights[1]` invents a textual variant. It claims the
--     received Hebrew reads בֵּית־עֵקֶד הָרֹעִים and that the Masoretic Text
--     reads כְּלִי רֹעֶה אֱוִלִי "while the transliteration supplied reflects a
--     different reading". There is no variant: the verse reads כְּלִי רֹעֶה
--     אֱוִלִי, and the transliteration the insight quotes (`ke.li bet-e.qed
--     ha.ro.im e.vi.li`) was this database's own error.
--   · Psalms 80:13 `insights[2]` tells the reader that the Hebrew phrase
--     "in the transliteration is not part of this verse but likely a marginal
--     note or from a different verse". The transliteration was wrong; the
--     verse is not.
--
-- The insight is removed rather than rewritten: every true sentence about the
-- verse is already in the row, and hand-writing replacement prose about
-- Scripture is the failure mode this repair exists to undo. `needsRegeneration`
-- is set because the row was demonstrably generated from a defective source,
-- so the honest fix is regeneration from the corrected one. No `sourceTextHash`
-- is stamped: the row keeps the generation-time hash it already carried, which
-- is what `persistSourceTextAudit` does when it rewrites a source (see
-- `20261117231000_psalm_6_3_attah_source.sql`).
--
-- `metadata` is merged in the database (`metadata || …`), never read-modify-
-- written, so `verification`, `originalTextDerivation`, `model` and every key
-- a future writer adds survive (the bug fixed in `073a43b`).
--
-- Left alone deliberately: `metadata.verification` on both rows (and on Micah
-- 5:6) still cites the corrupt *indexed* transliteration in its annotations
-- (`beteqedharoim`), because that is a record of the check that actually ran,
-- not prose a reader is served. It is replaced when the row is regenerated.
--
-- Idempotent: each statement is guarded on the damaged value or the stale
-- noun, so a re-run matches zero rows.

update public.hebrew_words
set definition = regexp_replace(
      replace(
        regexp_replace(
          definition,
          '^House of Shepherds;[^\n]*',
          'to pasture, tend, graze, feed; to accompany, befriend'
        ),
        ' perh. "binding-house of the shepherds"',
        ''
      ),
      'BDB: perh\.\. \(\) n\.pr\.loc binding-house of the shepherds 2 K 10:12 2Kgs\.10\.12 base 112 full',
      'BDB:'
    ),
    part_of_speech = 'verb',
    gender = null,
    updated_at = now()
where strongs_number = 'H7462'
  and (definition like 'House of Shepherds;%'
       or part_of_speech = 'noun'
       or gender = 'l');

update public.cached_translations
set insights = insights - 1,
    metadata = metadata || '{"needsRegeneration": true}'::jsonb,
    updated_at = now()
where id = '4112bd42-2e9c-4805-8fc3-6e7477f985b6'
  and jsonb_typeof(insights) = 'array'
  and insights->>1 like '%House of Shepherds%';

update public.cached_translations
set insights = insights - 2,
    metadata = metadata || '{"needsRegeneration": true}'::jsonb,
    updated_at = now()
where id = 'ceea9114-727b-4b91-8961-84f688fae14f'
  and jsonb_typeof(insights) = 'array'
  and insights->>2 like '%House of Shepherds%';

-- Remove AI-generated cross-reference rows whose target verse does not exist.
--
-- Census on 2026-10-24: 82 rows, all verified = false / source = 'api_generated',
-- all connection_type = 'thematic'. Ten targets fail
-- isResolvableVerseReference() (lib/services/bible-data-service.ts):
--
--   Malachi 3:16 -> malachi 3:19, 3:20, 3:21, 3:26, 3:31, 3:36, 3:41, 3:46
--   John 3:16    -> john 3:41, 3:46
--
-- None of these is a mistyped real reference. findContextualCrossReferences()
-- generated targets by offset: +/-5 verses around the source and "every 5th
-- verse" from 1 to 50. Malachi 3 ends at verse 18 and John 3 at verse 36 in
-- English versification, so the loops walked past the end of the chapter.
-- The ESV API silently clamps an out-of-range query to the chapter's last
-- verse (john 3:41 -> John 3:36, malachi 3:19 -> Malachi 3:18; verified
-- against the live API on 2026-10-24), so every one of these rows stores the
-- last verse's text under a reference that cannot be read. Correcting them
-- would either duplicate an existing real row (malachi 3:18 and john 3:36 are
-- already present at full strength) or invent a connection, so they are
-- deleted rather than rewritten.
--
-- Idempotent and safe to run twice: both statements are DELETEs with no
-- schema change. The first targets the ten census tuples explicitly; the
-- second re-checks the same out-of-range condition for any later row in these
-- two chapters, so the migration does not depend on those ten rows still
-- being the only offenders. Only unverified, machine-generated rows are
-- touched; hand-verified or curated rows are never deleted.
--
-- The write path now drops unresolvable targets before insert, so this should
-- remove ten rows and then no-op.

-- 1. The census tuples, scoped exactly as the write path upserts.
delete from cross_references
where source = 'api_generated'
  and verified is not true
  and connection_type = 'thematic'
  and (
    (lower(btrim(source_reference)), lower(btrim(target_reference))) in (
      ('malachi 3:16', 'malachi 3:19'),
      ('malachi 3:16', 'malachi 3:20'),
      ('malachi 3:16', 'malachi 3:21'),
      ('malachi 3:16', 'malachi 3:26'),
      ('malachi 3:16', 'malachi 3:31'),
      ('malachi 3:16', 'malachi 3:36'),
      ('malachi 3:16', 'malachi 3:41'),
      ('malachi 3:16', 'malachi 3:46'),
      ('john 3:16', 'john 3:41'),
      ('john 3:16', 'john 3:46')
    )
  );

-- 2. Re-check resolvability for the two affected chapters. English Malachi 3
--    has 18 verses and John 3 has 36 (WEB, see lib/bible/chapter-verse-counts).
--    Only single-verse targets are matched; ranges and other chapters are out
--    of scope for this cleanup.
delete from cross_references
where source = 'api_generated'
  and verified is not true
  and (
    (
      lower(btrim(target_reference)) ~ '^malachi[[:space:]]+3:[0-9]+$'
      and substring(lower(btrim(target_reference)) from '^malachi[[:space:]]+3:([0-9]+)$')::int > 18
    )
    or (
      lower(btrim(target_reference)) ~ '^john[[:space:]]+3:[0-9]+$'
      and substring(lower(btrim(target_reference)) from '^john[[:space:]]+3:([0-9]+)$')::int > 36
    )
  );

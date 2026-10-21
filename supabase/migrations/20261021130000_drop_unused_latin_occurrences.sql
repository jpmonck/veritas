-- Drop the unused Latin occurrence schema.
--
-- `latin_words` and `latin_occurrences` were created by
-- 20261017120000_latin_lexicon.sql in anticipation of a database-backed Latin
-- lexicon, but nothing ever populated or read them:
--
--   * both tables hold 0 rows in every environment;
--   * no application code, service, script, type or query references them
--     (the only mentions in the repo are the creating migration);
--   * lib/services/lexicon-catalog.ts has no `latin` entry in TABLES,
--     addSounds() returns early for Latin, and presentOccurrences() is called
--     with a null client for Latin;
--   * the Latin lexicon is served entirely from lib/data/latin-clementine.json
--     by lib/services/latin-lexicon.ts, which holds 46,255 words and covers
--     every /lexicon/L… id the course cites.
--
-- Leaving them is not neutral: an empty table named latin_occurrences reads as
-- "Latin occurrences are tracked here", which invites exactly the mistake this
-- round of audit work had to unpick elsewhere - treating a table as a fidelity
-- oracle when it is not one. The Greek and Hebrew tables were also silently
-- incomplete, and that cost real defects. A table that should never be trusted
-- for a check is better absent than empty.
--
-- If database-backed Latin search is ever wanted, recreate the tables together
-- with a loader in the same change, so the schema cannot exist without a
-- writer. The source text remains in lib/data/latin-clementine.json either way,
-- so nothing is lost by dropping these.

drop table if exists latin_occurrences;
drop table if exists latin_words;

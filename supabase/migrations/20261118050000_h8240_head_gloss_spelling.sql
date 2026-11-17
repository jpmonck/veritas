-- One head-gloss spelling, found while triaging the five remaining `borrowed`
-- rows of `scripts/audit-lexicon-gloss-support.ts`.
--
-- H8240 שְׁפַתַּיִם carried the head gloss `ash heep; hook`. The sense is the
-- row's own (BDB: "probably fire-places or ash-heaps … hook-shaped pegs,
-- hooks"), but `heep` is not a word; it was mistyped from `heap`. The typo is
-- reader-visible wherever the lexicon head is shown and appears in no
-- `cached_translations` row (verified: zero prose matches), so this statement
-- moves no digest.
update public.hebrew_words
set definition = replace(definition, 'ash heep; hook', 'ash heap; hook'),
    updated_at = now()
where strongs_number = 'H8240'
  and definition like 'ash heep;%';

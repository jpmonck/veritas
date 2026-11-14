-- BDB and Gesenius as reference works, plus the corpus-wide synthesis
-- functions used by /lexicon/[strongs] and /lexicon/analysis.
--
-- EVERY function below returns a QUERY RESULT over Veritas's own stored
-- tokens. None of them asserts meaning, and none of them is allowed to be
-- rendered without its parameters and its minimum support. A result below the
-- stated support threshold is withheld, not shown as a weak signal.
--
-- The Aramaic corpus is 268 verses. That is why the analysis page carries a
-- standing power warning rather than a footnote: at this size a co-occurrence
-- or concentration figure is a description of these 268 verses, not evidence
-- about the language.

-- ---------------------------------------------------------------------------
-- 1. Alignment metadata
-- ---------------------------------------------------------------------------
-- An imported entry is only honest if the reader can see how it got attached
-- to this Strong's number. `alignment_method` says what rule was used;
-- `alignment_note` states it in words.

alter table public.lexicon_sources
  add column if not exists alignment_method text,
  add column if not exists alignment_note text;

comment on column public.lexicon_sources.alignment_method is
  'How a source''s entries were attached to a Strong''s number: strongs-key (the source is keyed by number), strongs-index (a published index maps numbers to entries), headword-exact (the source is headword-keyed and was matched to the stored lemma).';
comment on column public.lexicon_sources.alignment_note is
  'The exact alignment rule in words, shown with the work so a reader can judge the match.';

update public.lexicon_sources set
  alignment_method = 'strongs-key',
  alignment_note = 'Keyed directly by the source''s own Extended Strong''s number; no matching step.'
where id in ('tbesh', 'tbesg');

update public.lexicon_sources set
  alignment_method = 'strongs-key',
  alignment_note = 'One entry per original Strong''s number in the source XML; no matching step.'
where id = 'strongs-h';

-- ---------------------------------------------------------------------------
-- 2. BDB
-- ---------------------------------------------------------------------------
insert into public.lexicon_sources
  (id, title, short_title, author, year, covers, licence, licence_url,
   attribution, source_url, notes, alignment_method, alignment_note)
values (
  'bdb',
  'Brown-Driver-Briggs Hebrew and English Lexicon (unabridged)',
  'BDB',
  'Francis Brown, S. R. Driver and Charles A. Briggs',
  1906,
  array['hebrew','aramaic'],
  'Public domain',
  'https://creativecommons.org/publicdomain/mark/1.0/',
  'Brown, Driver and Briggs, A Hebrew and English Lexicon of the Old Testament (1906), public domain. Machine-readable unabridged text from the edition maintained by Eliran Wong (https://github.com/eliranwong/unabridged-BDB-Hebrew-lexicon), released there as a public-domain document; the transcription derives from data supplied by Tim Morton (Bible Analyzer).',
  'https://github.com/eliranwong/unabridged-BDB-Hebrew-lexicon',
  'The transcription is the unabridged BDB. Veritas has not collated it against a printed copy. Entries are attached through the transcription''s own StrongNumber column; a compound label such as H6_H8 is split into the numbers it names and no number between them is inferred. The skeletal OpenScriptures BDB XML was not used because it omits most of the discussion.',
  'strongs-index',
  'Attached to the numbers listed in the transcription''s own StrongNumber column.'
)
on conflict (id) do update set
  title = excluded.title,
  short_title = excluded.short_title,
  author = excluded.author,
  year = excluded.year,
  covers = excluded.covers,
  licence = excluded.licence,
  licence_url = excluded.licence_url,
  attribution = excluded.attribution,
  source_url = excluded.source_url,
  notes = excluded.notes,
  alignment_method = excluded.alignment_method,
  alignment_note = excluded.alignment_note,
  updated_at = now();

-- ---------------------------------------------------------------------------
-- 3. Gesenius
-- ---------------------------------------------------------------------------
insert into public.lexicon_sources
  (id, title, short_title, author, year, covers, licence, licence_url,
   attribution, source_url, notes, alignment_method, alignment_note)
values (
  'gesenius',
  'Gesenius'' Hebrew and Chaldee Lexicon (Tregelles translation)',
  'Gesenius',
  'Wilhelm Gesenius; translated by Samuel Prideaux Tregelles',
  1857,
  array['hebrew','aramaic'],
  'Public domain',
  'https://creativecommons.org/publicdomain/mark/1.0/',
  'Gesenius, A Hebrew and Chaldee Lexicon to the Old Testament Scriptures, translated by S. P. Tregelles (1857), public domain. Text as digitised in the gesenius-hebrew-dictionary dataset distributed with the MIT-licensed bible-dictionary-app repository (https://github.com/yesudas/bible-dictionary-app). Veritas has not collated the transcription against a printed copy.',
  'https://github.com/yesudas/bible-dictionary-app',
  'Headword-keyed, not Strong''s-keyed. An entry is attached only when the Gesenius headword equals this number''s stored lemma after Unicode NFKC and Hebrew presentation-form folding, or - failing that - when the consonantal skeleton matches exactly one Gesenius headword. Ambiguous consonantal matches are not attached. Hebrew numbers only: an Aramaic number is never matched to a Hebrew headword. The digitisation carries OCR artefacts (for example "fich" where the German reads "sich"); they are reproduced, not corrected.',
  'headword-exact',
  'Matched by headword against the stored lemma. Exact match after NFKC, else a consonantal match only when it is unique among Gesenius headwords.'
)
on conflict (id) do update set
  title = excluded.title,
  short_title = excluded.short_title,
  author = excluded.author,
  year = excluded.year,
  covers = excluded.covers,
  licence = excluded.licence,
  licence_url = excluded.licence_url,
  attribution = excluded.attribution,
  source_url = excluded.source_url,
  notes = excluded.notes,
  alignment_method = excluded.alignment_method,
  alignment_note = excluded.alignment_note,
  updated_at = now();

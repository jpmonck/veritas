-- D1 of the 2026-11-17 contradiction triage: an intended filing the surface
-- index cannot reach.
--
-- `lexicon_forms_for` keys a written form by its vowel-stripped letters
-- (`lexicon_normalize`). That key is right when one entry is spelled by those
-- letters, and it is wrong in the two cases the triage measured
-- (`docs/audits/2026-11-17-contradiction-triage.md`, cluster D1).
--
--   · A Hebrew homograph whose identity lives in the points. הַטֵּף (hiphil
--     imperative of נטף, H5197) and הַ/טַּף ("the little ones", H2945) strip to
--     one key, so the index answers "children" for the verse that says
--     "prophesy" (Ezekiel 20:46). חֶלְדִּי / חֶלְדַּי and מְצֹלוֹת /
--     מְצִלּוֹת are the same collision.
--   · A Greek citation form the running text never spells. The study writes the
--     lexicon's headword (νοέω, γρηγορέω) while the verse prints an inflected
--     form (νοείτω, γρηγορῇ). No occurrence row carries the headword, so the
--     written-form index answers "no entry" and a correct prose claim is
--     contradicted.
--
-- This table is the editorial filing for exactly those forms: an exact, audited
-- mapping from the form a study asserts to the entry the corpus files it under.
-- It deliberately does not re-key the corpus: no occurrence row is rewritten,
-- and a filing is consulted only for the asserted form it names.
--
-- Three properties keep the blast radius at the audited rows:
--
--   · The key is the whole asserted form, never a substring, so μετανοέω does
--     not inherit the νοέω filing.
--   · For Hebrew the key keeps the points (`lexicon_filing_key`), because the
--     points are what distinguish the homographs. A stripped key here would
--     make the filing claim the wrong word too: the H2945 "children" spelling
--     would also resolve to H5197.
--   · A filing is evidence, not an override. The index answer is unioned, so a
--     form that already resolves keeps its answer, and a form two entries claim
--     becomes ambiguous — the verifier's conservative `unresolved`, never a
--     pass.
--
-- The table is a correction list, not a lexicon: it holds the 5 rows seeded
-- below and nothing else.
--
-- Idempotent: `if not exists`, `on conflict do nothing`, `create or replace`.

create table if not exists public.lexicon_form_filings (
  language text not null check (language in ('hebrew', 'aramaic', 'greek')),
  asserted_form text not null check (btrim(asserted_form) <> ''),
  strongs_number text not null check (strongs_number ~ '^[GH][0-9]+$'),
  reason text not null check (btrim(reason) <> ''),
  created_at timestamptz not null default now(),
  constraint lexicon_form_filings_pkey primary key (language, asserted_form, strongs_number)
);

comment on table public.lexicon_form_filings is
  'Audited filing of a written form a study may assert whose vowel-stripped key the occurrence index files under a different entry (Hebrew homograph) or cannot reach at all (Greek citation form). Read by lexicon_forms_for as evidence, unioned with the occurrence index: it never removes or overrides an index answer.';

create or replace function public.lexicon_filing_key(p_language text, p_form text)
returns text
language sql
immutable
parallel safe
as $function$
  select case
    when p_form is null or btrim(p_form) = '' then null
    -- Greek: the same accent-insensitive surface key the occurrence index uses.
    -- The accents do not carry the identity a filing corrects, and models spell
    -- them inconsistently (oxia/tonos), so folding them is deliberate.
    when p_language = 'greek' then public.lexicon_normalize('greek', p_form)
    -- Hebrew/Aramaic: fold composition, case, the morpheme separator and
    -- invisible space, and keep every point. Letters plus vocalisation are what
    -- an editor sees, and the homograph distinction lives there.
    else nullif(
      regexp_replace(
        replace(normalize(lower(p_form), NFD), '/', ''),
        U&'[\0009-\000d\0020\00a0\200b-\200f\2060\feff]', '', 'g'
      ),
      ''
    )
  end
$function$;

comment on function public.lexicon_filing_key(text, text) is
  'Key for lexicon_form_filings: the Greek surface key (accent-insensitive) or the Hebrew/Aramaic vocalised key (points kept, composition and separators folded). Whole-string, never a stem.';

insert into public.lexicon_form_filings (language, asserted_form, strongs_number, reason) values
  (
    'hebrew',
    'הַטֵּף',
    'H5197',
    'Ezekiel 20:46 asserts the hiphil imperative of נטף (H5197, "prophesy"); its vowel-stripped key הטף is also the key of הַ/טַּף (H2945, "the little ones"), so the occurrence index alone answers "children".'
  ),
  (
    'hebrew',
    'חֶלְדִּי',
    'H2465',
    'Psalms 39:5 asserts חֶלְדִּי ("my lifetime", from חֶלֶד H2465); the stripped key חלדי is also the key of the personal name חֶלְדַּי (H2469), so the index alone resolves the wrong entry.'
  ),
  (
    'hebrew',
    'מְצֹלוֹת',
    'H4688',
    'Psalms 88:6 asserts מְצֹלוֹת ("depths", from מְצוֹלָה H4688); the stripped key מצלות is also the key of מְצִלּוֹת ("bells", H4698), so the index alone resolves the wrong entry.'
  ),
  (
    'greek',
    'νοέω',
    'G3539',
    'Mark 13:14 and Matthew 24:15 cite the headword νοέω ("understand"); the verse prints νοείτω/νοῆτε and no occurrence row carries the headword, so the written-form index answers "no entry". The corpus entry for G3539 spells its lemma νοιέω.'
  ),
  (
    'greek',
    'γρηγορέω',
    'G1127',
    'Mark 13:34 and 1 Thessalonians 5:6 cite the headword γρηγορέω ("watch"); the verse prints γρηγορῇ/γρηγορεῖτε and no occurrence row carries the headword, so the written-form index answers "no entry". The corpus entry for G1127 spells its lemma γρηγορεύω.'
  )
on conflict do nothing;

alter table public.lexicon_form_filings enable row level security;

drop policy if exists "Public read access to lexicon_form_filings" on public.lexicon_form_filings;
create policy "Public read access to lexicon_form_filings"
  on public.lexicon_form_filings for select to anon, authenticated using (true);

revoke all on table public.lexicon_form_filings from anon, authenticated;
grant select on table public.lexicon_form_filings to anon, authenticated, service_role;

create or replace function public.lexicon_forms_for(p_language text, p_forms text[])
returns table (
  asserted text,
  normalized_form text,
  strongs_number text,
  lemma text,
  occurrences integer
)
language sql
stable
parallel safe
as $function$
  with asked as (
    select f as asserted,
           public.lexicon_normalize(p_language, f) as normalized_form,
           public.lexicon_filing_key(p_language, f) as filing_key
    from unnest(p_forms) as f
  ),
  greek as (
    select a.asserted, a.normalized_form,
           coalesce(w.strongs_number, o.strongs_number) as strongs_number,
           w.lemma,
           count(*)::integer as occurrences
    from asked a
    join public.greek_occurrences o
      on public.lexicon_normalize('greek', o.form) = a.normalized_form
    left join public.greek_words w on w.id = o.greek_word_id
    where p_language = 'greek' and a.normalized_form is not null
    group by 1, 2, 3, 4
  ),
  hebrew as (
    -- `hebrew_occurrences` carries no number of its own: the row is linked to
    -- its entry through `hebrew_word_id`, and the Strong's number lives on the
    -- word row. (The Greek table has both, so it coalesces.)
    select a.asserted, a.normalized_form,
           w.strongs_number,
           w.lemma,
           count(*)::integer as occurrences
    from asked a
    join public.hebrew_occurrences o
      on public.lexicon_normalize('hebrew', o.form) = a.normalized_form
    left join public.hebrew_words w on w.id = o.hebrew_word_id
    where p_language in ('hebrew', 'aramaic') and a.normalized_form is not null
    group by 1, 2, 3, 4
  ),
  filed_greek as (
    -- A citation form no occurrence carries. The entry's corpus frequency is
    -- the occurrence count of its own word row, so the value means the same as
    -- the index arms above (it is only used as a presence filter).
    select a.asserted, a.normalized_form,
           x.strongs_number,
           x.lemma,
           (select count(*)::integer
            from public.greek_occurrences o
            where o.greek_word_id = x.id) as occurrences
    from asked a
    join public.lexicon_form_filings f
      on f.language = 'greek'
     and public.lexicon_filing_key('greek', f.asserted_form) = a.filing_key
    join public.greek_words x on x.strongs_number = f.strongs_number
    where p_language = 'greek' and a.filing_key is not null
  ),
  filed_hebrew as (
    select a.asserted, a.normalized_form,
           x.strongs_number,
           x.lemma,
           (select count(*)::integer
            from public.hebrew_occurrences o
            where o.hebrew_word_id = x.id) as occurrences
    from asked a
    join public.lexicon_form_filings f
      on f.language in ('hebrew', 'aramaic')
     and public.lexicon_filing_key(f.language, f.asserted_form) = a.filing_key
    join public.hebrew_words x on x.strongs_number = f.strongs_number
    where p_language in ('hebrew', 'aramaic') and a.filing_key is not null
  )
  select * from greek
  union all
  select * from hebrew
  union all
  select * from filed_greek
  union all
  select * from filed_hebrew;
$function$;

comment on function public.lexicon_forms_for(text, text[]) is
  'aiv-14: for each asserted written form, the Strong''s entry and lemma the corpus occurrence index files it under, plus any audited lexicon_form_filings row for that exact form. A form filed under more than one entry is ambiguous and the verifier refuses to resolve it.';

grant execute on function public.lexicon_filing_key(text, text) to anon, authenticated, service_role;
grant execute on function public.lexicon_forms_for(text, text[]) to anon, authenticated, service_role;

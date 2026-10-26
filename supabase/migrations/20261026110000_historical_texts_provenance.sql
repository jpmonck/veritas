-- 20261026110000_historical_texts_provenance.sql
--
-- Purpose
--   1. Add provenance columns required by the historical-theology agent.
--   2. Deduplicate existing rows, then enforce a stable natural key so the
--      CCEL importer can UPSERT (onConflict: import_key) instead of
--      SELECT-then-INSERT.
--
-- How to run
--   Paste this whole file into the Supabase SQL editor and run it once.
--   It is transactional and idempotent (safe to re-run). If it raises an
--   exception, read the message: it names the offending row count and the
--   dedupe query to inspect. Nothing is committed when it raises.
--
-- Why the old constraint is replaced
--   20250107000001_historical_theology_texts.sql created
--     UNIQUE (author, work_title, book_number, chapter_number, section_number)
--   inside `CREATE TABLE IF NOT EXISTS`. If that table already existed, the
--   constraint was silently skipped; and in PostgreSQL NULLs are distinct in a
--   UNIQUE constraint, so rows written with NULL chapter/section could duplicate
--   forever. The key also cannot distinguish two editions of the same work, and
--   its book_number was a chunk ordinal that changed with the importer's chunk
--   size. It is dropped below in favour of:
--     * import_key          = sha256(author|work|edition|locator), one per row
--     * (author, work_title, source_edition, source_locator) for legacy rows
--
-- Dedupe tiebreak (first row wins; all older rows are deleted)
--   1. rows written by the new importer (import_key IS NOT NULL)
--   2. more provenance fields populated
--   3. longest full_text (most complete content)
--   4. longest excerpt
--   5. newest updated_at, then newest created_at
--   6. smallest id (final deterministic tiebreak)

begin;

-- ---------------------------------------------------------------------------
-- 0. Fail loudly if the base table is missing.
-- ---------------------------------------------------------------------------
do $$
begin
  if to_regclass('public.historical_texts') is null then
    raise exception using
      message = 'public.historical_texts does not exist',
      detail  = 'Apply supabase/migrations/20250107000001_historical_theology_texts.sql first.',
      errcode = '42P01';
  end if;
end
$$;

-- ---------------------------------------------------------------------------
-- 1. Provenance columns (idempotent).
-- ---------------------------------------------------------------------------
alter table public.historical_texts
  add column if not exists source_edition text,
  add column if not exists translator text,
  add column if not exists retrieved_at timestamptz,
  add column if not exists public_domain boolean,
  add column if not exists public_domain_rationale text,
  add column if not exists content_sha256 text,
  add column if not exists source_locator text,
  add column if not exists import_key text;

comment on column public.historical_texts.source_edition is
  'Edition identity, e.g. "Project Gutenberg eBook #3296" or "CCEL: ccel.org/ccel/augustine/confessions". Part of the natural key.';
comment on column public.historical_texts.translator is
  'Translator named by the source, or the explicit sentinel "not stated in source". Never invented.';
comment on column public.historical_texts.retrieved_at is
  'When the importer fetched this text (ISO-8601). Null only for rows predating the provenance importer.';
comment on column public.historical_texts.public_domain is
  'Operator/source public-domain decision. Null only for legacy rows.';
comment on column public.historical_texts.public_domain_rationale is
  'Why the public-domain decision was made. Not a legal opinion.';
comment on column public.historical_texts.content_sha256 is
  'sha256 of the normalized full_text of this chunk, for provenance and auditing.';
comment on column public.historical_texts.source_locator is
  'Deterministic locator within the edition, e.g. "chunk:0003 chars:40000-59999".';
comment on column public.historical_texts.import_key is
  'Natural-key hash: sha256("v1"|author|work_title|source_edition|chunk ordinal). UPSERT conflict target.';

-- ---------------------------------------------------------------------------
-- 2. Backfill a deterministic locator/edition for legacy rows so the dedupe
--    below and the unique index can see them.
-- ---------------------------------------------------------------------------
update public.historical_texts
set
  source_locator = coalesce(
    source_locator,
    format(
      'legacy:book=%s:chapter=%s:section=%s',
      coalesce(book_number, 0),
      coalesce(chapter_number, 0),
      coalesce(section_number, 0)
    )
  ),
  source_edition = coalesce(source_edition, 'legacy:' || coalesce(source, 'unknown'))
where source_locator is null
   or source_edition is null;

-- ---------------------------------------------------------------------------
-- 3. Safe dedupe. Keeps exactly one row per
--    (author, work_title, source_edition, source_locator), using the tiebreak
--    documented in the header. Deletion count is reported via NOTICE.
-- ---------------------------------------------------------------------------
do $$
declare
  v_groups  bigint := 0;
  v_deleted bigint := 0;
begin
  select count(*) into v_groups
  from (
    select 1
    from public.historical_texts
    group by author, work_title, source_edition, source_locator
    having count(*) > 1
  ) duplicates;

  if v_groups = 0 then
    raise notice 'historical_texts: no duplicate groups found; nothing to delete';
    return;
  end if;

  with ranked as (
    select
      id,
      row_number() over (
        partition by author, work_title, source_edition, source_locator
        order by
          (import_key is not null) desc,
          (
            (source_url is not null)::int +
            (source_edition is not null)::int +
            (translator is not null)::int +
            (retrieved_at is not null)::int +
            (public_domain is not null)::int +
            (public_domain_rationale is not null)::int
          ) desc,
          length(full_text) desc nulls last,
          length(coalesce(excerpt, '')) desc nulls last,
          updated_at desc nulls last,
          created_at desc nulls last,
          id asc
      ) as rn
    from public.historical_texts
  ),
  doomed as (
    select id from ranked where rn > 1
  )
  delete from public.historical_texts target
  using doomed
  where target.id = doomed.id;

  get diagnostics v_deleted = row_count;

  raise notice 'historical_texts: deduped % group(s), deleted % row(s)', v_groups, v_deleted;
end
$$;

-- ---------------------------------------------------------------------------
-- 4. Loud preflight: refuse to build a unique index over dirty rows.
-- ---------------------------------------------------------------------------
do $$
declare
  v_remaining bigint := 0;
  v_sample    text;
begin
  select count(*) into v_remaining
  from (
    select 1
    from public.historical_texts
    group by author, work_title, source_edition, source_locator
    having count(*) > 1
  ) duplicates;

  if v_remaining > 0 then
    select string_agg(format('%s | %s | %s | %s', author, work_title, source_edition, source_locator), E'\n')
      into v_sample
    from (
      select author, work_title, source_edition, source_locator
      from public.historical_texts
      group by author, work_title, source_edition, source_locator
      having count(*) > 1
      limit 5
    ) sample;

    raise exception using
      message = format(
        'historical_texts still has %s duplicate group(s) after dedupe; refusing to create a unique index over dirty rows',
        v_remaining
      ),
      detail = coalesce(v_sample, 'no sample available'),
      hint = 'Inspect with docs/sql/find-duplicate-historical-texts.sql, then re-run this migration. The dedupe block above is idempotent.',
      errcode = '23505';
  end if;
end
$$;

-- ---------------------------------------------------------------------------
-- 5. Replace the old key and add the stable keys.
-- ---------------------------------------------------------------------------
alter table public.historical_texts
  drop constraint if exists unique_historical_text;

create index if not exists historical_texts_lookup_idx
  on public.historical_texts (author, work_title);

-- New importer rows: one row per (author, work, edition, chunk locator).
-- The unique index (not partial) works as a PostgREST onConflict target; multiple
-- NULLs remain allowed, so legacy rows are untouched.
create unique index if not exists historical_texts_import_key_uidx
  on public.historical_texts (import_key);

-- Legacy rows (no import_key): enforce the backfilled composite key. This is the
-- index that could not be created before the dedupe step above.
create unique index if not exists historical_texts_legacy_key_uidx
  on public.historical_texts (author, work_title, source_edition, source_locator)
  where import_key is null;

-- ---------------------------------------------------------------------------
-- 6. Provenance gate for rows written by the importer.
--    NOT VALID: legacy rows (import_key IS NULL) are exempt and not scanned.
--    PostgreSQL still enforces NOT VALID constraints for new/updated rows.
-- ---------------------------------------------------------------------------
alter table public.historical_texts
  drop constraint if exists historical_texts_import_provenance_check;

alter table public.historical_texts
  add constraint historical_texts_import_provenance_check
  check (
    import_key is null
    or (
      source_url is not null and btrim(source_url) <> ''
      and source_edition is not null and btrim(source_edition) <> ''
      and translator is not null and btrim(translator) <> ''
      and retrieved_at is not null
      and public_domain is not null
      and public_domain_rationale is not null and btrim(public_domain_rationale) <> ''
      and content_sha256 is not null and btrim(content_sha256) <> ''
      and source_locator is not null and btrim(source_locator) <> ''
      and import_key ~ '^v[0-9]+:[0-9a-f]{64}$'
    )
  ) not valid;

-- Ask PostgREST to pick up the new columns/index immediately.
notify pgrst, 'reload schema';

commit;

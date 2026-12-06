-- Proposal. NOT APPLIED.
--
-- The database is shared, so this file is for the owner to review and run.
-- It removes the six `connection_type = 'fulfillment'` rows the AI generator
-- wrote on 2026-12-06, all of them shared imagery rather than prophecy and
-- fulfilment:
--
--   John 3:16    -> Revelation 21:4     (no thematic counterpart; reclassify)
--   Psalms 23:1  -> John 10:11          (duplicate of an openbible thematic row)
--   Psalms 23:1  -> John 10:14          (duplicate of an openbible thematic row)
--   Psalms 23:1  -> 1 Peter 2:25        (duplicate of an openbible thematic row)
--   Psalms 23:1  -> Hebrews 13:20       (duplicate of an openbible thematic row)
--   Psalms 23:1  -> Revelation 7:17     (duplicate of an openbible thematic row)
--
-- Why reclassify rather than delete: a shared-image link is still a useful
-- link, and the whole point of the fix is that the connection survives under
-- the right type. For John 3:16 -> Revelation 21:4 there is no thematic row
-- for the pair, so the UPDATE below keeps the link and only changes its type.
--
-- The other five cannot be reclassified with an UPDATE. The table has
--   UNIQUE (source_reference, target_reference, connection_type)
-- and each pair already has a `thematic` row imported from OpenBible.info.
-- `SET connection_type = 'thematic'` on the generated row would collide with
-- that row, and the correct row already carries the connection, so the
-- generated row is a duplicate. The statements below copy its `target_text`
-- into the surviving row (OpenBible stores none), then remove the duplicate.
-- Deleting the duplicate loses no link: the same source and target remain
-- linked, with the same type, from the imported row.
--
-- Verify before and after with:
--   node --env-file=.env.local node_modules/tsx/dist/cli.mjs \
--     scripts/check-mistyped-cross-references.ts
-- It should print `mistyped rows: 0` and exit 0.

begin;

-- 1. The one row that can be reclassified in place.
update cross_references
set connection_type = 'thematic',
    updated_at = now()
where id = 'be62e3fc-b71f-4689-a96d-5493dfa5f92d'
  and source = 'api_generated'
  and connection_type = 'fulfillment'
  and not exists (
    select 1
    from cross_references t
    where t.source_reference = cross_references.source_reference
      and t.target_reference = cross_references.target_reference
      and t.connection_type = 'thematic'
  );

-- 2. Preserve the generated target text on the surviving thematic rows.
update cross_references t
set target_text = coalesce(t.target_text, f.target_text),
    updated_at = now()
from cross_references f
where f.id = '20dfc0b0-0338-40d0-863e-8111277d7252'
  and t.source_reference = f.source_reference
  and t.target_reference = f.target_reference
  and t.connection_type = 'thematic'
  and t.source = 'openbible';

update cross_references t
set target_text = coalesce(t.target_text, f.target_text),
    updated_at = now()
from cross_references f
where f.id = '190624ac-2a5a-4122-91fe-917db98063a4'
  and t.source_reference = f.source_reference
  and t.target_reference = f.target_reference
  and t.connection_type = 'thematic'
  and t.source = 'openbible';

update cross_references t
set target_text = coalesce(t.target_text, f.target_text),
    updated_at = now()
from cross_references f
where f.id = '49d40721-a699-4d1f-bcdb-7bd0b124934a'
  and t.source_reference = f.source_reference
  and t.target_reference = f.target_reference
  and t.connection_type = 'thematic'
  and t.source = 'openbible';

update cross_references t
set target_text = coalesce(t.target_text, f.target_text),
    updated_at = now()
from cross_references f
where f.id = '73bdb1ad-5022-4ebd-8a67-ee579337a552'
  and t.source_reference = f.source_reference
  and t.target_reference = f.target_reference
  and t.connection_type = 'thematic'
  and t.source = 'openbible';

update cross_references t
set target_text = coalesce(t.target_text, f.target_text),
    updated_at = now()
from cross_references f
where f.id = 'f5e0e4f3-74c7-4147-98c0-fe18f1ecbaca'
  and t.source_reference = f.source_reference
  and t.target_reference = f.target_reference
  and t.connection_type = 'thematic'
  and t.source = 'openbible';

-- 3. Remove the five mistyped duplicates. Each DELETE is guarded by the
--    existence of the thematic row that already carries the connection, so a
--    row that changed since this file was written is not removed.
delete from cross_references f
where f.id in (
  '20dfc0b0-0338-40d0-863e-8111277d7252',
  '190624ac-2a5a-4122-91fe-917db98063a4',
  '49d40721-a699-4d1f-bcdb-7bd0b124934a',
  '73bdb1ad-5022-4ebd-8a67-ee579337a552',
  'f5e0e4f3-74c7-4147-98c0-fe18f1ecbaca'
)
and f.source = 'api_generated'
and f.connection_type = 'fulfillment'
and exists (
  select 1
  from cross_references t
  where t.source_reference = f.source_reference
    and t.target_reference = f.target_reference
    and t.connection_type = 'thematic'
);

commit;

-- Post-check: must return 0.
select count(*) as remaining_generated_fulfillment
from cross_references
where connection_type = 'fulfillment'
  and source = 'api_generated';

-- The sparse verse co-occurrence matrix as one jsonb row.
--
-- `lexicon_cooccurrence_pairs` returns 25,000+ rows at the default vocabulary
-- size. PostgREST caps a single response, so a client paging that result would
-- silently drop pairs and the clustering would stop being reproducible from the
-- query it publishes. `lexicon_cooccurrence_matrix` returns exactly the same
-- rows as one jsonb array, so the payload cannot be truncated: it either arrives
-- whole or the call fails.
--
-- Nothing here computes a cluster. The matrix is the published input; the
-- deterministic k-medoids step runs in TypeScript with its parameters printed
-- beside the result (see lib/services/lexicon-reference.ts).

create or replace function public.lexicon_cooccurrence_matrix(
  p_language text,
  p_min_tokens integer default 30,
  p_top integer default 120,
  p_min_joint integer default 2
)
returns jsonb
language sql
stable
security invoker
set search_path = public
as $$
  select coalesce(
    jsonb_agg(jsonb_build_array(a, b, joint, na, nb) order by a, b),
    '[]'::jsonb
  )
  from public.lexicon_cooccurrence_pairs(p_language, p_min_tokens, p_top, p_min_joint);
$$;

comment on function public.lexicon_cooccurrence_matrix(text, integer, integer, integer) is
  'Sparse verse co-occurrence matrix as one jsonb array of [a, b, jointVerses, aVerses, bVerses], ordered by (a, b). Published input to the deterministic clustering; no clustering is done in SQL.';

revoke all on function public.lexicon_cooccurrence_matrix(text, integer, integer, integer) from public, anon, authenticated;
grant execute on function public.lexicon_cooccurrence_matrix(text, integer, integer, integer) to service_role;

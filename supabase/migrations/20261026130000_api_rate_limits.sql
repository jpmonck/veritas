-- Durable fixed-window API quotas.
--
-- Why a table instead of an in-memory Map: the app runs on Vercel, where every
-- serverless instance (and every cold start) has its own memory. A Map can only
-- ever be a per-instance speed bump. This table is the shared store behind
-- `consume_api_rate_limit`, which the proxy calls for expensive routes.
--
-- The bucket key is a pseudonym: `policy:user:<uuid>` for signed-in callers and
-- `policy:ip:<hmac>` for anonymous ones. Raw IP addresses are never stored.
--
-- Windows are fixed and aligned to the epoch, so every instance increments the
-- same row for the same minute/day. The `on conflict ... do update` is atomic,
-- which is the whole point: no read-then-write race.
--
-- This migration creates no RLS policies on purpose. The table is server-only:
-- row level security is enabled, both client roles are revoked, and the
-- `consume_api_rate_limit` function is executable only by `service_role`.

create table if not exists public.api_rate_limits (
  bucket_key text not null,
  window_start timestamptz not null,
  window_seconds integer not null check (window_seconds > 0),
  request_count integer not null default 0 check (request_count >= 0),
  expires_at timestamptz not null,
  primary key (bucket_key, window_start)
);

comment on table public.api_rate_limits is
  'Server-only fixed-window counters for API quotas. bucket_key contains a hashed IP or a user id, never a raw IP.';

-- The prune function below and any manual cleanup both scan by expiry.
create index if not exists api_rate_limits_expires_at_idx
  on public.api_rate_limits (expires_at);

alter table public.api_rate_limits enable row level security;

-- No policies are created. These revokes make the intent explicit even if a
-- future default-privilege change would otherwise hand out access.
revoke all on table public.api_rate_limits from public, anon, authenticated;

create or replace function public.consume_api_rate_limit(
  p_bucket_key text,
  p_limit integer,
  p_window_seconds integer
)
returns table (
  allowed boolean,
  remaining integer,
  reset_at timestamptz
)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_window_start timestamptz;
  v_reset_at timestamptz;
  v_count integer;
begin
  if p_bucket_key is null or length(p_bucket_key) = 0 then
    raise exception 'p_bucket_key must not be empty';
  end if;

  if p_limit is null or p_limit < 1 then
    raise exception 'p_limit must be positive';
  end if;

  if p_window_seconds is null or p_window_seconds < 1 then
    raise exception 'p_window_seconds must be positive';
  end if;

  -- Epoch-aligned fixed window. Two requests in the same window hit the same
  -- (bucket_key, window_start) row regardless of which instance handles them.
  v_window_start := to_timestamp(
    floor(extract(epoch from clock_timestamp()) / p_window_seconds) * p_window_seconds
  );
  v_reset_at := v_window_start + make_interval(secs => p_window_seconds);

  insert into public.api_rate_limits as rl (
    bucket_key,
    window_start,
    window_seconds,
    request_count,
    expires_at
  )
  values (
    p_bucket_key,
    v_window_start,
    p_window_seconds,
    1,
    v_reset_at
  )
  on conflict (bucket_key, window_start)
  do update set request_count = rl.request_count + 1
  returning rl.request_count into v_count;

  return query
    select
      v_count <= p_limit as allowed,
      greatest(p_limit - v_count, 0) as remaining,
      v_reset_at as reset_at;
end;
$$;

comment on function public.consume_api_rate_limit(text, integer, integer) is
  'Atomically increments one fixed-window bucket and reports whether it is within the limit. service_role only.';

revoke all on function public.consume_api_rate_limit(text, integer, integer)
  from public, anon, authenticated;
grant execute on function public.consume_api_rate_limit(text, integer, integer)
  to service_role;

-- Optional housekeeping. Expired rows are harmless while they wait for this
-- call, but a scheduled prune keeps the table small. Safe to run from a cron.
create or replace function public.prune_api_rate_limits(
  p_keep interval default interval '2 days'
)
returns integer
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_deleted integer;
begin
  if p_keep is null or p_keep < interval '1 hour' then
    raise exception 'p_keep must be at least one hour';
  end if;

  delete from public.api_rate_limits
  where expires_at < now() - p_keep;

  get diagnostics v_deleted = row_count;
  return v_deleted;
end;
$$;

revoke all on function public.prune_api_rate_limits(interval)
  from public, anon, authenticated;
grant execute on function public.prune_api_rate_limits(interval)
  to service_role;

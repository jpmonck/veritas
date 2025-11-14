create table if not exists public.commentary_feedback (
  id uuid primary key default gen_random_uuid(),
  commentary_id text not null,
  passage text not null,
  rating int check (rating between 1 and 5),
  generation_date date,
  notes text,
  user_context jsonb,
  created_at timestamptz not null default timezone('utc'::text, now())
);

create index if not exists commentary_feedback_commentary_id_idx
  on public.commentary_feedback (commentary_id);

create or replace view public.commentary_feedback_summary as
select
  passage,
  coalesce(avg(rating), 0)::float as avg_rating,
  count(rating) as rating_count
from public.commentary_feedback
group by passage;


-- Community discussions, study groups, and events.
-- Categories are seeded. Threads, groups, and events start empty.

create table if not exists community_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (char_length(display_name) between 2 and 60),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists community_forums (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists community_groups (
  id uuid primary key default gen_random_uuid(),
  leader_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 3 and 120),
  description text not null default '',
  current_passage text not null default '',
  weekly_focus text not null default '',
  next_meeting_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists community_group_members (
  group_id uuid not null references community_groups(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'member' check (role in ('member', 'leader')),
  joined_at timestamptz not null default now(),
  primary key (group_id, user_id)
);

create table if not exists community_threads (
  id uuid primary key default gen_random_uuid(),
  forum_id uuid references community_forums(id) on delete cascade,
  group_id uuid references community_groups(id) on delete cascade,
  author_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 3 and 200),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (
    (forum_id is not null and group_id is null)
    or (forum_id is null and group_id is not null)
  )
);

create table if not exists community_posts (
  id uuid primary key default gen_random_uuid(),
  thread_id uuid not null references community_threads(id) on delete cascade,
  author_id uuid not null references auth.users(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 20000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists community_votes (
  post_id uuid not null references community_posts(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);

create table if not exists community_events (
  id uuid primary key default gen_random_uuid(),
  host_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 3 and 160),
  description text not null default '',
  starts_at timestamptz not null,
  ends_at timestamptz,
  link text,
  created_at timestamptz not null default now(),
  check (ends_at is null or ends_at >= starts_at)
);

create table if not exists community_event_rsvps (
  event_id uuid not null references community_events(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (event_id, user_id)
);

create index if not exists idx_community_threads_forum_updated
  on community_threads (forum_id, updated_at desc);

create index if not exists idx_community_threads_group_updated
  on community_threads (group_id, updated_at desc);

create index if not exists idx_community_posts_thread_created
  on community_posts (thread_id, created_at);

create index if not exists idx_community_votes_user
  on community_votes (user_id);

create index if not exists idx_community_group_members_user
  on community_group_members (user_id);

create index if not exists idx_community_events_starts
  on community_events (starts_at);

create or replace function public.community_add_group_leader()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.community_group_members (group_id, user_id, role)
  values (new.id, new.leader_id, 'leader')
  on conflict (group_id, user_id) do nothing;
  return new;
end;
$$;

create or replace function public.community_touch_thread()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.community_threads
  set updated_at = now()
  where id = new.thread_id;
  return new;
end;
$$;

drop trigger if exists community_groups_add_leader on community_groups;
create trigger community_groups_add_leader
  after insert on community_groups
  for each row execute function public.community_add_group_leader();

drop trigger if exists community_posts_touch_thread on community_posts;
create trigger community_posts_touch_thread
  after insert on community_posts
  for each row execute function public.community_touch_thread();

revoke all on function public.community_add_group_leader() from public, anon, authenticated;
revoke all on function public.community_touch_thread() from public, anon, authenticated;

alter table community_profiles enable row level security;
alter table community_forums enable row level security;
alter table community_groups enable row level security;
alter table community_group_members enable row level security;
alter table community_threads enable row level security;
alter table community_posts enable row level security;
alter table community_votes enable row level security;
alter table community_events enable row level security;
alter table community_event_rsvps enable row level security;

create policy "Public read community profiles"
  on community_profiles for select
  using (true);

create policy "Users insert own community profile"
  on community_profiles for insert
  with check (auth.uid() = user_id);

create policy "Users update own community profile"
  on community_profiles for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Public read forums"
  on community_forums for select
  using (true);

create policy "Public read groups"
  on community_groups for select
  using (true);

create policy "Users create groups they lead"
  on community_groups for insert
  with check (auth.uid() = leader_id);

create policy "Leaders update their groups"
  on community_groups for update
  using (auth.uid() = leader_id)
  with check (auth.uid() = leader_id);

create policy "Leaders delete their groups"
  on community_groups for delete
  using (auth.uid() = leader_id);

create policy "Public read group members"
  on community_group_members for select
  using (true);

create policy "Users join groups as members"
  on community_group_members for insert
  with check (auth.uid() = user_id and role = 'member');

create policy "Users leave groups"
  on community_group_members for delete
  using (auth.uid() = user_id and role = 'member');

create policy "Public read threads"
  on community_threads for select
  using (true);

create policy "Users create threads"
  on community_threads for insert
  with check (
    auth.uid() = author_id
    and (
      forum_id is not null
      or exists (
        select 1 from community_group_members m
        where m.group_id = community_threads.group_id
          and m.user_id = auth.uid()
      )
    )
  );

create policy "Authors update own threads"
  on community_threads for update
  using (auth.uid() = author_id)
  with check (auth.uid() = author_id);

create policy "Authors delete own threads"
  on community_threads for delete
  using (auth.uid() = author_id);

create policy "Public read posts"
  on community_posts for select
  using (true);

create policy "Users write posts on visible threads"
  on community_posts for insert
  with check (
    auth.uid() = author_id
    and exists (
      select 1 from community_threads t
      where t.id = thread_id
        and (
          t.forum_id is not null
          or exists (
            select 1 from community_group_members m
            where m.group_id = t.group_id
              and m.user_id = auth.uid()
          )
        )
    )
  );

create policy "Authors update own posts"
  on community_posts for update
  using (auth.uid() = author_id)
  with check (auth.uid() = author_id);

create policy "Authors delete own posts"
  on community_posts for delete
  using (auth.uid() = author_id);

create policy "Public read votes"
  on community_votes for select
  using (true);

create policy "Users add own votes"
  on community_votes for insert
  with check (auth.uid() = user_id);

create policy "Users remove own votes"
  on community_votes for delete
  using (auth.uid() = user_id);

create policy "Public read events"
  on community_events for select
  using (true);

create policy "Users create events they host"
  on community_events for insert
  with check (auth.uid() = host_id);

create policy "Hosts update their events"
  on community_events for update
  using (auth.uid() = host_id)
  with check (auth.uid() = host_id);

create policy "Hosts delete their events"
  on community_events for delete
  using (auth.uid() = host_id);

create policy "Public read rsvps"
  on community_event_rsvps for select
  using (true);

create policy "Users rsvp themselves"
  on community_event_rsvps for insert
  with check (auth.uid() = user_id);

create policy "Users cancel their rsvp"
  on community_event_rsvps for delete
  using (auth.uid() = user_id);

insert into community_forums (slug, name, description)
values
  ('research-exegesis', 'Research & Exegesis', 'Original languages, hermeneutics, and biblical interpretation'),
  ('content-creation', 'Content Creation', 'Sermon ideas, writing, and content preparation'),
  ('theological-discussion', 'Theological Discussion', 'Doctrine, church history, and systematic theology'),
  ('technical-support', 'Technical Support', 'Help with Veritas features'),
  ('feature-requests', 'Feature Requests', 'Suggestions for Veritas'),
  ('academic-collaboration', 'Academic Collaboration', 'Research projects and collaboration')
on conflict (slug) do nothing;

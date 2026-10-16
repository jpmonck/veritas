-- Per-user study threads. The Vercel function reads and writes these;
-- nothing here requires a long-running server.

create table if not exists study_conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null default 'New study',
  mode text not null default 'study' check (mode in ('study', 'prepare', 'language')),
  bible_version text not null default 'ESV',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists study_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references study_conversations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  packet jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_study_conversations_user_updated
  on study_conversations (user_id, updated_at desc);

create index if not exists idx_study_messages_conversation_created
  on study_messages (conversation_id, created_at);

alter table study_conversations enable row level security;
alter table study_messages enable row level security;

create policy "Users read own study conversations"
  on study_conversations for select
  using (auth.uid() = user_id);

create policy "Users insert own study conversations"
  on study_conversations for insert
  with check (auth.uid() = user_id);

create policy "Users update own study conversations"
  on study_conversations for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users delete own study conversations"
  on study_conversations for delete
  using (auth.uid() = user_id);

create policy "Users read own study messages"
  on study_messages for select
  using (auth.uid() = user_id);

create policy "Users insert own study messages"
  on study_messages for insert
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from study_conversations c
      where c.id = conversation_id and c.user_id = auth.uid()
    )
  );

create policy "Users delete own study messages"
  on study_messages for delete
  using (auth.uid() = user_id);

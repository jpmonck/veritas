# Personal Lexicon and Voice Capture

**Status:** design only. Nothing here has been implemented. The DDL and policy
blocks are sketches to review, not migrations to apply. No existing file was
changed to produce this document.

**Scope:** a private, per-user lexicon layered over the immutable core
lexicons (Greek, Hebrew, Aramaic, Latin), plus private voice capture and a
phonetic, user-annotated record of what was said.

**Related code read for this design:** `lib/services/phonetic-match.ts`,
`lib/services/lexicon-catalog.ts`, `lib/services/latin-lexicon.ts`,
`lib/services/strongs.ts`, `lib/services/spoken-reading.ts`,
`supabase/migrations/20261017150000_community.sql`,
`supabase/migrations/20261017000000_study_conversations.sql`,
`supabase/migrations/20250101000000_semantic_bible_search.sql`,
`supabase/migrations/20261026100000_audio_cache_hardening.sql`,
`app/api/voice/generate/route.ts`, `vercel.json`, `app/api/cron/daily-devotional/route.ts`.

---

## 0. Summary

1. **Core lexicon identity is textual, never a foreign key.** Personal rows
   point at `(core_language, core_scheme, core_key)` such as
   `('hebrew', 'strongs', 'H2617')` or `('latin', 'veritas_lemma', 'L0001')`.
   There is no FK into `greek_words`, `hebrew_words`, `aramaic_words`,
   `latin_words`, or the Latin JSON file, because none of those are stable.
2. **Overrides are projections, not copies.** A personal override stores only
   the fields the user changed plus `overridden_fields`. Deleting the overlay
   restores core with zero writes to core.
3. **"Remove" is suppression, not deletion.** The core row is untouched; the
   user's resolved view hides that core sense. Personal entries can be
   archived separately.
4. **Splits need lineage, and "split" without "merge" is incomplete.**
   `parent_entry_id` plus a revisions table records splits; merge is designed
   but deferred, because the unique-override rule makes merge a different
   operation (see A.4).
5. **RLS is owner-only on every user-data table, hanging off `auth.users.id`.**
   Every user-data row carries `user_id`; child rows carry a composite FK to
   the parent so a cross-user link is impossible even if an application check
   is missed. The storage deletion queue is the deliberate exception: no
   policies, service-role only.
6. **Audio goes in a private Storage bucket, not base64 in Postgres.** The
   existing `audio_cache` is the cautionary precedent: its own header says
   Storage is the right shape, and it could not migrate because the bytes were
   already base64 in Postgres.
7. **A captured recording is not a transcript in any honest sense.** General
   ASR is trained on natural language and will project unknown syllables onto
   real words, or hallucinate fluent religious text. The canonical output is a
   timestamped phonetic record plus the user's own glosses; ASR is an optional,
   labelled hint, never the record.
8. **`phonetic-match.ts` is reusable as a fallback matcher, not as the
   phonetic representation.** It is ASCII-only, gives short words zero fuzzy
   tolerance, and its digraph passes over-collapse some real pairs. A new
   syllable-aware candidate layer is required; the existing function's
   behaviour must stay pinned because the lexicon catalog ranks with it.
9. **The smallest honest slice is: personal lexicon + upload/record + private
   playback + a free-text note the user promotes to an entry.** No ASR, no
   automatic language attribution, no translation. That slice is useful on
   its own and proves the privacy and deletion story before any model is
   involved.
10. **Automatic translation or interpretation of tongues is explicitly out of
    scope, permanently, not just for v1.** The product is a notebook, not an
    interpreter.

---

## 0.1 Where the request's framing needs correction

These are not style quibbles; each changes the schema or the promise.

| Framing in the request | Technical problem | Design consequence |
| --- | --- | --- |
| "Core lexicons are immutable" | They are only *contractually* immutable. Greek words have been re-imported (`20261021100000_fix_import_greek_words_reload.sql`), Hebrew positions have been reconciled repeatedly, and the Latin read path is `lib/data/latin-clementine.json` even though a `latin_words` table exists. Core row UUIDs are not stable. | Link by normalised Strong's / Veritas lemma id, never by UUID. No FK. Handle dangling links explicitly. |
| "add, remove, edit, split, or override" a core entry | You cannot remove or edit a row you do not own. "Remove" and "edit" are view operations on a projection. | `suppress` and `override` are personal-table rows. Core has no write path in this feature. |
| "transcribed" | Glossolalia has no standard orthography, no lexicon, and no word boundaries. ASR emits words from a closed vocabulary; that is a projection, not a transcription. | Call it a **phonetic record**. `raw_text` exists only for ASR hints and is labelled unverified. |
| "possibly mixing Greek/Hebrew/Latin/Aramaic/English fragments" | Language identification from short, out-of-distribution audio is unreliable. A single window is often forced to one language. | Per-token language is a *hypothesis with confidence*, user-correctable. `unknown` is a normal answer. |
| "nonsense syllables meaningful only to them" | Meaning is assigned by the user. Any model that infers meaning is inventing it. | No semantic embeddings, auto-gloss, or Bible-verse association on unglossed syllables. |
| "so their personal dialect accumulates meaning over time" | This is the strongest part of the request, and it only works if the join key is stable across utterances. ASR words are not stable. | Cluster by a phonetic `sound_key`, not by ASR text. Personal prior outranks core frequency. |
| "every row user-scoped" + Supabase Storage | Table RLS does not apply to storage objects, and `auth.users` deletes do not cascade into Storage. | Separate storage policies plus a deletion queue that has no FK to `auth.users` (see C.5). |
| base64 audio in Postgres as an option | TOAST, WAL, backups, no Range/streaming, 33% inflation, and row-fetch memory all get worse. The repo already learned this. | Storage + metadata row. Comparison in C.6. |

### 0.2 Concurrent work in this checkout

As of this writing, another agent has uncommitted work at
`supabase/migrations/20261026120000_personal_lexicon.sql` and
`lib/services/personal-lexicon.ts`. It implements a narrower slice — gloss and
suppression on a single table — and does not cover voice, split, field-level
override, or revisions. It uses the same table name,
`personal_lexicon_entries`, with a different column set.

**Do not apply both shapes.** Before implementation, choose one:

- Extend that table and add the link, revision, and voice tables from this
  document; or
- keep that slice as a v0 and land this schema under different table names.

The precedence in that module (suppression first, personal gloss next, core
after) is compatible with A.5. The incompatibility is representational: a
single table cannot express a split into N senses or a sparse field-level
override without copying core text, which is the one thing this design is
trying to avoid.

---

## A. Schema

### A.1 Core identity: textual keys, no foreign keys

The core surfaces are:

| Language | Served source | Key | Notes |
| --- | --- | --- | --- |
| Greek | `greek_words.strongs_number` | `G####` | `normalizeStrongsId` strips leading zeros. |
| Hebrew | `hebrew_words.strongs_number` | `H####` | |
| Aramaic | `aramaic_words.strongs_number` | `H####` | Aramaic is filed under Hebrew numbering. `strongsLookupKey('aramaic','A4430')` returns `H4430`. Store the lookup key, keep `core_language='aramaic'`. |
| Latin | `lib/data/latin-clementine.json` (served), `latin_words` (exists, not read by the catalog) | `L####` | These are Veritas lemma ids, not Strong's numbers. `normalizeStrongsId` pads Latin to four digits (`L0001`), and five digits exist (`L10345`). |

Consequences:

- A personal link is `(core_language, core_scheme, core_key)`. `core_key` is the
  *lookup* key, already normalised by `normalizeStrongsId` and, for Aramaic,
  `strongsLookupKey`.
- `core_language` is not derivable from the key alone: an Aramaic word is filed
  under Hebrew numbering (`H4430`), so a bare `H####` lookup resolves by the
  caller's language hint and search order. The language is part of the identity.
- `core_scheme` is `'strongs' | 'veritas_lemma' | 'headword' | 'text_reference'`.
  The first two are canonical; `headword` is for a user who knows the word but
  not the number; `text_reference` is for an occurrence-level anchor and is
  deliberately deferred (occurrence ids change, and Greek/Hebrew/Aramaic use
  stored versification that differs from English in 38 NT chapters and the
  Psalms).
- No personal table has a FK into a core table. A core re-import cannot cascade
  or orphan a personal row; it can only make a link *unresolved*, which the
  read path reports.

The Latin inconsistency is worth fixing separately: either the read path moves
to `latin_words` or the table is dropped. Until then, links target the `L` id
that both representations share, and the design does not depend on which one
wins.

### A.2 Tables

All user-data tables live in `public` and have `user_id uuid not null
references auth.users(id) on delete cascade`. The one deliberate exception is
`pending_storage_deletions`, whose `user_id` is nullable and has **no FK**
(A.2.9); that is what lets the cleanup job outlive the account cascade.
User-facing tables have `created_at timestamptz not null default now()`; the
operational queue uses `enqueued_at` and the consent table uses `accepted_at`.
`updated_at` uses the existing `public.update_updated_at_column()` trigger
function.

Composite `on delete set null (column)` foreign keys below require PostgreSQL
15 or newer. Supabase currently runs a supported 15+ version; if that ever
stops being true, remove the self-referential FKs and enforce lineage in the
application, because a plain `set null` on a composite key would also null
`user_id` and break the ownership invariant.

#### A.2.1 `personal_lexicon_entries`

One row per user-visible headword/sense. This is the root of the lexicon side.

```sql
create table if not exists public.personal_lexicon_entries (
  id                  uuid primary key default gen_random_uuid(),
  user_id             uuid not null references auth.users(id) on delete cascade,
  headword            text not null check (char_length(headword) between 1 and 200),
  headword_normalized text not null check (char_length(headword_normalized) between 1 and 200),
  language_tag        text not null default 'undetermined'
                      check (language_tag in
                        ('greek','hebrew','aramaic','latin','english','undetermined','personal')),
  entry_scope         text not null default 'word'
                      check (entry_scope in ('syllable','word','phrase','utterance')),
  gloss               text not null default '' check (char_length(gloss) <= 2000),
  notes               text not null default '' check (char_length(notes) <= 8000),
  pronunciation       text,          -- the user's own respelling, e.g. "kheh-SED"
  phonetic            text,          -- IPA-ish string from the phone layer; not a respelling
  sound_key           text,          -- matching index, derived from pronunciation/phonetic
  sense_index         smallint not null default 0 check (sense_index >= 0),
  status              text not null default 'active' check (status in ('active','archived')),
  origin              text not null default 'manual'
                      check (origin in ('manual','voice','import')),
  overridden_fields   text[] not null default '{}',  -- subset of the core display fields
  parent_entry_id     uuid,          -- split lineage
  merged_into_entry_id uuid,         -- merge lineage (deferred operation)
  version             integer not null default 1 check (version >= 1),
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now(),

  constraint personal_lexicon_entries_id_user_key unique (id, user_id),
  constraint personal_lexicon_entries_natural_key
    unique (user_id, language_tag, headword_normalized, sense_index),
  constraint personal_lexicon_entries_parent_not_self
    check (parent_entry_id is null or parent_entry_id <> id),
  constraint personal_lexicon_entries_merge_not_self
    check (merged_into_entry_id is null or merged_into_entry_id <> id),
  constraint personal_lexicon_entries_overridden_fields_known
    check (overridden_fields <@ array['headword','gloss','notes','pronunciation','entry_scope']::text[]),
  constraint personal_lexicon_entries_parent_owner_fk
    foreign key (parent_entry_id, user_id)
    references public.personal_lexicon_entries (id, user_id)
    on delete set null (parent_entry_id),
  constraint personal_lexicon_entries_merge_owner_fk
    foreign key (merged_into_entry_id, user_id)
    references public.personal_lexicon_entries (id, user_id)
    on delete set null (merged_into_entry_id)
);
```

Notes:

- `headword_normalized` is computed in one shared TypeScript function (NFKC,
  casefold, collapse whitespace, strip surrounding punctuation, **keep**
  combining marks because Hebrew niqqud and Greek accents carry pronunciation).
  It is not a SQL generated column. The algorithm must be pinned by tests, and
  every writer must use it.
- `phonetic` and `sound_key` do different jobs. `phonetic` is the record of
  what was said; `sound_key` is a lossy index used for matching. Do not use
  `soundKey()` output as the stored phonetic record (see F.3).
- `overridden_fields` only matters for entries that have an `override` link.
  A field listed there is deliberately personal, including an empty string
  (deliberate blank). A field not listed inherits from core. This is how you
  distinguish "no opinion" from "I want this blank".
- `status='archived'` is the user deleting their own entry. Deleting the row
  entirely is also allowed and erases its revision history; the UI should say
  which one it is doing.

Indexes:

```sql
create index if not exists idx_personal_entries_user_headword
  on public.personal_lexicon_entries (user_id, headword_normalized);
create index if not exists idx_personal_entries_user_sound
  on public.personal_lexicon_entries (user_id, sound_key)
  where status = 'active' and sound_key is not null;
create index if not exists idx_personal_entries_user_updated
  on public.personal_lexicon_entries (user_id, updated_at desc);
```

Natural key: `(user_id, language_tag, headword_normalized, sense_index)`.
`headword` itself is mutable (rename is an edit, not a new entry); `sense_index`
lets homonyms exist without inventing a different spelling. Split children get
new `sense_index` values, so a split never violates this key.

#### A.2.2 `personal_lexicon_links`

The link table is what makes split, suppress, and multi-sense possible without
duplicating core rows.

```sql
create table if not exists public.personal_lexicon_links (
  id                 uuid primary key default gen_random_uuid(),
  user_id            uuid not null references auth.users(id) on delete cascade,
  entry_id           uuid not null,
  relation           text not null
                     check (relation in ('override','suppress','derived_from','sense_of')),
  core_language      text not null check (core_language in ('greek','hebrew','aramaic','latin')),
  core_scheme        text not null
                     check (core_scheme in ('strongs','veritas_lemma','headword','text_reference')),
  core_key           text not null check (char_length(core_key) between 1 and 200),
  core_lemma_snapshot text,          -- display-only citation; never authoritative
  note               text not null default '' check (char_length(note) <= 2000),
  created_at         timestamptz not null default now(),

  constraint personal_lexicon_links_id_user_key unique (id, user_id),
  constraint personal_lexicon_links_entry_owner_fk
    foreign key (entry_id, user_id)
    references public.personal_lexicon_entries (id, user_id)
    on delete cascade,
  constraint personal_lexicon_links_natural_key
    unique (entry_id, relation, core_language, core_scheme, core_key),
  constraint personal_lexicon_links_key_shape check (
    (core_scheme = 'strongs'      and core_key ~ '^[GH][1-9][0-9]{0,4}$')
    or (core_scheme = 'veritas_lemma' and core_key ~ '^L[0-9]{4,5}$')
    or (core_scheme = 'headword'  and core_key <> '')
    or (core_scheme = 'text_reference' and core_key ~ '^.+ [0-9]+:[0-9]+#[0-9]+$')
  )
);
```

The constraint that makes resolution deterministic:

```sql
-- A user may have at most one override OR one suppression for a given core
-- sense. Splits and merges use derived_from / sense_of, which are many-to-many
-- by design. This turns "which override wins?" into a constraint violation
-- rather than a race.
create unique index if not exists personal_lexicon_one_view_per_core
  on public.personal_lexicon_links (user_id, core_language, core_scheme, core_key)
  where relation in ('override','suppress');

create index if not exists idx_personal_links_core
  on public.personal_lexicon_links (core_language, core_scheme, core_key);
create index if not exists idx_personal_links_user_relation
  on public.personal_lexicon_links (user_id, relation);
```

`text_reference` key format: `"<book> <chapter>:<verse>#<word_index>"`, using
English versification at link time. Resolution converts to stored numbering
with the existing `englishToGreekVerse` / `englishToHebrewVerse` helpers. This
is deferred because occurrence positions are the least stable part of the
corpus.

Aramaic canonicalisation at write time:

```text
A4430  ->  core_language='aramaic', core_scheme='strongs', core_key='H4430'
```

Do not store `A4430`; resolution calls `strongsLookupKey` and would produce a
second identity for the same row.

#### A.2.3 `personal_lexicon_revisions`

Append-only history. Split and merge are not reversible without it, and users
editing a private glossary deserve undo.

```sql
create table if not exists public.personal_lexicon_revisions (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  entry_id    uuid not null,
  revision    integer not null check (revision >= 1),
  change_kind text not null check (change_kind in
                ('create','edit','override','suppress','unsuppress',
                 'split','merge','archive','restore','link','unlink')),
  snapshot    jsonb not null,   -- entry row + its links at this revision
  created_at  timestamptz not null default now(),

  constraint personal_lexicon_revisions_entry_owner_fk
    foreign key (entry_id, user_id)
    references public.personal_lexicon_entries (id, user_id)
    on delete cascade,
  constraint personal_lexicon_revisions_natural_key unique (entry_id, revision)
);
```

RLS is select + insert only (B.4). The row is immutable in practice. Snapshot
contains no audio and no other user's data.

#### A.2.4 `voice_captures`

One row per recording or upload. Metadata only; bytes are in Storage.

```sql
create table if not exists public.voice_captures (
  id                  uuid primary key default gen_random_uuid(),
  user_id             uuid not null references auth.users(id) on delete cascade,
  title               text not null default 'Untitled capture'
                      check (char_length(title) between 1 and 200),
  capture_kind        text not null check (capture_kind in ('upload','live')),
  pipeline_status     text not null default 'uploaded'
                      check (pipeline_status in ('uploaded','processing','ready','failed')),
  audio_status        text not null default 'present'
                      check (audio_status in ('present','expired','deleted')),
  bucket_id           text not null default 'voice-captures'
                      check (bucket_id = 'voice-captures'),
  object_path         text not null,
  audio_sha256        text check (audio_sha256 ~ '^[0-9a-f]{64}$'),
  audio_bytes         bigint not null check (audio_bytes between 1 and 26214400),
  audio_mime          text not null check (audio_mime in
                        ('audio/webm','audio/ogg','audio/mp4','audio/mpeg',
                         'audio/wav','audio/x-m4a')),
  duration_ms         integer not null check (duration_ms between 1 and 600000),
  language_hints      text[] not null default '{}',  -- user-selected, not detected
  consent_version     text not null check (consent_version ~ '^voice-v[0-9]+$'),
  consent_at          timestamptz not null,
  retain_audio_until  timestamptz,   -- NULL = no automatic expiry
  asr_provider        text,
  asr_model           text,
  asr_request_id      text,
  asr_retention_until timestamptz,
  failure_reason      text check (failure_reason is null or char_length(failure_reason) <= 500),
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now(),

  constraint voice_captures_id_user_key unique (id, user_id),
  constraint voice_captures_object_owner_prefix check (
    split_part(object_path, '/', 1) = user_id::text
    and split_part(object_path, '/', 2) = id::text
  ),
  constraint voice_captures_bucket_path_key unique (bucket_id, object_path),
  constraint voice_captures_present_has_bytes
    check (audio_status <> 'present' or audio_bytes > 0)
);
```

Indexes:

```sql
create index if not exists idx_voice_captures_user_created
  on public.voice_captures (user_id, created_at desc);
create index if not exists idx_voice_captures_retention
  on public.voice_captures (audio_status, retain_audio_until)
  where audio_status = 'present' and retain_audio_until is not null;
```

`duration_ms` is verified server-side from the object (ffprobe in the worker),
not trusted from the client. The 10-minute cap is a product limit; the column
check enforces it. The 25 MiB cap matches `audio_cache`'s
`MAX_CACHEABLE_AUDIO_BYTES` (24 MiB) closely; pick one number and use it
everywhere.

`pipeline_status` and `audio_status` are deliberately separate: expiring audio
must not rewrite a successful phonetic record as a failure.

#### A.2.5 `voice_capture_transcripts`

A transcript row is one immutable attempt at a phonetic record. It is not
edited in place; corrections create a new revision.

```sql
create table if not exists public.voice_capture_transcripts (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references auth.users(id) on delete cascade,
  capture_id      uuid not null,
  revision        integer not null check (revision >= 1),
  is_current      boolean not null default false,
  engine          text not null check (engine in ('manual','phone','asr_hint','hybrid')),
  engine_model    text,
  language_mode   text not null default 'undetermined'
                  check (language_mode in ('undetermined','mixed','single')),
  raw_text        text check (raw_text is null or char_length(raw_text) <= 20000),
  phonetic_text   text check (phonetic_text is null or char_length(phonetic_text) <= 20000),
  confidence      numeric(3,2) check (confidence is null or confidence between 0 and 1),
  created_at      timestamptz not null default now(),

  constraint voice_capture_transcripts_id_user_key unique (id, user_id),
  -- The triple is what lets a token prove it belongs to this capture, not just
  -- to this user. Without it, a token could reference a transcript from a
  -- different capture owned by the same person.
  constraint voice_capture_transcripts_id_capture_user_key unique (id, capture_id, user_id),
  constraint voice_capture_transcripts_capture_owner_fk
    foreign key (capture_id, user_id)
    references public.voice_captures (id, user_id)
    on delete cascade,
  constraint voice_capture_transcripts_natural_key unique (capture_id, revision)
);

create unique index if not exists voice_capture_one_current_transcript
  on public.voice_capture_transcripts (capture_id)
  where is_current;
```

`raw_text` is only populated when `engine` includes `asr_hint`, and the UI must
label it "possible words (unverified)". A manual transcript has
`phonetic_text` and no `raw_text`.

#### A.2.6 `voice_capture_tokens`

The unit a user annotates. Tokens are produced by the phone layer, by manual
splitting, or (hint mode) by an ASR alignment.

```sql
create table if not exists public.voice_capture_tokens (
  id                   uuid primary key default gen_random_uuid(),
  user_id              uuid not null references auth.users(id) on delete cascade,
  capture_id           uuid not null,
  transcript_id        uuid not null,
  token_index          integer not null check (token_index >= 0),
  segment_index        integer not null default 0 check (segment_index >= 0),
  surface              text not null check (char_length(surface) between 1 and 200),
  normalized           text not null default '' check (char_length(normalized) <= 200),
  script               text not null default 'unknown'
                       check (script in ('latin','greek','hebrew','mixed','unknown')),
  language_guess       text not null default 'unknown'
                       check (language_guess in
                         ('greek','hebrew','aramaic','latin','english','unknown')),
  language_confidence  numeric(3,2) check (language_confidence is null or language_confidence between 0 and 1),
  language_alternatives jsonb,     -- optional full distribution for UI/debug; not used for resolution
  phonetic             text,       -- IPA-ish phone string for this token
  respelling           text,       -- user-editable respelling
  sound_key            text,
  start_ms             integer check (start_ms is null or start_ms >= 0),
  end_ms               integer check (end_ms is null or end_ms >= 0),
  source               text not null default 'manual'
                       check (source in ('phone','asr_hint','manual')),
  confidence           numeric(3,2) check (confidence is null or confidence between 0 and 1),
  personal_entry_id    uuid,       -- explicit user confirmation, not a model guess
  annotation_note      text not null default '' check (char_length(annotation_note) <= 2000),
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now(),

  constraint voice_capture_tokens_id_user_key unique (id, user_id),
  constraint voice_capture_tokens_capture_owner_fk
    foreign key (capture_id, user_id)
    references public.voice_captures (id, user_id)
    on delete cascade,
  constraint voice_capture_tokens_transcript_owner_fk
    foreign key (transcript_id, capture_id, user_id)
    references public.voice_capture_transcripts (id, capture_id, user_id)
    on delete cascade,
  constraint voice_capture_tokens_entry_owner_fk
    foreign key (personal_entry_id, user_id)
    references public.personal_lexicon_entries (id, user_id)
    on delete set null (personal_entry_id),
  constraint voice_capture_tokens_natural_key unique (transcript_id, token_index),
  constraint voice_capture_tokens_time_order
    check (start_ms is null or end_ms is null or start_ms < end_ms)
);

create index if not exists idx_voice_tokens_user_sound
  on public.voice_capture_tokens (user_id, sound_key)
  where sound_key is not null;
create index if not exists idx_voice_tokens_transcript
  on public.voice_capture_tokens (transcript_id, token_index);
```

`language_guess` defaults to `unknown`; it is never `not null` meaning "we know".
`personal_entry_id` is set only by a user action. The pipeline writes candidates,
not confirmations.

#### A.2.7 `voice_capture_token_candidates`

The top-k alternatives that make the ambiguity visible and auditable.

```sql
create table if not exists public.voice_capture_token_candidates (
  id                 uuid primary key default gen_random_uuid(),
  user_id            uuid not null references auth.users(id) on delete cascade,
  token_id           uuid not null,
  rank               smallint not null check (rank between 1 and 8),
  core_language      text not null check (core_language in ('greek','hebrew','aramaic','latin')),
  core_scheme        text not null
                     check (core_scheme in ('strongs','veritas_lemma','headword','text_reference')),
  core_key           text not null,
  core_lemma_snapshot text,
  score              numeric(5,4) not null check (score between 0 and 1),
  edit_distance      smallint check (edit_distance is null or edit_distance >= 0),
  matched_via        text not null
                     check (matched_via in ('sound_key','edit_distance','script','asr_word','personal_prior')),
  created_at         timestamptz not null default now(),

  constraint voice_candidates_token_owner_fk
    foreign key (token_id, user_id)
    references public.voice_capture_tokens (id, user_id)
    on delete cascade,
  constraint voice_candidates_natural_key unique (token_id, rank)
);
```

No FK to core, for the same reason as links. Candidates are machine output and
can be regenerated; deleting and re-inserting them is normal.

#### A.2.8 `voice_consent_acceptances`

Consent must survive deletion of the recording it applies to.

```sql
create table if not exists public.voice_consent_acceptances (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references auth.users(id) on delete cascade,
  consent_version text not null check (consent_version ~ '^voice-v[0-9]+$'),
  document_hash   text not null,   -- SHA-256 of the exact copy shown
  accepted_at     timestamptz not null default now(),
  withdrawn_at    timestamptz,
  constraint voice_consent_natural_key unique (user_id, consent_version)
);
```

The copy itself lives in the repo (`docs/legal/voice-consent/<version>.md`
proposed) and is served with a hash. Changing the copy requires a new version;
existing users are re-asked before their next capture.

#### A.2.9 `pending_storage_deletions`

Operational, not user-facing. This table exists because Storage objects are not
covered by `auth.users` cascades.

```sql
create table if not exists public.pending_storage_deletions (
  id            bigserial primary key,
  bucket_id     text not null,
  object_path   text not null,
  user_id       uuid,             -- deliberately NOT a FK
  reason        text not null check (reason in
                  ('capture_deleted','retention','account_deleted','orphan')),
  enqueued_at   timestamptz not null default now(),
  attempts      integer not null default 0,
  last_attempt_at timestamptz,
  last_error    text,
  done_at       timestamptz,
  constraint pending_storage_deletions_path_shape
    check (user_id is null or split_part(object_path, '/', 1) = user_id::text)
);

create unique index if not exists pending_storage_deletions_open_key
  on public.pending_storage_deletions (bucket_id, object_path, reason)
  where done_at is null;
```

**The absence of the FK is the design.** If this table referenced
`auth.users(id) on delete cascade`, deleting the account would delete the
cleanup jobs along with the rows, and the audio would remain in Storage
forever. The worker sweeps `{user_id}/` by prefix after the account row is
gone, then marks these rows done.

### A.3 Natural keys, summarised

| Table | Natural key | Why |
| --- | --- | --- |
| `personal_lexicon_entries` | `(user_id, language_tag, headword_normalized, sense_index)` | Lets homonyms and split senses coexist; rename does not create a duplicate. |
| `personal_lexicon_links` | `(entry_id, relation, core_language, core_scheme, core_key)` | One link per relation per entry per core sense. |
| `personal_lexicon_links` (view uniqueness) | partial unique `(user_id, core_language, core_scheme, core_key) where relation in ('override','suppress')` | Makes ambiguity impossible; resolution does not need a "last write wins" rule for the common case. |
| `personal_lexicon_revisions` | `(entry_id, revision)` | Append-only history. |
| `voice_captures` | surrogate `id`; unique `(bucket_id, object_path)` | Re-uploading the same bytes is legitimate; the path is the storage identity. |
| `voice_capture_transcripts` | `(capture_id, revision)`; partial unique current | Immutable attempts. |
| `voice_capture_tokens` | `(transcript_id, token_index)` | Positional identity within one attempt. |
| `voice_capture_token_candidates` | `(token_id, rank)` | Deterministic top-k. |
| `voice_consent_acceptances` | `(user_id, consent_version)` | One acceptance per version. |
| `pending_storage_deletions` | partial unique `(bucket_id, object_path, reason) where done_at is null` | Idempotent enqueue. |

Archived entries still occupy their natural key. "Add" for an archived form
should restore it (with a revision), not insert a duplicate; the UI must not
create a silent second row with the same headword.

### A.4 Operations

All operations are one transaction (an RPC is the cleanest surface).

| Operation | What is written | What is not written |
| --- | --- | --- |
| **Add** | `personal_lexicon_entries` row, `origin='manual'`; revision `create`. No link. | Core. |
| **Override** | Entry row with the user's fields, `overridden_fields` listing exactly the fields they changed; link `relation='override'`. Display pre-fills from core but stores no core copy. | Core. |
| **Edit** | Entry field update + `version = version + 1` + revision `edit` with the post-change snapshot (undo uses the previous revision's snapshot). | Core. |
| **Remove a core sense** | Entry row (usually with a note explaining why) + link `relation='suppress'`. The core sense disappears from this user's resolved view. | Core. Deleting the suppress row restores it with no other work. |
| **Remove a personal entry** | `status='archived'` (reversible) or row delete (also deletes revisions). | Core. |
| **Split** | Parent `status='archived'`; N child entries, each `parent_entry_id = parent`, distinct `sense_index`, link `relation='derived_from'` to the same core key as the parent (if any). Revision `split` on parent and `create` on children. | Core. Two children cannot both be `override` for the same core; `derived_from` is why split works at all. |
| **Merge** (deferred) | Source entries archived; target gets `relation='sense_of'` links for each source's core key; `merged_into_entry_id` set. Revision `merge`. | Core. Merge is not just "split backwards": `sense_of` is many-to-many, whereas `override` is unique per core. This is why it is deferred rather than squeezed into v1. |
| **Unsplit / restore** | Unarchive parent, archive children; revision `restore`. | Core. |

Two rules that matter:

1. **Deleting an overlay is always sufficient.** There is no "unhide core" data
   operation, because the resolved view is computed. This is the main reason
   overrides are projections instead of copies.
2. **Split children are independent entries.** Editing one does not edit its
   siblings. A future "apply to all senses" action would be explicit, not
   implicit.

### A.5 Conflict and resolution order (explicit)

This is the order for resolving a core sense or a token. It is deterministic
and must be implemented in one place, with table-driven tests.

**Step 0 — gather.** Collect core candidates for the language/key (read-only)
and personal candidates for the user.

**Step 1 — suppression filter.** Drop any core candidate for which the user has
an active `suppress` link on the same
`(core_language, core_scheme, core_key)`. Suppression never drops a personal
entry, never affects another user, and never deletes data. Because of the
partial unique index, an override and a suppression cannot both exist for the
same core sense; if the constraint is ever removed, **suppression wins over
override** and the override is reported as a data conflict.

**Step 2 — override overlay.** For each surviving core candidate, apply the
single active `override` link. For each field in `overridden_fields`, the
personal value replaces the core value (including an empty string for a
deliberate blank). Fields not listed inherit core. The personal entry is the
display identity; the core entry is still the lexical anchor.

**Step 3 — personal exact.** A personal entry whose
`headword_normalized` equals the token's normalized surface, and whose
`language_tag` is either the token's language hypothesis or `undetermined`,
beats a core *exact* match. (If an override already matched in step 2, it stays;
step 3 is for standalone entries.)

**Step 4 — personal phonetic.** A personal entry with equal `sound_key`, or
within the configured distance, ranked by the user's own confirmed-use prior
(descending), then by recency. This is the dialect-memory tier.

**Step 5 — core exact.** Normalized lemma, transliteration, phonetic, or
Strong's/Veritas key equality.

**Step 6 — core phonetic.** `sound_key` equality, then bounded edit distance
against romanised forms, across **all four** core languages. Language is a
candidate attribute, not a filter.

**Step 7 — unresolved.** Keep the surface form, phonetic string, and
`sound_key`; offer "create an entry". This is a valid and common result and
must not be treated as an error.

**Tie-breaks, in order, within any tier:**

1. Link specificity: `text_reference` > `strongs` > `veritas_lemma` > `headword`.
2. Language exactness: the token's script/language hypothesis matches the
   candidate's `core_language`; otherwise the candidate is cross-language.
3. The user's confirmed-use count for that entry (descending).
4. `entry.version` or `updated_at` (descending) for personal entries.
5. `id` (ascending) as the final deterministic tie-break. Never rely on
   Postgres physical order or `random()`.

**Hard rules:**

- No tier may be skipped to "find something". If step 4 finds nothing and step
  6 finds a weak collision, the answer is step 7 plus a low-confidence
  candidate list, not a confident wrong gloss.
- Resolution is read-only and computed on read. Do not persist a "resolved
  gloss" column; if the user edits or deletes an overlay, the next read must
  reflect it with no backfill. It never creates or edits a personal entry, and
  it never writes to core.
- A token's `personal_entry_id` is a user confirmation. A candidate is never
  silently promoted.

### A.6 Invariants and dangling core links

- `core_key` is stored already normalised; a write path that forgets
  `normalizeStrongsId` is a bug. The check constraint catches shape, not
  zero-padding, so normalisation stays in one TS function.
- If a core key no longer resolves (re-import, Latin path change), the personal
  entry and link remain. The read path returns:
  `{ entry, core: null, core_status: 'unresolved', core_lemma_snapshot }`.
  The UI shows "core link not found" and offers re-link. There is no cascade
  and no data loss.
- `core_lemma_snapshot` is a citation for display and export only. It is never
  used to match or to overwrite core. When the core key resolves, display the
  live core entry; use the snapshot only in the unresolved state.
- An Aramaic link stores `core_language='aramaic'`, `core_key='H####'`; a
  Hebrew link may share the same `H####`. Resolution must pass the language
  hint (as `getLexiconEntry` already does) or it will prefer Hebrew.
- Core immutability is a contract, not a database-enforced property. The
  feature must contain no INSERT/UPDATE/DELETE against core tables. A CI grep
  for the core table names in the new service modules is cheap and worth it;
  the existing read-only audit role is the model for "read, never write".

---

## B. RLS

### B.1 Where user identity hangs off

`auth.users.id`. Not `user_profiles` (a user may not have a row), not
`community_profiles` (public-read, and not guaranteed). Every user-data table
in this feature has its own `user_id uuid not null references
auth.users(id) on delete cascade`, including child tables, so RLS never has to
traverse a parent to know the owner. The deletion queue is the one table with a
nullable, FK-free `user_id`, and it is not user-readable at all.

The roots are:

- `personal_lexicon_entries` for the lexicon side.
- `voice_captures` for the voice side.

Children additionally carry composite foreign keys
`(parent_id, user_id) → parent(id, user_id)`, which is why each parent declares
`unique (id, user_id)`. This makes a cross-user child row impossible even if an
application check is bypassed, and it makes the RLS predicate simple.

### B.2 Exact policy shape

This mirrors `20261017150000_community.sql` and
`20261017000000_study_conversations.sql`: same predicate, same four verbs.

```sql
alter table public.personal_lexicon_entries enable row level security;

create policy "Users read own personal lexicon entries"
  on public.personal_lexicon_entries for select
  to authenticated
  using (auth.uid() = user_id);

create policy "Users insert own personal lexicon entries"
  on public.personal_lexicon_entries for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Users update own personal lexicon entries"
  on public.personal_lexicon_entries for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users delete own personal lexicon entries"
  on public.personal_lexicon_entries for delete
  to authenticated
  using (auth.uid() = user_id);

revoke all on public.personal_lexicon_entries from anon;
```

`to authenticated` is identical in effect to the community pattern (which
omits it) but makes the anon exclusion explicit. An anon request has no
`auth.uid()`, matches no policy, and sees no rows even if the default grant
survives.

### B.3 Child-table pattern

For `personal_lexicon_links`, `voice_capture_transcripts`,
`voice_capture_tokens`, and `voice_capture_token_candidates`:

```sql
alter table public.personal_lexicon_links enable row level security;

create policy "Users read own personal lexicon links"
  on public.personal_lexicon_links for select
  to authenticated
  using (auth.uid() = user_id);

create policy "Users insert own personal lexicon links"
  on public.personal_lexicon_links for insert
  to authenticated
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.personal_lexicon_entries e
      where e.id = entry_id and e.user_id = auth.uid()
    )
  );

create policy "Users update own personal lexicon links"
  on public.personal_lexicon_links for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users delete own personal lexicon links"
  on public.personal_lexicon_links for delete
  to authenticated
  using (auth.uid() = user_id);

revoke all on public.personal_lexicon_links from anon;
```

The same `exists` check applies to every child insert, using the immediate
parent:

| Child | Existence check |
| --- | --- |
| `personal_lexicon_links` | `personal_lexicon_entries` |
| `voice_capture_transcripts` | `voice_captures` |
| `voice_capture_tokens` | `voice_capture_transcripts` (and the capture) |
| `voice_capture_token_candidates` | `voice_capture_tokens` |

For candidates, authenticated users need **select only**. The pipeline writes
them with the service role after the user has uploaded; there is no insert
policy for `authenticated`, so a browser cannot fabricate a candidate. If the
candidate layer later runs with the user's own JWT, add an insert policy with
the parent check and nothing else.

`voice_captures` uses the same four-policy block as
`personal_lexicon_entries`, with `user_id` swapped for its own column.

### B.4 Append-only revisions and immutable transcripts

`personal_lexicon_revisions` and `voice_consent_acceptances` are append-only:

```sql
create policy "Users read own personal lexicon revisions"
  on public.personal_lexicon_revisions for select
  to authenticated
  using (auth.uid() = user_id);

create policy "Users append own personal lexicon revisions"
  on public.personal_lexicon_revisions for insert
  to authenticated
  with check (auth.uid() = user_id);
```

No update or delete policy. Deletion happens only by cascade when the entry is
deleted. If the product needs "delete my history but keep the entry", add a
narrow delete policy; do not add `for all`.

`voice_consent_acceptances` follows the same select + insert shape, with
`with check (auth.uid() = user_id)`. Withdrawal is a narrow
`security definer` RPC that sets `withdrawn_at`; do not expose a general update
policy, because the version and document hash are evidence.

`pending_storage_deletions` is operational: enable RLS, create **no** policies,
and `revoke all` from `anon` and `authenticated`. Only the service role and the
security-definer enqueue trigger may touch it. A user must not be able to read
another user's pending paths or mark a deletion done.

Transcripts are immutable except for the `is_current` flag. Do not expose a
general update policy and rely on the client. Either:

- expose a `security definer` RPC `set_current_transcript(capture_id,
  transcript_id)` that locks the capture, flips the flag, and is revoked from
  `public`/`anon`, or
- add a trigger that raises if any column other than `is_current` changes, and
  a narrowly scoped update policy.

Option 1 is preferred; it is one round trip and one place to audit.

### B.5 Storage policies

There are currently **no** storage policies in the migrations in this
repository; the only Storage use is `sermon-audio`, which is a **public** bucket
(`createBucket(bucketId, { public: true })`). Do not copy that for voice.

```sql
-- Bucket: private, size- and MIME-limited.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'voice-captures',
  'voice-captures',
  false,
  26214400,
  array['audio/webm','audio/ogg','audio/mp4','audio/mpeg','audio/wav','audio/x-m4a']
)
on conflict (id) do update
  set public = false,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

create policy "Voice objects: owner reads"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'voice-captures'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Voice objects: owner uploads"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'voice-captures'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Voice objects: owner deletes"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'voice-captures'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
```

Notes:

- The `voice_captures.object_owner_prefix` check enforces the same invariant in
  the table, so a path cannot drift from the owner.
- A signed URL is a bearer token; the storage policy is what prevents a user
  from minting a URL for another prefix. The server must mint with the
  **user-scoped** client, not the service role. If it uses the service role, it
  must do the ownership check itself, because the service role bypasses these
  policies.
- Storage policies cover objects, not bytes in a Postgres column. Choosing
  Storage is what makes these policies possible at all.

### B.6 RLS tests

- Two users, same core key: A overrides H2617, B sees core unchanged.
- A cannot insert a link with B's `entry_id` (composite FK + RLS).
- A cannot select B's token by guessing a UUID.
- A cannot mint a signed URL for `B/...` with the user client.
- Deleting A's `auth.users` row removes all A's table rows; the
  `pending_storage_deletions` rows survive and the worker removes the prefix.
- An anon key sees zero rows in every table.
- A direct `insert into voice_capture_token_candidates` with the user JWT fails.

---

## C. Storage

### C.1 Bucket layout and privacy

- Bucket: `voice-captures`, **private** (`public = false`).
- Path: `{user_id}/{capture_id}/source.{ext}`. One source object per capture,
  plus an optional disposable derivative (see below).
- No public URL is ever stored. `voice_captures` stores `bucket_id` and
  `object_path`, not a URL.
- Do not reuse `sermon-audio`. It is public, it is for generated TTS, and its
  lifecycle is unrelated.
- Optional derived object (phase 3+):
  `{user_id}/{capture_id}/normalized.opus`. Treat it as disposable; the source
  is the object of record. If both exist, deletion must remove both, which is
  why the deletion queue is path-based rather than capture-based.

### C.2 Signed URLs

- Mint server-side after `supabase.auth.getUser()` and an ownership check.
- TTL: 120 seconds for playback; 900 seconds for an export artifact. Never
  store a signed URL in the database or in a log.
- `Cache-Control: private, no-store` on the endpoint that returns one.
- A signed URL cannot be revoked before it expires. Keep the TTL short; that is
  the only mitigation.
- For upload, use a signed upload URL with the path chosen by the server
  (`{user_id}/{capture_id}/source.webm`), not by the client. A client-chosen
  path is a path-traversal and overwrite risk even with a prefix policy.

### C.3 Limits and quotas

| Limit | Value | Enforced where |
| --- | --- | --- |
| Per-file size | 25 MiB | bucket `file_size_limit`, table check, and a HEAD after upload |
| Per-capture duration | 10 min | worker probe (`ffprobe`); never trust the client |
| Per-user storage | 500 MiB (about 200 ten-minute Opus captures) | finalize endpoint, counted from `voice_captures.audio_bytes` |
| Per-user capture count | 200 | finalize endpoint |
| MIME types | webm/ogg/mp4/mpeg/wav/x-m4a | bucket and table check |
| Concurrent processing | 1 per user | queue/worker |

The duration limit is the one users will hit. A 10-minute monologue at 32 kbps
Opus is about 2.4 MB; a WAV of the same is about 53 MB. Tell the client to
record Opus where possible and reject oversized WAV before upload.

### C.4 Retention

Recommended defaults:

- **Audio:** 90 days, matching the existing `cleanup_old_audio_cache()`
  precedent, with a per-capture "keep" that sets `retain_audio_until = NULL`.
  Expiry sets `audio_status='expired'` and enqueues the object; the transcript
  and glosses remain.
- **Phonetic record, tokens, glosses, revisions:** retained until the user
  deletes them. These are small and are the point of the feature.
- **ASR provider artifacts:** deleted as soon as the response is received,
  subject to the contract; `asr_retention_until` records the contractual
  deadline and a job asserts it.
- **Export artifacts:** deleted after 24 hours.

Retention is a user-facing setting, not a hidden job. The UI must show the
deletion date on each capture, and "keep" must be reversible.

### C.5 Deletion on capture and account delete

Storage is not cascaded by `auth.users`. The flow must be explicit.

**Delete one capture (user action):**

1. Verify ownership with the user-scoped client.
2. Delete the `voice_captures` row. All child rows cascade.
3. An `after delete` trigger (security definer, `set search_path = public`,
   execute revoked from `public`/`anon`/`authenticated`) inserts
   `(bucket_id, object_path, user_id, 'capture_deleted')` into
   `pending_storage_deletions`.
4. A worker (Vercel cron route, `CRON_SECRET`-protected, like
   `app/api/cron/daily-devotional`) deletes the object with the service role,
   marks `done_at`, and retries with backoff on failure.
5. The UI reports "deleted" only after the row is gone; the object may lag by
   one cron interval, which the privacy copy should say (or the delete endpoint
   can synchronously attempt the object delete and fall back to the queue).

**Delete the account:**

The repository has no account-deletion route today (`deleteUser` is not called
anywhere). This feature needs one, or an operator runbook that runs the same
steps. Do not rely on the Supabase dashboard's "delete user" button alone: it
cascades the tables and leaves the objects.

1. Queue every `object_path` for the user **before** deleting the auth row, or
   queue the prefix sweep.
2. Delete `auth.users` (cascade removes all feature rows).
3. The worker lists `{user_id}/` and deletes every object, then marks the queue
   rows done.
4. Verify: list the prefix again; if non-empty, alert. A silent failure here is
   a privacy incident.

**The trigger must not depend on the user row still existing.** That is why
`pending_storage_deletions.user_id` has no FK. This is the single most
important operational detail in the storage design.

An orphan sweeper should also run weekly: list `voice-captures/**`, and for any
path whose capture row is gone, enqueue `reason='orphan'`. This catches
interrupted uploads (object written, finalize never called).

### C.6 Base64 in Postgres vs Storage

| Dimension | Base64/bytea in Postgres | Supabase Storage |
| --- | --- | --- |
| Size on disk | Base64 inflates ~33%; a 2.4 MB capture is ~3.2 MB of text | 2.4 MB object |
| TOAST / row fetch | Out-of-line, but the full value is read on `select *` and by PostgREST | Only the metadata row is read |
| WAL / replication / backups | Every byte is written, replicated, and backed up with the DB | Object store handles it separately |
| Streaming / Range requests | No; the whole value is materialised in the route | Yes, native |
| HTTP caching / CDN | No | Yes |
| Lifecycle/retention | Hand-written cron `DELETE`; no object lifecycle | Bucket policies + deletion job |
| Access control | Table RLS, all-or-nothing per row | Object policies + short signed URLs |
| Postgres limits | 1 GB field, but memory and TOAST pressure long before | Designed for large objects |
| Existing precedent | `audio_cache` stores base64 in a TOASTed text column; its header says Storage is the right shape and that it could not migrate because the bytes were already there | New audio has no backfill problem |

**Recommendation: Storage.** The base64 option is only defensible for tiny,
short-lived cached audio, and even there this repo has already recorded that it
is the wrong shape. Storing a user's private voice recording as a base64 text
column would be worse on every axis, and it would make the deletion story
harder, not easier.

### C.7 Upload transport reality

Vercel Functions have a request-body limit around 4.5 MB. A 10-minute recording
will exceed it. Do **not** design the upload as `POST multipart/form-data` to a
Next.js route.

- Client asks the server for a capture id + signed upload URL (auth required,
  path forced by the server).
- Client uploads directly to Storage.
- Client calls `POST /api/voice/captures/{id}/finalize` with metadata
  (`sha256`, bytes, mime, duration from `MediaRecorder`).
- Server HEADs the object, verifies size/mime, probes duration in the worker,
  and only then marks the capture `uploaded`/`processing`.
- Live recording follows the same path on stop. V1 does not stream audio or
  stream transcription; recording is local, upload is on stop.

This also keeps the ASR worker out of the request path. Cloud ASR should be
submit-and-poll (or webhook), with `asr_request_id` stored. A 60-second
`maxDuration` route cannot transcribe 10 minutes reliably, and a synchronous
route would hold the user's connection for no reason.

### C.8 Metadata stripping and validation

- Reject anything outside the MIME allowlist, and verify magic bytes, not just
  the declared type.
- Strip container metadata (ID3, creation time, device model, location tags) in
  the worker with `ffmpeg -map_metadata -1`. Uploaded files can carry more than
  the user intended.
- Normalise to 16 kHz mono for the phone layer. Keep the source object; do not
  overwrite it with the derivative.
- Do not run the phone model on the raw 48 kHz stereo source; resample first.
- Do not assume `ffmpeg` exists in a Vercel Function. Duration probing and
  normalisation belong in the dedicated worker, or in a WASM probe in the
  browser for the pre-upload check. The bucket size limit and the table check
  are the backstop if the probe is skipped.

---

## D. ASR reality check

### D.1 Why general ASR cannot do this

General ASR models are trained to map acoustics to words in natural languages.
Their decoder is conditioned on a language model and a vocabulary of real
words. Feed them glossolalia and one of three things happens:

1. **Substitution.** The nearest real-language sequence is returned, often with
   plausible grammar. A repeated syllable becomes "shalom" or "selah"; a
   Greek-sounding fragment becomes a Greek word.
2. **Insertion / hallucination.** On silence, noise, breath, or music, the
   language model fills the gap with fluent text. Religious context makes this
   worse: "amen", "hallelujah", prayer cadences, or scripture-like phrases.
   Repetition loops are a known failure mode.
3. **Deletion.** Low-energy or unusual syllables are dropped, so the "words"
   that remain are a paraphrase of a paraphrase.

There are secondary failures that matter just as much:

- **Language lock.** Many systems choose one language per utterance or window.
  A stream that mixes Greek, Hebrew, Latin, Aramaic, and English will be
  flattened into whichever language wins the window.
- **Invented word boundaries.** Glossolalia has syllabic rhythm, not lexical
  word boundaries. The ASR output's spaces are guesses.
- **Miscalibrated confidence.** Softmax confidence is not calibrated on
  out-of-distribution audio. A wrong projection can be returned confidently.
- **No unknown option.** The decoder cannot say "this is not a word in any
  language I know". `unknown` is not in its vocabulary.

Therefore the ASR output is not a lower-quality transcript. It is a
**language-projected interpretation** of the audio. For this feature it is
actively harmful as the canonical record, because it overwrites the sound with
a wrong word and destroys the stable key the user's dialect needs.

### D.2 Failure modes and product guards

| Failure | Example | Guard |
| --- | --- | --- |
| Substitution | A syllable close to "chesed" becomes "Jesus" or "chesed" with high confidence | Never make ASR text canonical; keep the phone lattice; label hints. |
| Hallucination | Silence at the start becomes "Thank you for watching" or "amen amen" | VAD-gate every segment; drop segments with no voiced energy; cap repeated n-grams; never prompt with scripture. |
| Language lock | A Hebrew phrase inside English is transcribed as English nonsense | Per-token language is a hypothesis; show `unknown`; let the user correct. |
| Deletion | Quiet final syllable disappears | Keep the phone layer and timestamps; do not let ASR alignment delete audio. |
| Confident wrong word | 0.97 confidence on a projection | Do not threshold on confidence alone. Require user confirmation to create an entry. |
| Scripture-like fluency | Fluent KJV-style output from nonsense | Treat fluency as a red flag, not a success metric. No religious prompt context. |

### D.3 What the pipeline should output instead

Layered, from most trustworthy to least:

1. **Audio + waveform + VAD segments.** Timestamps are the only output that is
   a measurement rather than an interpretation.
2. **Phone sequence (IPA-ish) with per-phone confidence.** Use a phoneme
   recogniser (for example a CTC phoneme model) rather than a word ASR. This
   layer does not need a language or a vocabulary. It will still make errors,
   but it does not invent words.
3. **Syllable segmentation.** Group phones into syllables (maximum-onset
   principle), with start/end times. This is the unit the user actually
   annotates.
4. **A deterministic respelling.** Map the phone sequence to an editable
   respelling ("beh-rah-KHAH"). This is a rendering, not a recognition; the
   user can correct it. Do not use `soundKey()` for this: it is lossy and
   ASCII-only. Use a separate, documented G2P/respelling table.
5. **ASR hints (optional, off by default).** Top-n words with language and
   confidence, clearly labelled "possible words (unverified)". They never enter
   the phonetic record and never create an entry automatically.
6. **User gloss + notes + tags.** The only layer that carries meaning, because
   the user assigns it.
7. **Promotion to a personal entry.** Explicit user action, one token or one
   phrase at a time.

What the pipeline must **not** output:

- A sentence presented as what the user said.
- A translation or interpretation.
- A Bible verse "matched" to a syllable as if the app knew the meaning.
- A confidence score presented as accuracy.

### D.4 The honest promise

> Veritas keeps a private, timestamped phonetic record of what you said. You
> can split it into syllables, write your own pronunciation and gloss, and
> watch your own vocabulary grow. Veritas does not translate or interpret
> tongues, and it will not tell you what a syllable means.

UI vocabulary:

| Do not say | Say |
| --- | --- |
| Transcript | Phonetic record |
| Translation | Your gloss |
| Interpretation | Your notes |
| Detected language | Language guess (editable) |
| "We understood" | "Here is what we heard, phonetically" |
| "AI transcription" | "Phonetic analysis (experimental)" |

This is not just caution. If the app returns fluent wrong words, the user's
private dialect is corrupted at the exact layer that was supposed to accumulate
meaning.

### D.5 How to evaluate before shipping any ASR

Build a small, consented internal set (20–30 clips) of glossolalia, mixed
fragments, singing, silence, and noise. Measure:

- Phone error rate against a hand-labelled IPA sequence.
- Syllable-boundary F1.
- Word error rate (expected to be high; the point is to quantify it).
- Hallucination rate on silence/noise (any output at all is a failure).
- Time for a user to correct a segment.
- Whether users accept a wrong word because it sounds religious.

Ship ASR hints only if the hallucination rate is near zero on non-speech and
users correct faster with hints than without. Otherwise ship the phone layer
alone. That is a complete product, not a degraded one.

---

## E. Privacy

Voice is sensitive: it can identify a person, it may reveal religious belief,
and in this feature it may contain speech the user considers sacred. Treat it
as special-category-adjacent even where the law does not require it.

### E.1 Consent copy

Consent must be specific, unbundled, and versioned. The copy shown before the
first capture should state, in plain language:

- What is recorded and stored (audio, phonetic record, your glosses).
- Where it is stored (private bucket in your account) and for how long
  (audio 90 days by default; text until you delete it).
- Which third party receives the audio, if any, and for what purpose.
- That the provider's retention is X days (name the number and the provider),
  or that no third party receives it in local mode.
- That the recording is **not** used to train models and is not shared.
- That the app does not translate or interpret, and that the phonetic record
  and glosses are the user's own.
- How to export and how to delete, including that deletion removes the audio
  object, not just the row.
- The backup window caveat (see E.4).

Store `consent_version`, `document_hash`, and `accepted_at`. Re-consent when
the copy, provider, or retention changes. Do not bury this in the general ToS.

Draft:

> Veritas records the audio you choose to capture and stores it privately in
> your account. [If cloud ASR:] We send the audio to **\<provider\>** to
> produce a phonetic analysis; **\<provider\>** retains it for **\<N\>** days
> and does not use it to train models. [If local:] The analysis runs on your
> device, and the audio is not sent to a third party. We do not share your
> recordings. You can export or permanently delete any capture at any time.
> This feature does not translate or interpret what you say; the phonetic
> record and the glosses are yours.

### E.2 Third-party ASR obligations

Before any cloud provider is enabled:

- A signed DPA with zero-retention or a documented retention limit, and no
  training on customer data.
- Named subprocessors and data residency; disclose international transfers.
- A deletion API or a contractual deletion deadline; record it in
  `asr_retention_until`.
- No human review of audio by default; if the provider uses human review for
  abuse, disclose it and offer local mode.
- Send only the audio segment needed. Do not send the user id, email, other
  captures, glosses, personal entries, or Bible context.
- Use a random capture id as the provider-side filename; strip metadata first.
- Log the provider request id (not the audio) so a deletion can be proven.
- If the provider's terms cannot meet these, use local inference or do not ship
  the hint layer.

### E.3 Export

One user-initiated export job that produces a ZIP:

```text
export/
  README.txt                  -- schema version, what is included, consent versions
  data.json                   -- entries, links, revisions, captures, transcripts,
                                 tokens, candidates, consents
  glosses.csv                 -- convenience for spreadsheet users
  audio/{capture_id}.{ext}    -- only captures whose audio still exists
```

- `schema: "veritas.personal-lexicon/v1"`, `exported_at`, and the consent
  versions in force.
- Include `core_lemma_snapshot` so a gloss remains intelligible if the core
  link is unresolved.
- Deliver via a 15-minute signed URL; delete the export artifact after 24
  hours.
- Export must not require the audio to still exist; the text record is the
  primary artifact.
- An export is a read of the user's own data; it must work with the user-scoped
  client so RLS is exercised, not bypassed.

### E.4 Hard delete and backups

- **Delete capture:** rows + object. No 30-day soft window on the audio bytes;
  a confirmation dialog is the undo. If product wants undo, undo restores the
  metadata and the user must re-record; do not keep the audio silently.
- **Delete all voice:** enqueue every object, delete rows, verify the prefix is
  empty.
- **Delete account:** queue first, delete `auth.users`, sweep the prefix,
  verify. The queue survives the cascade (A.2.9).
- **Backups:** Supabase PITR/provider backups may retain deleted rows and
  object metadata until the backup window expires. State the window in the
  privacy policy and do not claim "erased everywhere immediately" if it is not
  true. The same applies to any provider-side ASR retention.
- **Deletion proof:** keep a content-free audit row (capture id, timestamp,
  outcome, attempts) for support. Never keep the transcript or audio to "prove"
  deletion.

### E.5 Logging, analytics, access

- Never log audio bytes, `raw_text`, `phonetic_text`, `gloss`, `notes`, signed
  URLs, or provider payloads. The existing `logger` calls in error paths must
  be reviewed for body inclusion.
- Error tracking: add a `beforeSend` scrub for `/api/voice/**`; drop request
  bodies and query strings.
- Analytics: count events (`capture_created`, `token_confirmed`,
  `entry_created`), never content. No third-party session replay on the voice
  screens.
- Access: service role only in the upload finalizer, the worker, and the
  cleanup cron. Support staff do not get blanket service-role access; if
  break-glass access is needed, it is audited and time-boxed.
- Do not put audio or transcripts in client-side caches (IndexedDB,
  localStorage) beyond the in-memory recording blob. If offline recording is
  added, encrypt local drafts and delete them after upload.

### E.6 Encryption boundary

- In transit: TLS.
- At rest: Storage and Postgres provider-managed encryption.
- There is **no** end-to-end encryption if the server or a cloud ASR sees the
  audio. Say so. The only E2EE-compatible variant is on-device phone
  recognition with no upload; that is a different product decision (H).
- Client-side recording blobs should be held in memory, not written to disk by
  the app. The browser may cache; disclose that the OS/browser controls it.

---

## F. Layered resolution

### F.1 Input representation

The phone layer produces, per capture:

```text
phones:   [ {ipa: 'b', start: 120, end: 180, conf: 0.81}, ... ]
syllables:[ {ipa: 'be', start: 120, end: 260}, ... ]
tokens:   [ {surface: 'beh', phonetic: 'be', sound_key: 'be', start, end}, ... ]
```

A token is a syllable or a short group of syllables, not an ASR word. The
`surface` is a respelling; `phonetic` is the IPA-ish record; `sound_key` is the
matching index. Three different jobs, three columns.

Script detection is a separate, deterministic first pass:

- Greek: `\p{Script=Greek}`.
- Hebrew: `\p{Script=Hebrew}` (keep niqqud for pronunciation; strip cantillation
  only for display if desired).
- Latin script: **ambiguous**. It could be English, Latin, or a romanisation of
  Greek/Hebrew/Aramaic. Do not infer a language from Latin letters alone.
- Mixed: if more than one script appears in a token, `script='mixed'`; split it
  before matching if possible.

### F.2 Candidate generation across all core lexicons

For each token:

1. **Personal first.** Exact `headword_normalized`; then equal `sound_key`; then
   distance within threshold. This is cheap and is the tier that should win
   most of the time once the user has a dialect.
2. **Core exact.** Compare against `lemma`, `transliteration`, `phonetic`, and
   the Strong's/Veritas key. For non-Latin scripts, compare the token's
   romanisation to `transliteration`/`phonetic`, never the raw script to
   `soundKey`.
3. **Core phonetic.** `sound_key` equality, then a bounded syllabic distance.
   Search all four languages. The candidate carries its language; do not
   pre-filter by a language guess, because the guess is the thing being tested.
4. **Aramaic aliasing.** Index Aramaic under `core_language='aramaic'` with the
   canonical `H####` key. The Hebrew table is indexed separately. The same
   `H####` can yield two candidates with different languages; keep both. Do not
   collapse them.
5. **Latin.** Index the served JSON records (`L####`, `lemma`,
   `transliteration`, `phonetic`). If the read path later moves to
   `latin_words`, the keys are unchanged.
6. **Cap and sort.** Top 8 per token, deterministic tie-break, with
   `matched_via` and `score`.

The candidate generator must be pure and testable: given a token and a lexicon
snapshot, return a list. No database calls per token, no writes.

### F.3 Assessment of `phonetic-match.ts`

**What it does well, and should be reused:**

- `soundKey` folds English respellings onto one key: `kheh-SED`, `chesed`, and
  `khesed` all become `hesed`; `ah-gah-pay` becomes `agape`.
- The k/h substitution cost is right for Hebrew.
- The prefix-gap rule (`target.startsWith(query)`) helps when the user hears
  the beginning of a word.
- `bestPhoneticDistance` is already used by `lexicon-catalog.ts` and
  `latin-lexicon.ts`; its behaviour should stay pinned.

**What makes it unsuitable as the canonical phonetic layer:**

1. **ASCII-only.** `soundKey('λόγος')` is `''` and `soundKey('אֶמֶת')` is `''`.
   Raw Greek/Hebrew script is erased. Always feed transliteration, never the
   lemma.
2. **Short tokens get zero tolerance.** `maxDistance` returns 0 for length ≤ 4,
   so `bar`, `ben`, `kol`, `or`, and most syllables require exact key equality.
   Glossolalia is syllable-heavy, so the fuzzy matcher is effectively off for
   exactly the tokens this feature cares about.
3. **No ranking.** `phoneticDistance` returns `0`, `1`, or `null`; there is no
   top-k, no score, no notion of a second-best candidate. The UI needs
   ambiguity, not a single answer.
4. **Digraph passes over-collapse.** Verified against the implementation:
   `soundKey('berakhah')` is `bera`, while `soundKey('berakah')` is `beraka`.
   The repeated `ah` pass eats the final syllable, and the distance limit then
   refuses the pair. A plausible Hebrew pronunciation is missed.
5. **False positives on English.** `soundKey('chased')` is `hased`, which is
   within distance 1 of `hesed` (H2617). In a mixed English stream, an ordinary
   English word can surface as a candidate; it must be ranked down by script,
   language, and the user's prior, not accepted because it is distance 1.
6. **No place/manner features.** Only k/h are merged. p/b, t/d, and the
   emphatics are full substitutions. It also drops ʔ, ʕ, ḥ, ṭ, ṣ, and vowel
   length, because it is a respelling key, not a phonetic alphabet.

**Recommendation:** do not change `phoneticDistance`/`soundKey`; add
`lib/services/phonetic-candidates.ts` with:

- `syllableKey()` that preserves the first consonant, the vowel skeleton, and
  the final consonant, and does not run repeated `ah`/`eh` passes.
- `phoneticNeighbors(query, lexicons, {limit, maxDistance})` returning scored
  candidates instead of a single distance.
- A compatibility path that calls the existing `bestPhoneticDistance` for
  word-length queries, so catalog search is unchanged.
- Tests that pin current `phonetic-match.ts` behaviour and separately pin the
  new matcher's precision/recall on a small labelled set.

### F.4 Per-token language attribution

Output a distribution, not a label:

```text
{ greek: 0.06, hebrew: 0.71, aramaic: 0.08, latin: 0.02, english: 0.03, unknown: 0.10 }
```

Inputs:

- **Script evidence** (strong for Greek/Hebrew, weak for Latin).
- **Phonetic score** by language (a candidate's language is evidence).
- **User prior:** the languages this user has confirmed before. A user who has
  glossed 40 Aramaic-sounding syllables should see Aramaic ranked higher, but
  never forced.
- **Adjacency:** a code-switching penalty between neighbouring tokens. Optional
  sequence smoothing (HMM/CRF) in phase 4; it must never override a user
  correction.
- **Unknown is first-class.** Default to `unknown` when no candidate reaches a
  threshold. Do not pick the argmax just to have an answer.

Store `language_guess` + `language_confidence` on the token. The optional
`language_alternatives jsonb` holds the full distribution for the UI or
debugging; it is not used for resolution. Do not add a `language_detected`
field; that word implies certainty the system does not have.

### F.5 Scoring and confirmation

A workable score skeleton (weights are tuned on the labelled set in D.5, not
guessed in production):

```text
score = w1 * phonetic_similarity
      + w2 * language_prior
      + w3 * user_dialect_prior
      + w4 * adjacency_prior
      - w5 * script_mismatch_penalty
      + w6 * core_frequency_prior          // weak; personal dialect dominates
```

- `phonetic_similarity` is derived from the syllabic distance, normalised to
  0..1.
- `user_dialect_prior` is the count of prior confirmed tokens with the same
  `sound_key`, recency-decayed. It should dominate `core_frequency_prior`
  for a personal dialect.
- `script_mismatch_penalty` is large when the script is unambiguous and the
  candidate language is different.
- Frequency in the biblical corpus is a weak prior. A rare Strong's number is
  not more likely to be what the user said.

**Confirmation rules:**

- A token with no user annotation is `unresolved`, regardless of the top score.
- Tapping a candidate sets `personal_entry_id` (creating an entry if needed)
  and writes an `override`/`derived_from` link as appropriate.
- Rejecting all candidates is a first-class action; it should be one tap and
  should not require a reason.
- Bulk-confirming a whole capture is allowed only after the user has seen the
  candidates; no silent acceptance.

### F.6 Dialect memory: how "meaning accumulates"

The accumulation mechanism is deliberately simple:

1. Every token has a `sound_key` derived from the phone layer.
2. Every confirmed token points to a personal entry.
3. A `(user_id, sound_key)` query returns the entries the user has used for that
   sound, with counts and dates.
4. When the same sound appears again, step 4 of A.5 surfaces the user's prior
   gloss before any core candidate.

This is why the design refuses to make ASR text canonical. `sound_key` is
stable across "sham-ba-la", "shambala", and "sham ba la"; ASR text is not.

Optional view (not a table, to avoid counter drift):

```sql
create or replace view public.personal_sound_usage as
select t.user_id, t.sound_key, t.personal_entry_id, count(*) as uses,
       max(t.created_at) as last_used
from public.voice_capture_tokens t
where t.personal_entry_id is not null and t.sound_key is not null
group by t.user_id, t.sound_key, t.personal_entry_id;
```

A materialised version can come later if the view is hot; do not denormalise a
counter until it is measured.

### F.7 Worked examples

| Utterance / token | Phone layer | `sound_key` | Candidates | Resolution |
| --- | --- | --- | --- | --- |
| "kheh-SED" | `he-sed` | `hesed` | H2617 chesed (distance 0) | Personal entry exists: gloss "loyal love I received" (confirmed 3×) → personal wins; core link shown as anchor. |
| "ah-gah-pay" | `a-ga-pe` | `agape` | G26 agape (distance 0) | No personal entry → core exact, confidence high; "make this mine" creates an override without copying. |
| "beh-rah-KHAH" | `be-ra-ha` | `bera` (over-collapsed) | H1293 berakhah is missed by `soundKey`; syllabic matcher (`b-r-kh`) finds it | New matcher required; this is the concrete case that justifies F.3. |
| "chased" (English) | `chased` | `hased` | H2617 chesed at distance 1 | False positive: English script/prior + no user confirmation → rank down, leave unresolved. |
| "λόγος" | script Greek → `lo-gos` | `logos` | G3056 logos | Script evidence is strong; core exact. |
| "sham-ba-la" | `sam-ba-la` | `sambala` | none | Unresolved; create entry; next occurrence clusters by `sambala` and surfaces the user's gloss. |
| "bar" | `bar` | `bar` | Hebrew `bar` (son/grain), Aramaic `bar` (son), English "bar" | Ambiguous: show all; `unknown` language; short-token zero tolerance means only exact keys, which is correct here. Do not guess. |

The "bar" case is the honest one: same sound, multiple languages, no way to
know. The UI should show the ambiguity rather than a confident answer.

### F.8 Performance and caching

- Build an in-process index per language at startup or first use:
  `Map<sound_key, Array<{language, scheme, key, lemma, phonetic, frequency}>>`.
  The existing `catalogCache` already loads up to ~20k rows per language with a
  10-minute TTL; reuse that load and build the sound index alongside it.
- Latin is already loaded from JSON; build its index once.
- Do not query the database per token. A 200-token capture × 20k entries is 4M
  comparisons; with a sound-key bucket it is 200 × (bucket size), usually
  1–20.
- Cap candidates at 8 per token and enforce a per-capture time budget.
- The index is derived data, never written to core. If memory is a problem,
  a materialised index table is allowed (it is not a core write), but start
  in-memory and measure.
- The matcher is pure; cache results per `(user_id, phonetic, lexicon_version)`
  only if needed. Do not cache personal decisions across users.

---

## G. Build order

Estimates are engineer-days for one experienced full-stack engineer, including
tests but excluding design review, legal review, and provider procurement.
Calendar time is longer when those are on the critical path.

### G.1 Phases

| Phase | Scope | Effort | What it proves | Exit criteria |
| --- | --- | --- | --- | --- |
| **P0. Foundation** | Schema migrations for the nine tables, RLS, composite FKs, partial unique indexes, revisions, deletion queue trigger; private bucket + storage policies; signed upload/finalize endpoints; cron worker for the queue. No UI. | 4–6 d | User isolation, core read-only, and that deleting a user does not leak audio. The riskiest operational bug is fixed before any feature is built. | Two-user RLS tests pass; account-delete E2E removes the storage prefix; queue survives the cascade; anon sees nothing. |
| **P1. Personal lexicon** | CRUD for entries and links; `add`/`override`/`suppress`/`split`; one resolution function with table-driven tests; revisions; unresolved-core handling. No voice. | 5–7 d | The layered model is correct and "remove" is a projection, not a delete. This is the part most likely to be wrong, and it is testable without audio. | Resolution-order tests (A.5) pass; deleting an override restores core; split creates N senses; dangling core link renders; no write path touches core. |
| **P2. Voice notebook (manual, no ASR)** | Record (MediaRecorder) + upload via signed URL + finalize; private playback; free-text note; "promote to entry"; retention display; delete capture + object. No tokens, no machine analysis. | 5–7 d | The privacy, storage, and consent loop works with zero model risk. This is the **smallest honest slice**. | Upload >4.5 MB works (direct-to-storage); delete removes the object; consent row exists; export-lite returns the note; quota enforced. |
| **P3. Phonetic layer** | Phone recogniser (local/on-device or dedicated worker); VAD; syllabifier; tokens with timestamps and confidence; `sound_key` clustering; repeated-sound UI. Still no words, no language attribution. | 8–12 d | The honest promise: a phonetic record the user can correct, and the accumulation key. The highest technical uncertainty in the project. | Phone error rate and syllable F1 measured on the D.5 set; a user can correct a syllable in under X seconds; clustering finds a repeat. |
| **P4. Layered matching** | Core sound index; `phonetic-candidates.ts`; per-token language distribution; top-8 candidates; confirm/reject flow; evaluation harness. | 6–9 d | Mixed-language fuzzy matching across all four lexicons is useful, not noisy. | Precision@3 on the labelled set above the agreed floor; no auto-confirm; false positives like "chased" are ranked down. |
| **P5. ASR hints (optional)** | Cloud provider integration, async submit/poll, DPA/retention plumbing, hallucination guards, UI label. Off by default. | 4–6 d + legal | Whether hints help real users more than they corrupt the record. | Hallucination rate near zero on silence/noise; users correct faster with hints; provider deletion deadline recorded and verified. |
| **P6. Hardening** | Export ZIP, quotas, retention cron, account-delete runbook, logging scrubbing, observability, docs. | 4–6 d | The feature is operable and defensible. | Export round-trips; deletion audit is content-free; retention job runs; no PII in logs. |
| **P7. Sharing (only if decided)** | Collections, grants, revocation, moderation. | 8–12 d | A different product with a different threat model. | Grant-based RLS redesign, abuse review, consent update. |

**Cumulative:** P0+P1 ≈ 9–13 d; P0–P2 ≈ 14–20 d; P0–P4 ≈ 28–41 d; P0–P6
≈ 36–51 d. P7 is not in that number.

The schedule risk is P3/P4 quality, not P0/P1 volume. If the phone layer is
poor, the honest fallback is P2: manual notes and a personal lexicon, which is
still a useful product.

### G.2 The smallest honest slice

Ship P0 + P1 + P2. That is:

- A private personal lexicon that layers over core without touching it.
- Record or upload audio to a private bucket.
- Play it back through a short signed URL.
- Write a note and promote it to an entry.
- Delete it and know the object is gone.

No transcript, no language detection, no ASR, no translation. The user gets a
record and a growing glossary. It is honest because every claim in the UI is
something the system actually did.

### G.3 Kill criteria

Write these down before starting; they prevent sunk-cost shipping.

- **P3:** if users cannot correct a syllable faster than they can type the
  note they would have written anyway, drop P3/P4 and ship P2.
- **P4:** if precision@3 on the labelled set is below the agreed floor (say
  60%), do not show candidates by default; show them only on request.
- **P5:** if the provider cannot meet zero-retention/no-training, do not ship
  cloud ASR. Local-only or no hints.
- **Any phase:** if a deletion test leaves an object in Storage, stop feature
  work until it is fixed. A privacy bug is not a backlog item.

### G.4 Test plan by phase

- **P0:** RLS matrix (owner/other/anon), composite-FK cross-user insert,
  account-delete prefix sweep, queue idempotency, storage policy signed-URL
  denial.
- **P1:** resolution order table (every row of A.5), override deletion restores
  core, split/unsplit, dangling core key, no core writes (grep + audit).
- **P2:** upload >4.5 MB, MIME spoof rejection, duration probe, quota, delete
  object, consent version required, expired consent blocks capture.
- **P3:** golden phone/syllable fixtures, silence/noise produces no words,
  clustering by `sound_key`, deterministic output for the same audio.
- **P4:** precision@k, language distribution calibration, "chased" false
  positive, Aramaic/Hebrew same-number disambiguation, short-token behaviour.
- **P5:** provider retention mock, hallucination guard fixtures, ASR text never
  enters `phonetic_text`.
- **P6:** export schema round-trip, retention cron, log scrubbing, deletion
  audit.

---

## H. Open decisions

Only genuine choices; each changes scope or architecture.

| # | Decision | Options | Recommendation | Why |
| --- | --- | --- | --- | --- |
| 1 | ASR provider | none / local phone model / cloud word ASR | **No word ASR in v1; local phone model in P3; cloud word ASR only as an opt-in hint after DPA review** | Cloud word ASR is the wrong instrument for glossolalia. The local phone model is the only layer that does not invent words. A cloud hint can be added later without changing the record. |
| 2 | Where inference runs | browser (WASM/WebGPU) / dedicated worker / serverless | **Browser for the phone layer, if quality is acceptable; otherwise a dedicated worker** | Vercel request limits make serverless audio DSP a poor fit. Browser inference is private and cheap but device-variable; a worker is consistent but adds operational cost. |
| 3 | Automatic translation/interpretation | yes / no | **No automatic translation or interpretation, ever** | It cannot be done honestly. If user-triggered "suggest a gloss" is ever added, it must be opt-in, labelled a suggestion, never stored as fact, and never called interpretation. |
| 4 | Sharing personal glosses | private only / share an entry / share a capture / collections | **Private only in v1** | Sharing changes RLS from owner-only to grants, adds moderation and revocation, and turns a private devotional record into published content. Decide separately. |
| 5 | Audio retention default | 90 days / until deleted / user choice with no default | **90 days with a per-capture "keep"** | Matches the existing audio cache precedent, limits breach exposure, and the text record is the durable artifact. The user can opt to keep the audio. |
| 6 | Delete semantics | immediate hard delete / 30-day undo | **Immediate for audio; confirmation dialog instead of undo** | Keeping voice bytes for 30 days after "delete" contradicts the privacy promise. If undo is required, restore metadata and re-record. |
| 7 | Auto-promotion of candidates | auto-create entries above a score / user confirms | **User confirms every entry** | ASR/phone confidence is not calibrated for this audio. Auto-promotion corrupts the dialect at the layer that is supposed to accumulate meaning. |

---

## Appendix A. Suggested migration split (not to be applied)

**Do not reuse the timestamp `20261026120000`**; the concurrent
`20261026120000_personal_lexicon.sql` already occupies it. Pick a new timestamp
after the reconciliation in 0.2.

1. `2026..._personal_lexicon.sql` — entries, links, revisions, RLS, triggers.
2. `2026..._voice_captures.sql` — captures, transcripts, tokens, candidates,
   consent, RLS, immutability trigger.
3. `2026..._voice_storage.sql` — bucket, storage policies, deletion queue,
   enqueue trigger, cron schedule (guarded like
   `20261026100000_audio_cache_hardening.sql`).
4. `2026..._voice_retention.sql` — retention function + guarded pg_cron, or a
   Vercel cron route if pg_cron is unavailable.

Keep the storage migration separate from the table migration so a bucket
policy mistake does not block the schema, and so the storage policies can be
reviewed by someone who is not reading DDL.

## Appendix B. Proposed API surface (design only)

```text
GET    /api/personal-lexicon/entries            list/search own entries
POST   /api/personal-lexicon/entries            add
PATCH  /api/personal-lexicon/entries/:id        edit
DELETE /api/personal-lexicon/entries/:id        delete (or ?archive=1)
POST   /api/personal-lexicon/entries/:id/split  split into senses
POST   /api/personal-lexicon/entries/:id/override
DELETE /api/personal-lexicon/entries/:id/override
POST   /api/personal-lexicon/entries/:id/suppress
DELETE /api/personal-lexicon/entries/:id/suppress
GET    /api/personal-lexicon/resolve?token=...  read-only resolution for UI

POST   /api/voice/captures                       create capture + signed upload URL
POST   /api/voice/captures/:id/finalize          verify object, enqueue
GET    /api/voice/captures                       list own captures
GET    /api/voice/captures/:id                   metadata + current transcript
GET    /api/voice/captures/:id/audio-url         120 s signed URL
DELETE /api/voice/captures/:id                   rows + object queue
POST   /api/voice/captures/:id/transcripts       new immutable revision
PATCH  /api/voice/tokens/:id                     annotation only
POST   /api/voice/tokens/:id/confirm             link to entry
POST   /api/voice/export                         async ZIP
```

Every route uses `createServerSupabaseClient()` + `auth.getUser()` and the
user-scoped client for row access. The service role is used only for the
finalizer's object verification, the worker, and the cleanup cron, and only
after an explicit ownership check.

## Appendix C. Non-goals

- Automatic translation, interpretation, or "meaning detection" of tongues.
- Claiming to distinguish "real" from "nonsense" glossolalia.
- Writing to core lexicon tables from this feature.
- Public or shareable glosses in v1.
- Cross-user dialect comparison or a social feed.
- Embeddings/semantic search over unresolved syllables.
- Streaming ASR or live transcription in v1.
- Replacing the existing core lexicon search; this layer sits beside it.

---

## Appendix D. The three things most likely to go wrong

1. **Someone treats the ASR output as the record.** It will look fluent, users
   will believe it, and the stable sound key will be lost. Keep `raw_text`
   non-canonical, label it, and make the phone layer the thing the UI edits.
2. **Storage deletion is assumed to cascade.** It does not. The FK-free queue
   and the prefix sweep are the fix; test account deletion end to end.
3. **Core identity is assumed stable.** It is not. Re-imports happen, Latin is
   served from a file, and Aramaic shares Hebrew numbers. Textual keys with
   explicit unresolved states are the fix; never a UUID FK.

---

## Appendix E. First-slice reconciliation (decided 2026-10-26)

The first implementation slice was written concurrently with this plan and
landed a narrower shape in `20261026120000_personal_lexicon.sql`: one table,
`row_kind in ('gloss','suppression')`, natural key
`(user_id, normalized_form, language_key, strongs_key, lemma_key, row_kind, suppressed_key)`.

**Status: resolved.** This appendix was written from a partially-written file
while the implementation was still in progress, and its main finding was
already fixed before the slice landed. Recorded here so the reasoning is not
mistaken for an open issue.

What the migration actually has:

- `language` (nullable, `greek/hebrew/aramaic/latin/english/other`) plus a
  stored generated `language_key` that maps NULL to `''`. The natural unique
  index therefore *does* carry a language discriminator:
  `(user_id, normalized_form, language_key, strongs_key, lemma_key, row_kind, suppressed_key)`.
- `strongs_number` and `lemma` remain two separate nullable link columns rather
  than a `(core_scheme, core_key)` pair. That is acceptable: the two schemes
  are distinguishable by which column is populated, and the generated
  `strongs_key`/`lemma_key` columns collapse NULL to `''` so `NULLS DISTINCT`
  cannot manufacture duplicate rows on retry.
- The resolver gates matching through `languagesConflict()`, which refuses a
  cross-language match only when *both* sides name one of the four core
  languages. A Hebrew `H4430` entry therefore cannot answer an Aramaic `H4430`
  lookup.

One residual ambiguity, deliberate and worth remembering: `english`, `other`
and NULL are attribution-only and do **not** scope matching, so a row linked to
`H4430` with no language applies to both the Hebrew and the Aramaic entry. That
is the price of allowing an English gloss on a Greek word without forcing the
user to declare a language; if dialect work later needs strict scoping, prefer
requiring `language` on rows that carry a core link rather than removing the
attribution-only tier.

Deferred to phase 2, unchanged: `override` (sparse `overridden_fields`) and
`split` (`parent_entry_id` plus revisions). The single-table shape can gain
them additively without a rewrite, which is why it is acceptable as a first
slice.

Do not add a UUID foreign key into a core lexicon table. Textual keys remain
the contract, per Appendix D.3.

### E.1 Still missing after this slice

Display wiring. `lib/services/lexicon-catalog.ts`, `chapter-lexicon.ts` and
`bible-data-service.ts` resolve core definitions through a corpus client and
have no notion of a viewer, so personal-first display is not active yet: the
table, resolver, and CRUD API exist, but a user still sees core text only. The
wiring needs the request's cookie-scoped client threaded into those paths, and
`app/api/lexicon/[strongs]/route.ts` needs `createServerSupabaseClient()` plus
`getUser()` to supply it. Until then, the precedence rule is implemented and
tested but not observable in the UI.

---

## Appendix F. Voice capture implementation (2026-10-27)

The "Status: design only" header predates this appendix. The voice-capture
slice is now implemented; the personal-lexicon side is a separate, concurrent
workstream and nothing here changes its design.

### F.1 What landed

| Concern | File |
| --- | --- |
| Schema, RLS, triggers, private bucket, verification block | `supabase/migrations/20261027120000_voice_capture.sql` (not applied) |
| Domain logic: notation parsing, validation, path checks, DTO, meaning guard | `lib/services/voice-capture.ts` |
| Server data + Storage access | `lib/services/voice-capture-server.ts` |
| HTTP boundary | `app/api/capture/**` (list/create, read/patch/delete, finalize, audio-url) |
| UI | `app/capture/page.tsx`, `components/capture/**` |
| Tests | `tests/voice-capture/**` (80 tests) |
| Quota | `proxy.ts` (`VOICE_CAPTURE_POLICY`) |

### F.2 Deviations from the sketch, and why

1. **Manual phonetic entry only. No phone model, no ASR hint, not even a
   labelled one.** There is no phoneme recogniser in this repository or its
   dependencies, and adding a word-level ASR is the failure described in D.1:
   it returns language-projected words, not the sound. `phonetic_origin` is
   constrained to `'manual'`, so a model cannot fill the notation column even if
   an application flag is flipped later. A hint layer would require a new
   migration, a new allowed value, and an explicit review — a route cannot opt
   into it. This is the conservative reading of the brief, and it is the only
   version that needs no provider contract, no DPA, and no consent gate before
   it can be safe.
2. **One capture row, not `voice_capture_transcripts` / `_tokens` /
   `_candidates`.** Without a phone layer those tables would hold exactly one
   row each and add joins, not capability. The shipped row stores the user's
   verbatim notation plus a derived normalised string, syllable array and stress
   indexes. Child tables can be added additively; `unique (id, user_id)` is
   already present so a future composite FK stays possible.
3. **Column names** are `audio_bucket` / `audio_object_path` / `audio_status`
   (`pending` → `present` → `missing`), not the sketch's `bucket_id` /
   `object_path` / `pipeline_status`. Duration is `duration_source = 'client'`
   because no server-side probe exists; the UI labels it as reported by the
   browser.
4. **Deletion is synchronous: object first, then row.** If the object delete
   fails, the row is kept so the audio is not orphaned. The
   `pending_storage_deletions` queue and account-deletion sweep from C.5 are
   **not** built yet; that gap is listed in F.7 and must be closed before
   account deletion is offered.
5. **No consent table in this slice.** No third party receives the audio, so
   there is nothing to disclose provider-side; the versioned consent copy from
   E.1 is still required before a public launch. No retention job either: audio
   is kept until the user deletes the capture, and the UI says so rather than
   claiming a 90-day policy that is not enforced.

### F.3 What the phonetic layer does and does not claim

`parsePhoneticNotation` is a validator and renderer, not a recogniser.

It accepts the user's own spelling: syllables separated by `-`, whitespace,
middle dot or the dash family; a syllable is letters, combining marks and the
length mark `ː`, optionally with an internal apostrophe. Stress is an uppercase
syllable or a leading `ˈ`. It normalises with **NFC** (not NFKC, which folds IPA
superscripts such as `kʰ` into plain letters and would silently rewrite the
record) and derives a lower-case `normalized` string, a syllable array and
stress indexes for the chips and playback list.

It **rejects** rather than silently edits: digits, emoji, slashes, a secondary
stress mark, a doubled stress mark, control characters, more than 40 syllables,
more than 24 characters in a syllable, more than 600 characters total. A
phonetic record that quietly drops characters is no longer the user's record.

It does **not** claim: that the spelling is linguistically correct, that it is
IPA, that syllable boundaries came from the audio, that the sound belongs to any
language, or that it means anything. The stored `phonetic_text` is the verbatim
text the user confirmed; everything else is a display rendering recomputed from
it. That is defensible because no model sits between the user and the record,
and every character the parser cannot keep is surfaced as an error.

The gloss is `annotation`, the user's own words, rendered with the same
`GlossLayerBadge` / layer convention as the personal lexicon reader — never a
second badge vocabulary. The optional `personal_lexicon_entry_id` lets a sound
be attached to an entry later; a trigger and the RLS `WITH CHECK` both verify
the entry belongs to the same user, and the FK is `ON DELETE SET NULL` so
deleting a lexicon entry never deletes the recording.

### F.4 The anti-hallucination guarantee, executable

Three independent layers:

1. **Response shape.** `toVoiceCaptureDto` is a whitelist; unknown row columns
   are dropped. `assertNoMeaningFields` runs on every payload in
   `captureJson` and throws (→ 500, nothing sent) if a key matches
   `transcri|translat|interpret|machineGloss|predictedMeaning|asrText|rawText`.
   Request bodies are checked against an allowed-key list, and a
   `translation` field is a 400, not something silently discarded.
2. **Code.** `tests/voice-capture/anti-hallucination.test.ts` scans every
   capture server module for ASR/translation/TTS imports and for `fetch(`
   (Storage goes through supabase-js), and scans the UI for
   `SpeechRecognition`/`SpeechSynthesis`.
3. **Schema.** The same test parses the migration: no column name may match the
   forbidden pattern, `phonetic_origin` must be `'manual'` with a CHECK, every
   policy must be `auth.uid() = user_id`, and there must be no permissive
   `using (true)` or `for all` policy.

`tests/voice-capture/api-boundary.test.ts` additionally walks every response
from every handler and asserts no returned key matches the pattern, including
401/404/409/415/413/500 paths.

### F.5 Storage and read-back

- Bucket `voice-captures`, **private**, 25 MiB limit, MIME allowlist, distinct
  from the public `sermon-audio` bucket.
- `POST /api/capture` mints a signed **upload** URL for a path the server builds
  from `auth.uid()` and a server-generated UUID:
  `{user_id}/{capture_id}/source.{ext}`. The client never supplies a path.
- The browser uploads directly to Storage (no 4.5 MB function body limit).
  `POST /api/capture/[id]/finalize` lists the object, checks the size and MIME
  Storage reports (not the client's numbers) and only then flips
  `audio_status` to `present`. Objects that fail the check leave the row
  `pending`, and finalize is idempotent.
- Playback: `GET /api/capture/[id]/audio-url` re-reads the row scoped by
  `user_id`, re-validates that the stored path has this caller's prefix and this
  capture's id, then mints a 120-second signed URL. Responses are
  `Cache-Control: private, no-store`.
- Read-back cannot cross users because: the row query is filtered by
  `user_id` (and RLS enforces the same predicate), the path prefix is checked
  again in the route, the DB CHECK pins the path to the owner and id, and the
  storage policies scope on the first path segment. The service role is used
  only after that ownership check, and the tests deliberately use a fake that
  does **not** filter by owner, so a missing filter fails them.
- Deleting removes the object first and only then the row; a failed object
  delete returns 502 and keeps the row.

### F.6 Rate limiting

`VOICE_CAPTURE_POLICY` lives in `proxy.ts` (the shared table in
`lib/rate-limit/policies.ts` is owned by other routes) and is consumed through
the same `consumePolicy` → `consume_api_rate_limit` RPC as every other policy:

- authenticated: 6/minute, 60/day; anonymous: 2/minute, 10/day with a 50/day
  global anonymous ceiling (there is no anonymous capture path — every route
  needs a session).
- Limited: `POST /api/capture`, `PATCH`/`DELETE /api/capture/{id}`,
  `POST .../finalize`, `GET .../audio-url` (a signed URL is a bearer token).
- List and single reads stay on the in-memory burst brake; they are a small
  user-scoped row read.
- `tests/voice-capture/rate-limit.test.ts` pins the classification and the
  quota ceilings.

### F.7 Limits and what remains unverified

- The migration has **not** been applied (by instruction); its verification
  block, RLS, triggers and storage policies have not run against a real
  database.
- No live browser or authenticated session was available, so MediaRecorder
  capture, direct-to-storage upload, signed-URL playback and the UI were not
  exercised end to end. Route behaviour is tested against a fake Supabase.
- MIME mapping for Safari's `audio/mp4` is implemented, but no browser was used
  to confirm what Safari actually emits.
- No server-side duration probe: a client can under-report duration within the
  10-minute ceiling; size and MIME are verified, duration is not.
- Per-user storage/count quotas, the retention job, the versioned consent gate,
  and the account-deletion storage sweep are not built. Do not offer account
  deletion until the sweep exists.


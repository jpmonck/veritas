<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Database migrations and live SQL

`POSTGRES_URL` in `.env.local` is **stale** — `psql` fails with `28P01`
(password authentication failed). Do not retry it or guess a password.

Use the Supabase MCP tool `execute_sql` (namespace `plugin-supabase-supabase`)
with `project_id: "quxkresmbyfgfzaemadj"` — project `veritas`, PostgreSQL 17.6,
connects as `postgres`. `list_tables`, `get_advisors` and `apply_migration` are
in the same namespace; prefer `apply_migration` over handing SQL to the user.

All migrations currently in `supabase/migrations/` are applied. Verified
2026-11-13: the Aramaic union is 4,830 rows / 268 verses with zero gaps, and the
Hebrew morpheme backfill **is** applied — `hebrew_occurrence_morphemes` holds
11,996 rows over 5,951 occurrences (5,853 `morpheme_linked`, 97
`no_lexicon_entry`, 1 `unresolved`, 0 `unclassified`), while
`hebrew_occurrences.hebrew_word_id` stays NULL on all 5,951 by design. See
`docs/REMAINING_TASKS.md` for the inventory and the exact next command.


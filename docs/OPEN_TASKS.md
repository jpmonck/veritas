# Open tasks

This is the scannable backlog: every row is a thing that is still open, and a
row is deleted when it closes, so nothing here is historical. `docs/REMAINING_TASKS.md`
is the narrative record (numbered themes and dated closures written into prose);
`docs/audits/` holds the evidence each item below cites. Dates in this file mean
"measured on that day", not "written on that day".

Verified 2026-11-25 against the source at `5b39ad4`, the live project
`quxkresmbyfgfzaemadj`, and git history. Two of the twelve items originally
carried here were already closed and are in the last section instead of this one.

## Blocked (not closeable by effort)

| Item | Reason | Evidence |
| --- | --- | --- |
| *Summa Contra Gentiles* is flat: 88 rows, 88 book numbers, no chapters, and 29 of the 88 read from inside the translator's notes | CCEL lists only Rickaby's abridged *Of God and His Creatures*; there is no unabridged English Dominican text to slice. A display truncation would drop source text | `docs/audits/2026-11-23-deep-structure-all-works.md`; `docs/audits/2026-11-23-autonomous-14h.md` §F.5; live count 2026-11-25 |
| Scot's *Discoverie* (71.0 % dictionary coverage), Glanvill's *Saducismus* (69.4 %), Perkins' *Damned Art* (61.4 %) | The OCR cannot be read at heading lines: 0 of 16 book headings recoverable in Scot, 31 distinct section numbers in Glanvill, 8 well-formed `CHAP` lines in Perkins. A page-by-page transcription, not a regex, is required | `docs/audits/2026-11-25-early-modern-demonology.md` §10 |
| Weyer, Delrio, Bodin, Remy, Suárez, Bellarmine, Lombard, Bonaventure, Scotus, Albert, Aquinas *De Malo* | Latin is public domain, but the usable English is in copyright (Shea 1991, Maxwell-Stuart 2006, Scott 1995, Oesterle 1995, Regan 2003, …) | `docs/audits/2026-11-25-early-modern-demonology.md` §11 |
| Modern Roman rites: 1999 *De Exorcismis*, 1952 *Collectio Rituum* (Weller), Zimmerman's 1959 *Dialogues* | All in copyright. Zimmerman's OCR is the most legible *Dialogues* on the Archive and is deliberately unused | `docs/research/2026-11-24-angelology-demonology-exorcism.md`; `docs/audits/2026-11-25-gregory-dialogues.md` §1.3 |
| Hooker *Laws*, Luther *Bondage of the Will* and *Large Catechism*, Bernard *Sermons on Song of Songs* | No fetched transcription prints the unit boundaries: chapter numbers appear only in a summary table or as running heads, and the sermons and catechism parts are unnumbered. Importing would require inventing coordinates | `docs/audits/2026-11-23-library-breadth-3.md` §B.3 |
| Chrysostom *Homilies on Matthew*, Watson *Body of Divinity* and *Beatitudes* | Every available transcription lacks a heading the sequence can be built from: the CCEL volume omits homily LVIII, and Watson prints 0 `CHAPTER`/`Quest.` headings. Same refusal to invent divisions | `docs/audits/2026-11-23-library-integrity.md` §J |

## Engineering

1. `audio_status` never becomes `missing`: audio deleted out-of-band still renders **Listen** and the playback route answers 503 "temporarily unavailable".
   Evidence: `lib/services/voice-capture-server.ts` (nothing writes `missing`); `app/api/capture/[id]/audio-url/route.ts:54-82`; `components/capture/voice-capture-workspace.tsx:537-543`.
   Next: when `mintCapturePlaybackUrl` returns null for a `present` row, set `audio_status = 'missing'` so the UI explains the state instead of offering a dead button.

2. Abandoned `pending` reservations have no sweeper: a row whose upload never arrived stays `pending` forever, and no cron or route reconciles the table.
   Evidence: `supabase/migrations/20261027120000_voice_capture.sql:174-177` creates `idx_voice_captures_pending` "the ones an operator may want to sweep", but no job exists; `voice_captures` is empty today, so the defect is latent.
   Next: add a cron sweep that marks or deletes `pending` rows older than 24 h, using the existing partial index.

3. `backfill-hebrew-morphemes --limit=N` re-selects the first N unlinked rows by id, so repeating the same N is a no-op — it cannot drain a fresh environment.
   Evidence: `scripts/backfill-hebrew-morphemes.ts:229-260` filters only on `hebrew_word_id is null`; the write at `planMorphemeRows` leaves that column NULL, so the same rows match again.
   Next: exclude occurrence ids that already have rows in `hebrew_occurrence_morphemes`, or add an `--after-id` cursor so successive runs advance.

4. `commentary-pipeline-service.ts` writes with `SERVICE_ROLE || ANON`, a fallback that now fails rather than degrades: `commentary_runs` grants no write to `anon` since the privilege hardening.
   Evidence: `lib/services/commentary-pipeline-service.ts:29-34`, writes at `:469` and `:491`; grants on `commentary_runs` verified 2026-11-25 (only `postgres`, `service_role`).
   Next: throw at module load when `SUPABASE_SERVICE_ROLE_KEY` is unset, as `lib/services/translate-box.ts` does, and drop the anon branch.

## Debt

1. 641 Aramaic entries are reachable only as `/lexicon/H####?language=aramaic`, a self-canonical near-duplicate of the plain Hebrew address and the largest remaining query-string class.
   Evidence: `docs/audits/2026-11-24-indexation.md` §11; `lib/seo/lexicon-href.ts`; `components/lexicon-entry.tsx`.
   Next: add a real `/lexicon/aramaic/[strongs]` route and point `lexicon-href.ts` at it; keep `H####` on the Hebrew row.

2. `/words` and `/words/[strongs_number]` (5,699 URLs) are an orphaned, canonicalised duplicate of `/lexicon`; nothing links them.
   Evidence: `app/words/layout.tsx` (canonical set to `/lexicon`); `docs/audits/2026-11-24-indexation.md` §11.
   Next: redirect `/words/:path*` to `/lexicon` in `next.config.mjs`, or delete the route outright.

3. The header is still six `<button>` disclosures with no server-rendered section link; the footer now carries crawl breadth, so removing that footer column would regress depth invisibly.
   Evidence: `components/navigation.tsx:188-232`; `docs/audits/2026-11-24-indexation.md` §11; `components/trust-footer.tsx`.
   Next: render each top-level label as a `<Link>` with the disclosure as a separate button.

4. `lib/services/nuclear-performance-monitor.ts` is a byte-identical 272-line copy of `performance-monitor.ts`, imported only by its own test; both carry unimplemented metrics (`cacheHit: false`, `cacheHitRate: 0`, no database checks).
   Evidence: `diff` of the two files is empty apart from the word "nuclear"; `tests/services/performance-monitor.test.ts:3,52`.
   Next: delete the duplicate and the duplicate test case, or re-export one module from the other.

5. `public.get_recommended_content` is maintained as a `SECURITY DEFINER`, service-role-only RPC but has no app caller in `app/`, `components/` or `lib/`.
   Evidence: `supabase/migrations/20261114010000_get_recommended_content_security_definer.sql`; no reference outside `supabase/` (verified 2026-11-25); the P2 note in `docs/REMAINING_TASKS.md` records the same.
   Next: decide the product question — wire it to a recommendations surface, or drop the function and its grants.

## Operator actions (you, in a dashboard)

| Action | Where | Status |
| --- | --- | --- |
| Set `INDEXNOW_KEY` (any 32-hex string), then run `npx tsx scripts/indexnow-submit.ts --limit=500` once and then unbounded | Vercel project environment (production) | Unset: no key in the project env list and `/{test-key}.txt` answers 404 (2026-11-25). Optional; moves Bing/Yandex, not Google |
| Request indexing for `/read` and `/scholar`; resubmit `sitemap.xml` | Google Search Console | Pending. Both pages answer 200 and both are in the live sitemap, which measured **29,153** `<loc>` today |
| `alter default privileges for role supabase_admin in schema public …` (tables, sequences, functions) | Superuser psql connection | Not applied. `postgres` is not a member of `supabase_admin`; the migration raises a notice instead |
| `revoke insert, update, delete, truncate, references, trigger, maintain on public.spatial_ref_sys from anon, authenticated` | Superuser psql connection | Not applied. All seven privileges still granted to both roles (verified 2026-11-25) |
| Optionally identify the one robots-blocked URL | Google Search Console | Expected answer is `/settings`; no action follows |

## Recently closed (for orientation)

- `5696b3e` (2026-11-24) — stopped emitting the 12,700 `/study?…` and `/word/read?…` links Google had discovered; 680 query URLs remain, 641 of them the Aramaic hint above.
- `fc25f67` (2026-11-24) — privilege hardening: removed the `public` default grants and revoked anon/authenticated writes; new tables and functions now need explicit grants.
- `f522634` (2026-11-23) — named translators where the edition prints one; City of God's 683 rows now all read `Rev. Marcus Dods, M.A.`, closing the old sentinel item.
- `9a6ae4f` (2026-11-24) — replaced the in-copyright 1944 *On the Incarnation* with NPNF2-04 (Robertson, 1892) as 57 printed sections, so it is no longer flat.
- `787fd9f` (2026-11-23) — deleted the 65 phantom Song of Songs cache rows that held 1 Corinthians Greek under coordinates the book does not print.
- `c021a3b` (2026-11-23) — completed City of God at 22 books and 683 rows by merging Dods Volume II.
- `a261a8f`, `07a590b`, `ac07242`, `47e084a`, `6dbf967` (2026-11-24/25) — eight historical-text imports: Gregory's *Dialogues*, the early-modern demonology set, the Apostolic Constitutions and Severus, four patristic volumes, and the Parker Dionysius.

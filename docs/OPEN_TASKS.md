# Open tasks

This is the scannable backlog: every row is a thing that is still open, and a
row is deleted when it closes, so nothing here is historical. `docs/REMAINING_TASKS.md`
is the narrative record (numbered themes and dated closures written into prose);
`docs/audits/` holds the evidence each item below cites. Dates in this file mean
"measured on that day", not "written on that day".

Verified 2026-11-25 against the source at `43d1f65`, the live project
`quxkresmbyfgfzaemadj`, and git history. Two items that were already closed
when this list was rewritten are in the last section instead of this one; the
two Engineering items closed on 2026-11-25 are recorded there too.

## Blocked (not closeable by effort)

| Item | Reason | Evidence |
| --- | --- | --- |
| *Summa Contra Gentiles* is flat: 88 rows, 88 book numbers, no chapters, and 29 of the 88 read from inside the translator's notes | CCEL lists only Rickaby's abridged *Of God and His Creatures*; there is no unabridged English Dominican text to slice. A display truncation would drop source text | `docs/audits/2026-11-23-deep-structure-all-works.md`; `docs/audits/2026-11-23-autonomous-14h.md` §F.5; live count 2026-11-25 |
| Scot's *Discoverie* (71.0 % dictionary coverage), Glanvill's *Saducismus* (69.4 %), Perkins' *Damned Art* (61.4 %) | The OCR cannot be read at heading lines: 0 of 16 book headings recoverable in Scot, 31 distinct section numbers in Glanvill, 8 well-formed `CHAP` lines in Perkins. A page-by-page transcription, not a regex, is required | `docs/audits/2026-11-25-early-modern-demonology.md` §10 |
| Weyer, Delrio, Bodin, Remy, Suárez, Bellarmine, Lombard, Bonaventure, Scotus, Albert, Aquinas *De Malo* | Latin is public domain, but the usable English is in copyright (Shea 1991, Maxwell-Stuart 2006, Scott 1995, Oesterle 1995, Regan 2003, …) | `docs/audits/2026-11-25-early-modern-demonology.md` §11 |
| Modern Roman rites: 1999 *De Exorcismis*, 1952 *Collectio Rituum* (Weller), Zimmerman's 1959 *Dialogues* | All in copyright. Zimmerman's OCR is the most legible *Dialogues* on the Archive and is deliberately unused | `docs/research/2026-11-24-angelology-demonology-exorcism.md`; `docs/audits/2026-11-25-gregory-dialogues.md` §1.3 |
| Hooker *Laws*, Luther *Bondage of the Will* and *Large Catechism*, Bernard *Sermons on Song of Songs* | No fetched transcription prints the unit boundaries: chapter numbers appear only in a summary table or as running heads, and the sermons and catechism parts are unnumbered. Importing would require inventing coordinates | `docs/audits/2026-11-23-library-breadth-3.md` §B.3 |
| Chrysostom *Homilies on Matthew*, Watson *Body of Divinity* and *Beatitudes* | Every available transcription lacks a heading the sequence can be built from: the CCEL volume omits homily LVIII, and Watson prints 0 `CHAPTER`/`Quest.` headings. Same refusal to invent divisions | `docs/audits/2026-11-23-library-integrity.md` §J |

## Debt

1. `public.get_recommended_content` is maintained as a `SECURITY DEFINER`, service-role-only RPC but has no app caller in `app/`, `components/` or `lib/`.
   Evidence: `supabase/migrations/20261114010000_get_recommended_content_security_definer.sql`; no reference outside `supabase/` (verified 2026-11-25); the P2 note in `docs/REMAINING_TASKS.md` records the same.
   Next: decide the product question — wire it to a recommendations surface, or drop the function and its grants.

2. 33 `/search?category=…&tab=…` anchors remain in 22 `app/` files (the `/docs` guides, `/research-guides`, `/blog`, `/explore`, `/education`, `not-found`), plus the same spelling and fourteen `/create?tab=…` items inside `components/navigation.tsx`'s disclosure.
   Evidence: measured 2026-11-25, after the query-string tail pass closed the `?language=`, `/word/read?translation=` and `/create?tab=` anchors that pages rendered. `/search` is indexable and in the sitemap, so each is a discovered duplicate of it.
   Next: convert the 33 call sites to GET forms or buttons as one pass, then widen the `?language=` source scan in `tests/seo/lexicon-query-strings.test.ts`. The nav items are only in the DOM after the disclosure opens, so they are not in server HTML and are lower priority.

## Operator actions (you, in a dashboard)

| Action | Where | Status |
| --- | --- | --- |
| Set `INDEXNOW_KEY` (any 32-hex string), then run `npx tsx scripts/indexnow-submit.ts --limit=500` once and then unbounded | Vercel project environment (production) | Unset: no key in the project env list and `/{test-key}.txt` answers 404 (2026-11-25). Optional; moves Bing/Yandex, not Google |
| Request indexing for `/read` and `/scholar`; resubmit `sitemap.xml` | Google Search Console | Pending. Both pages answer 200 and both are in the live sitemap, which measured **29,153** `<loc>` on 2026-11-25 (a local build of the query-string tail pass serves 29,155; production follows the next deploy) |
| `alter default privileges for role supabase_admin in schema public …` (tables, sequences, functions) | Superuser psql connection | Not applied. `postgres` is not a member of `supabase_admin`; the migration raises a notice instead |
| `revoke insert, update, delete, truncate, references, trigger, maintain on public.spatial_ref_sys from anon, authenticated` | Superuser psql connection | Not applied. All seven privileges still granted to both roles (verified 2026-11-25) |
| Optionally identify the one robots-blocked URL | Google Search Console | Expected answer is `/settings`; no action follows |

## Recently closed (for orientation)

- `575c45d` (2026-11-25) — closed the residual query-string anchor tail: `/lexicon/analysis/aramaic` and `/lexicon/analysis/greek` are documents of their own (308 from `?language=…`, self-canonical, in the sitemap), the translation chooser and the chapter read-failure link are GET forms, and the `/create` tabs are buttons. Sitemap re-measured at **29,155** from a local production build, 0 with a query; production still 29,153 as deployed.
- `43d1f65` (2026-11-25) — closed the four indexation-debt items: the 641 Aramaic `?language=aramaic` entries now have the path `/lexicon/aramaic/H####` (308 from the query, canonical to the plain entry), `/words/*` 308s to `/lexicon`, the header emits four section anchors with sibling disclosures, and the duplicate `nuclear-performance-monitor.ts` is deleted. Sitemap re-measured at **29,153** `<loc>`, none duplicated, none with a query.
- `0416602` (2026-11-25) — closed both Engineering items: a playback mint that Storage definitively answered "no such object" now moves the row `present` → `missing` (410; 5xx/403/timeout stays 503), and the commentary pipeline now fails at load without `SUPABASE_SERVICE_ROLE_KEY` instead of falling back to anon.
- `5696b3e` (2026-11-24) — stopped emitting the 12,700 `/study?…` and `/word/read?…` links Google had discovered; 680 query URLs remained, 641 of them the Aramaic hint (converted to `/lexicon/aramaic/H####` on 2026-11-25 above).
- `fc25f67` (2026-11-24) — privilege hardening: removed the `public` default grants and revoked anon/authenticated writes; new tables and functions now need explicit grants.
- `f522634` (2026-11-23) — named translators where the edition prints one; City of God's 683 rows now all read `Rev. Marcus Dods, M.A.`, closing the old sentinel item.
- `9a6ae4f` (2026-11-24) — replaced the in-copyright 1944 *On the Incarnation* with NPNF2-04 (Robertson, 1892) as 57 printed sections, so it is no longer flat.
- `787fd9f` (2026-11-23) — deleted the 65 phantom Song of Songs cache rows that held 1 Corinthians Greek under coordinates the book does not print.
- `c021a3b` (2026-11-23) — completed City of God at 22 books and 683 rows by merging Dods Volume II.
- `a261a8f`, `07a590b`, `ac07242`, `47e084a`, `6dbf967` (2026-11-24/25) — eight historical-text imports: Gregory's *Dialogues*, the early-modern demonology set, the Apostolic Constitutions and Severus, four patristic volumes, and the Parker Dionysius.

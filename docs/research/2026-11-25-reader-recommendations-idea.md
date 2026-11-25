# Reader recommendations: the idea behind the retired RPC

**Prepared 2026-11-25.** `public.get_recommended_content(uuid, integer)` was
dropped by `20261125130000_retire_get_recommended_content.sql`. This note keeps
the product question — *what should I read next, given where I am* — and
records why this implementation could not answer it. It proposes nothing.

## What the retired function did

It returned `TABLE (content_type, reference, reason, relevance_score)`: up to
`limit_count` verses from `lightning_search`, scored by `thematic_tags` matches
against the reader's interests, with a multiplier for deeper `comprehension_level`
and a boost from `enhanced_biblical_texts.semantic_weight`. Its only profile
inputs were `user_learning_patterns.theological_interests` and `.comprehension_level`.

On 2026-11-14 it was rewritten as `SECURITY DEFINER` with
`search_path = public, pg_temp` and a correct identity guard: the supplied
`user_id` was honoured only when `auth.uid()` equalled it, or when a service-role
request carried no JWT subject. Every other caller — anon, a mismatched uuid, a
direct SQL session — took the public branch. That guard matters historically. A
definer body reading a caller-supplied uuid would have returned another reader's
`theological_interests` inside `reason`, turning a broken function into a
cross-user interest-disclosure oracle. The fix was right; retiring the function
does not undo the lesson. Evidence: `docs/audits/2026-11-22-auth-and-cost-gating.md`
and `docs/audits/2026-11-23-privilege-hardening.md`.

## Why it was retired

- **It is a thematic lookup, not a recommender.** Nothing in it reads what a
  reader opened, searched or finished, so more traffic could never improve it:
  no behavioural signal is accumulated. That is the decisive point.
- **The personal branch is unreachable by design.** `user_learning_patterns`
  held **0 rows** on 2026-11-25 and no interest-capture path exists, so
  `trusted` is always false in practice.
- **The pool is 118 rows, not a corpus.** `lightning_search` and
  `enhanced_biblical_texts` each hold 118 rows against ~31,000 verses, tagged by
  hand with 15 labels and 84 assignments: `love` 14, `faith` 13, `Holy Spirit`
  12, `righteousness` 7, `grace` 7, `holiness` 6, `hope` 5, `peace` 4,
  `kingdom of God` 4, `resurrection of the dead` 3, `salvation` 3, `mercy` 2,
  `resurrection` 2, `church` 1, `forgiveness` 1.
- **The fallback copy is false on screen.** With no profile it substituted
  `grace, faith, love, salvation` and then returned the reason *"Matches your
  interest in grace and faith and love and salvation"* — a claim about the
  reader the function had no way to know.
- **It had no caller.** `rg -n get_recommended_content` over `app/`,
  `components/`, `lib/`, `scripts/` and `tests/` returned nothing on 2026-11-25.

## What a real version needs

Three requirements, in dependency order. Each is a prerequisite for the next;
building the third without the first is what produced the retired function.

1. **A behavioural signal.** The system must record what the reader actually
   opened, searched and finished: reference or scope, event kind, timestamp,
   and the user it belongs to, written at the point of use by the reading and
   search surfaces. `user_learning_patterns` is the right *shape* to start from
   — one row per user keyed by `user_id` — but a single
   `theological_interests text[]` cannot hold a history, and a declared interest
   is not an observed one. A derived interest vector, recomputed from events,
   would be; the raw events must be the source of truth.
2. **A candidate pool with coverage.** 118 verses is a sample, and a 15-label
   hand ontology is not a taxonomy: two labels occur once, so most of the corpus
   is unreachable and most matches are accidental. Either extend tagging to the
   whole corpus with a stated coverage figure, or rank over all ~31,000 verses
   using signals the corpus already has (text search, lexical occurrence,
   cross-reference density). Coverage must be measured, not assumed.
3. **Journey state — sequence and memory.** A ranked set is not a journey. The
   useful question is not "here are five verses" but "you are in Romans 8; the
   next step is Romans 9, or this cross-reference, or this sermon". That needs
   the reader's current position, what they just finished, and an ordered next
   step — state that persists across visits and changes as they read.

## What it must not do

- Must not state the reader's interests back to them when it does not know
  them, and must not present a tag count as personalisation: with no signal the
  honest output is "popular" or "start here", never "matches your interest in …".
- Must not re-open cross-user profile reads. Identity comes from the request
  JWT, not an argument; a `SECURITY DEFINER` body never reads a profile but the
  caller's, and no response echoes raw fields the caller did not supply.

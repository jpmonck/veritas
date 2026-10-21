# Language-course lesson builders (rescued from `/tmp`)

These three Python scripts generated the authored language-course lessons under
`lib/language-courses/`. They were written as one-off tools in `/tmp` and would have
been lost on reboot. They are copied here **byte-for-byte** for provenance; the
copies are deliberately *not* reformatted or repaired.

Copied from `/tmp` on 2026-10-22.

| File | Original | SHA-256 |
| --- | --- | --- |
| `scripts/lessons/gen_lessons.py` | `/tmp/gen_lessons.py` | `cd0c170d79afd63fa9a066394060935a6575783864c2e9b5842769cde0d97c69` |
| `scripts/lessons/build_syntax_lessons.py` | `/tmp/build_syntax_lessons.py` | `53effd285c9dfca5bdbaa8d24d2484fa31ce1a68cc191f4ac462d3f0af7bc311` |
| `scripts/lessons/build_greek_research.py` | `/tmp/build_greek_research.py` | `f37f70c3be215163ef5de50e5dfe2a46cb9aebc5400730c44b730ddc6d7e9f05` |

Resume state (77 files, 2.7 MB) is in `scripts/lessons/state/`.
Build inputs that the scripts read from `/tmp` are in `scripts/lessons/inputs/`
(an extra beyond the rescue request; see "Inputs and caches").

---

## WARNING: `all`, `write`, and the two builders overwrite committed lessons

`lib/language-courses/` contains the 3,078 committed authored lessons. **Do not
re-run these scripts casually.**

- `gen_lessons.py all` (the default when no argument is given) runs all four
  languages, then `write_modules()` and `wire()`. `write_modules()` unconditionally
  rewrites these four committed files from the state JSON:

  | file | export |
  | --- | --- |
  | `lib/language-courses/greek-luke-more2.ts` | `greekLukeMore2Lessons` |
  | `lib/language-courses/latin-luke-more2.ts` | `latinLukeMore2Lessons` |
  | `lib/language-courses/hebrew-genesis-more.ts` | `hebrewGenesisMoreLessons` |
  | `lib/language-courses/aramaic-exegesis-more2.ts` | `aramaicExegesisMore2Lessons` |

  `write` alone does the same rewrite without drafting. `wire()` then edits the
  import/spread lines in `greek.ts`, `latin.ts`, `hebrew.ts`, and `aramaic.ts`.
- Because the four `lessons_*2.json` state files are already complete (34/34/30/24),
  a fresh run of `all` makes **no API calls** and still rewrites the modules. The
  absence of API activity is not a sign that it is safe.
- `build_syntax_lessons.py` unconditionally rewrites
  `lib/language-courses/greek-syntax-more.ts` (51 lessons).
- `build_greek_research.py` unconditionally rewrites
  `lib/language-courses/greek-research.ts` (16 lessons).

All three scripts execute their write at import/top level (only `gen_lessons.py`
has an `if __name__ == "__main__"` guard), so "just importing" is not safe either.
Treat every invocation as a write to `lib/language-courses/`.

---

## What each script does

### 1. `gen_lessons.py` — DeepSeek lesson generator

Drafts, validates, repairs, and reviews lessons with `deepseek-chat`, then emits
TypeScript modules.

- API: `https://api.deepseek.com/chat/completions`, model `deepseek-chat`
  (`gen_lessons.py:58`, request built in `ds()` at 42–79). Key is read from
  `DEEPSEEK_API_KEY=` in `/Users/jp/veritas/.env.local` (`load_key()`, 27–39).
  The key is never printed.
- Repo root: `ROOT = "/Users/jp/veritas"` (line 16).
- Reader cache: `CACHE = "/tmp/veritas_cache"` (line 17).
- Resume state: `STATE = "/tmp/veritas_state"` (line 18).
- Plans: `build_plans()` (line 381) from `GREEK_RANGES`, `HEBREW_RANGES`,
  `ARAMAIC_PLANS`; Latin reuses the Greek plans.
- Batch size 4 (`run_lang()`, line 1048); `LIMIT` env var caps how many lessons
  this invocation may draft (line 1046).
- Resume: `done = json.load(...lessons_<lang>2.json)`; drafts start at `len(done)`
  (1039–1043), and if `start >= len(items)` it prints `already drafted` and returns.
- Per language it writes `STATE/lessons_<lang>2.json` after every batch
  (`lessons_greek2.json`, `lessons_latin2.json`, `lessons_hebrew2.json`,
  `lessons_aramaic2.json`). Residual validation problems are appended to
  `STATE/residue2.json` at exit (line 1190).
- Assembly: `clean_lesson()` (887–973) drops invalid/duplicate lines, caps output at
  3 steps × 3 lines × 3 checks, forces `status: 'ready'`, adds the passage block,
  pads `practices` to two entries with `"Say the line aloud"`, and auto-adds a
  `/lexicon/G…` or `/lexicon/H…` href when a single-word form matches a supplied
  word (Latin never gets an href). `emit_ts()` (975–1027) renders the module.
- `write_modules()` (1097–1117): reads the four `lessons_*2.json` files and rewrites
  the four committed modules. Duplicate slugs are renamed by inserting `-2` after
  the module prefix.
- `wire()` (1119–1171): adds the import and spread line to `greek.ts`, `latin.ts`,
  `hebrew.ts`, `aramaic.ts`; each anchor must be unique or it aborts.

Invocation (from the repo root):

```bash
python3 scripts/lessons/gen_lessons.py greek      # one language
python3 scripts/lessons/gen_lessons.py latin
python3 scripts/lessons/gen_lessons.py hebrew
python3 scripts/lessons/gen_lessons.py aramaic
LIMIT=8 python3 scripts/lessons/gen_lessons.py hebrew   # cap this run
```

There is no `--help`. Arguments are read literally from `sys.argv[1]` (1174); the
default is `all`. The full set is `all | greek | latin | hebrew | aramaic | write | wire`.
`all` runs them in that order. **Only use `greek`/`latin`/`hebrew`/`aramaic` after
the state path is changed and only when you intend to generate new lessons.**

Note: even a single-language run constructs all plans and loads the Aramaic reader
data at startup (`1175–1176`), and `load_aramaic()` will read
`/tmp/veritas_cache/aramaic.json` or call the local app API if the cache is absent.

### 2. `build_syntax_lessons.py` — hardcoded Greek syntax module builder

Not an API client; it contains 51 lessons as hardcoded Python data (`add(...)`
calls) and renders them to `lib/language-courses/greek-syntax-more.ts`.

- Input: `/tmp/greek-syntax-source.json` (line 7), the reader's John/Mark/1 John/
  Philippians word data used to look up forms and Strong's numbers.
- Output: `lib/language-courses/greek-syntax-more.ts` (`dest`, line 2750),
  export `greekSyntaxMoreLessons`, `stageId: 'syntax'`.
- No CLI arguments; everything runs at import.
- Validation (`errors` block, 2667–2698) aborts with exit code 1 on:
  - duplicate slug;
  - any verse listed in the hardcoded `covered` set (2634–2658), i.e. a verse
    already used by the earlier course files;
  - Mark 7:16, or any Mark 16 verse after 8, or a Mark 16:8 quote ending past word 17;
  - a lesson without 2–3 checks;
  - a line whose `strongs` is not one of the Strong's numbers in the phrase it
    quotes (the phrase is sliced from the source JSON by word indices);
  - any of the "shorter ending" strings in `SHORTER` (line 2660) appearing in a quote.

Invocation:

```bash
python3 scripts/lessons/build_syntax_lessons.py
```

This rewrites `greek-syntax-more.ts`. It is deterministic *only* if the exact
`greek-syntax-source.json` is used; the original is preserved in
`scripts/lessons/inputs/`.

### 3. `build_greek_research.py` — hardcoded John research module builder

Contains 16 John lessons and renders `lib/language-courses/greek-research.ts`
(`stageId: 'research'`, export `greekResearchLessons`).

- Input: `/tmp/john-forms.json` (line 6), a map of `"chapter:verse"` to reader words.
- Output: `lib/language-courses/greek-research.ts` (line 608).
- Placeholder language in the authored text: `«chapter:verse:start-end»` is replaced
  by the reader's words (`phrase()`, 17–24), and `«L1510»` / `«L1096»` by the lemma
  from the `lemmas` dict (7–10).
- Guards: asserts the exact codepoints of εἰμί and γίνομαι (11–12), and `sq()`
  (43–48) refuses any rendered string containing an apostrophe or newline, so a bad
  substitution aborts instead of emitting broken TypeScript.
- No CLI arguments; writes at the end of the module.

Invocation:

```bash
python3 scripts/lessons/build_greek_research.py
```

---

## Resume state: `scripts/lessons/state/`

The 77 files copied from `/tmp/veritas_state/` are the resume logs: each
`lessons_<lang><N>.json` is the list of lessons already drafted for that wave, and
`gen_lessons.py` skips exactly as many plans as the list length. Losing them means a
re-run would regenerate lessons from scratch and could duplicate or overwrite work.

Only five of them are referenced by the rescued scripts themselves:

- `lessons_greek2.json` (34 lessons), `lessons_latin2.json` (34),
  `lessons_hebrew2.json` (30), `lessons_aramaic2.json` (24) — read by `run_lang()`
  and `write_modules()`;
- `residue2.json` — written by `gen_lessons.py` line 1190 when validation problems
  survive.

The rest are resume logs and diagnostic output from the later waves
(`lessons_*3.json` … `lessons_*10.json` cover luke-more3…6, acts, gen-more2…7, exod,
cor-more*, exe-more3/4, syn-more2/3, res-more, wb-more). They are preserved because
the whole directory is only 2.7 MB, well under the 10 MB cutoff.

Temporary/scratch artifacts (none of them are read by the rescued scripts):

| File(s) | What it is | Referenced? |
| --- | --- | --- |
| `lessons_aramaic3_fix.json`, `lessons_aramaic3_fix2.json` | 3- and 1-lesson patch batches for Aramaic wave 3 | No |
| `residue3.json` … `residue10.json`, `residue*_recheck.json` | residual-problem dumps from later runs | No (only `residue2.json` is written) |
| `log6_*.txt`, `log7_*.txt`, `log10_*.txt` | captured console output of later runs | No |
| `revalidate6.log` | validation log | No |
| `review10_greek.json`, `review10_latin.json` | empty arrays (`[]`) from a later review pass | No |
| `review2_issues.json`, `noterev10.json`, `soundfix_greek.json`, `soundfix_latin.json` | review/sound-fix outputs from later passes | No |

**Path change required before reuse (do not edit the copies).** The copied scripts
still point at `/tmp`. They must remain byte-identical for provenance, so edit the
*working copy* you intend to run, or a branch, not these files:

- `gen_lessons.py:18` — `STATE = "/tmp/veritas_state"` → the new state directory.
  Prefer an absolute path, e.g.
  `STATE = os.path.join(ROOT, "scripts/lessons/state")`; a bare relative path
  resolves against the process cwd, not the script.
  Also note `ROOT` (line 16) is a hardcoded `/Users/jp/veritas`, and
  `CACHE` (line 17) is `/tmp/veritas_cache`.
- `build_syntax_lessons.py:7` — `json.load(open("/tmp/greek-syntax-source.json"))` →
  `scripts/lessons/inputs/greek-syntax-source.json` (prefer an absolute path).
- `build_greek_research.py:6` — `Path("/tmp/john-forms.json")` →
  `scripts/lessons/inputs/john-forms.json`.
- Both builders also write to hardcoded absolute repo paths
  (`build_syntax_lessons.py:2750`, `build_greek_research.py:608`); update those if
  the checkout moves.

---

## API key

`gen_lessons.py` reads `DEEPSEEK_API_KEY=` from `.env.local` in the repo root
(`load_key()`, lines 27–39). `.env*` is already gitignored. Do not copy a key value
into this directory or into any committed file.

---

## Validation rules in `gen_lessons.py`

`validate_lessons()` (694–773) runs on each batch and again after the review pass:

1. One lesson per plan slug; missing slug is a problem.
2. Non-empty `title` and `aim`.
3. Exactly one note, with a non-empty body.
4. 2–3 steps; 2–3 checks.
5. Every step line has a non-empty `form`, and the form must occur in the supplied
   passage after normalization:
   - Greek: NFD, strip combining accents/breathing, `ς`→`σ`, lowercase, keep only
     `α-ω` (`norm_greek`, 114–118);
   - Hebrew/Aramaic: NFC, strip cantillation and maqaf, remove whitespace
     (`norm_heb`, 121–126);
   - Latin: expand `æ`/`œ`, lowercase, keep only `a-z` (`norm_latin`, 128–131).
6. `sound` is non-empty and contains no Greek or Hebrew characters.
7. Language-specific sound checks:
   - Greek (665–677): beta may not be sounded `v`; chi must contain `kh`; theta
     `th`; phi `f` or `ph`.
   - Latin (648–663): `cc` before e/i must be `t-ch`; `c` before e/i must be `ch`;
     `gn` must be `ny`; `sc` before e/i must be `sh`; `g` before e/i (not `gn`)
     must be `j`/`y`.
   - Hebrew/Aramaic (633–646): hireq without yod must be `i`, not `ee`; shureq must
     be `oo`/`u`.
8. Every line has a `gloss`.
9. `href`, if present, must match `^/lexicon/[GH]\d+` and its number must be among
   the Strong's numbers of the passage.
10. The same sound string may not be used for two different normalized forms
    (752–762).
11. For Latin, if `autem` or `enim` occurs in the passage, it must appear in some
    line's form or gloss (764–773).

Repair/review loop in `run_lang()` (1030–1095):

- draft a batch of 4 → validate → up to **two** `repair_batch()` passes (776–808),
  each fixing only the listed problems;
- `review_batch()` (810–839) sends the batch to DeepSeek at `temperature=0.1` with a
  narrow brief: wrong main verb, wrong sound under the course system, invented or
  missing word, wrong case/gender/number. It returns dotted-path replacements which
  are applied by `apply_issues()`/`set_path()` (842–884);
- validate again → one more repair pass → leftovers go to `residue2.json`.
- `clean_lesson()` then silently drops any line that still fails the form/sound
  tests, so the module can contain fewer lines than the model returned.

---

## Hardcoded plans — exhausted (122/122 committed)

Verified in `gen_lessons.py`:

| Constant | Lines | Entries | Coverage |
| --- | --- | --- | --- |
| `GREEK_RANGES` | 333–341 | 34 | Luke 8:1–10:42 |
| `HEBREW_RANGES` | 343–350 | 30 | Genesis 12:1–15:21 |
| `ARAMAIC_PLANS` | 353–378 | 24 | Daniel 2–7 and Ezra 4–7 (English refs) |

Latin is generated by copying the Greek plans (394–403), so it is also 34.

**All 122 lessons are already committed:**

| Module | Lessons |
| --- | --- |
| `greek-luke-more2.ts` | 34 |
| `latin-luke-more2.ts` | 34 |
| `hebrew-genesis-more.ts` | 30 |
| `aramaic-exegesis-more2.ts` | 24 |

The plan is therefore **exhausted**. Reuse for new passages requires editing the
range constants (`GREEK_RANGES`, `HEBREW_RANGES`, `ARAMAIC_PLANS`); merely re-running
`all` would only re-emit the existing 122 from state. `ARAMAIC_PLANS` entries are
filtered by `used_exegesis_refs()` (319–330), so adding a reference already used in
`aramaic-exegesis.ts` / `aramaic-exegesis-more.ts` silently produces no plan.

The other builders are not plan-driven: `build_syntax_lessons.py` has 51 hardcoded
lessons plus a `covered` exclusion set, and `build_greek_research.py` has 16
hardcoded John lessons.

---

## Inputs and caches

- `scripts/lessons/inputs/greek-syntax-source.json` (1.8 MB) and
  `scripts/lessons/inputs/john-forms.json` (5 KB) were copied byte-for-byte from
  `/tmp` because the two builders cannot run without them. SHA-256:
  - `cf96fcc91ab43fa835535709bb1b5145665e81a3460637dc400fc795864e0b5e` (greek-syntax-source.json)
  - `7df161721b1459b2a6066976470c4953eddfcf5b3deeafaddd345d76ac49e9e7` (john-forms.json)
- `/tmp/veritas_cache/` (6.9 MB, 32 files) was **not** copied: it is derived reader
  data, regenerable from the repo's STEPBible file / local API. For Greek it needs
  `data/stepbible/…`, which is gitignored and fetched by `scripts/download-*.sh`;
  Latin/Hebrew/Aramaic rebuild via `http://localhost:3000/api/...`, so the app must
  be running.
- Nothing else in `/tmp` used by these scripts is required: the builders embed their
  own lesson text.

---

## Version control

Commit all of this — scripts, `state/`, and `inputs/`. None of these paths are
currently matched by `.gitignore` (only `__pycache__/` and `*.pyc` are, which is
correct for these Python files). The 2.7 MB state directory is small text/JSON and is
the only record of which lessons were drafted; excluding it would make a future re-run
unable to resume and prone to duplicating or clobbering committed lessons.

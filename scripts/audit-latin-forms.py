#!/usr/bin/env python3
"""Audit every quoted Latin form in the Latin course against the Clementine text.

The only authority used here is the eBible latVUC USFM (public domain), parsed
verse by verse. The derived latin-clementine.json index is deliberately NOT used:
it only contains forms that were linked to a lemma and cannot prove a word is
absent from scripture.

Step 1: `npx tsx scripts/dump-latin-lessons.ts /tmp/latin-lessons.json`
Step 2: `python3 scripts/audit-latin-forms.py`

Outputs /tmp/latin-fidelity.json (machine readable) and a console summary.
The summary includes an injection test: 200 passing quotations lose one interior
word, and the audit must stop calling every one of them contiguous.

The JSON payload carries the same `failures` list that is printed to stderr, and
it is written *before* the exit status is chosen. A non-zero exit therefore means
"the audit ran and found these problems", not "the audit could not run": the
harness can format each finding instead of discarding it behind `Command failed`.
A crash leaves no payload, so the caller can still tell the two apart.

Exit status mirrors the reference half of scripts/check-scripture-fidelity.ts:
an unparsable citation, a chapter the corpus does not have, or a verse past the
end of its chapter is a failure (as is a lesson line that resolves to no verse
run at all). The old `citation_gaps` list is still reported, but every gap not
listed in ALLOWED_CITATION_GAPS is now fatal too. A form absent from the whole
verse text must appear in ALLOWED_ABSENT_FORMS with a reason; otherwise a typo
would be counted merely as "outside" and pass. Outside forms that are quotations
of another verse are classified instead of being called errors, the same way the
TypeScript audit's OutsideClass works.

An outside form whose note names its source verse is a cross-reference. When it
matches that verse only in order, the skipped words are recorded in `dropped`;
if any *interior* word was skipped the class becomes `abridged-cross-reference`
and the run fails, exactly as the TypeScript gate does. A boundary trim (the
quotation starts or ends later in the verse) records nothing and stays a plain
cross-reference. The Latin course has no one-letter proclitics, so only that
boundary case applies here; there is no prefix-stripping check to mirror. An
explicit "…" splits the form into runs and every run is matched on its own, so
an ellipsis can shorten a quotation but a word skipped inside a run still lands
in `abridged-cross-reference`.

A two-way regression runs on every invocation (cross_reference_regression_test):
John 12:46's "Ego lux in mundum veni" with its interior "in" removed must be
`noncontiguous` with dropped ["in"] when John 12:46 is the cited passage, and
`abridged-cross-reference` with dropped ["in"] when John 1:7 is cited and the
note names John 12:46.
"""
from __future__ import annotations

import json
import re
import sys
import unicodedata
import zipfile
from pathlib import Path

ZIP = Path("/tmp/latVUC_usfm.zip")
EXTRACT = Path("/tmp/latvuc")
LESSONS = Path("/tmp/latin-lessons.json")
OUT = Path("/tmp/latin-fidelity.json")

# Same book map as scripts/build-latin-lexicon.py so passage names line up.
BOOKS = {
    "GEN": "Genesis", "EXO": "Exodus", "LEV": "Leviticus", "NUM": "Numbers", "DEU": "Deuteronomy",
    "JOS": "Joshua", "JDG": "Judges", "RUT": "Ruth", "1SA": "1 Samuel", "2SA": "2 Samuel",
    "1KI": "1 Kings", "2KI": "2 Kings", "1CH": "1 Chronicles", "2CH": "2 Chronicles",
    "EZR": "Ezra", "NEH": "Nehemiah", "EST": "Esther", "JOB": "Job", "PSA": "Psalms",
    "PRO": "Proverbs", "ECC": "Ecclesiastes", "SNG": "Song of Songs", "ISA": "Isaiah",
    "JER": "Jeremiah", "LAM": "Lamentations", "EZK": "Ezekiel", "DAN": "Daniel",
    "HOS": "Hosea", "JOL": "Joel", "AMO": "Amos", "OBA": "Obadiah", "JON": "Jonah",
    "MIC": "Micah", "NAM": "Nahum", "HAB": "Habakkuk", "ZEP": "Zephaniah", "HAG": "Haggai",
    "ZEC": "Zechariah", "MAL": "Malachi", "TOB": "Tobit", "JDT": "Judith", "WIS": "Wisdom",
    "SIR": "Sirach", "BAR": "Baruch", "1MA": "1 Maccabees", "2MA": "2 Maccabees",
    "MAT": "Matthew", "MRK": "Mark", "LUK": "Luke", "JHN": "John", "ACT": "Acts",
    "ROM": "Romans", "1CO": "1 Corinthians", "2CO": "2 Corinthians", "GAL": "Galatians",
    "EPH": "Ephesians", "PHP": "Philippians", "COL": "Colossians",
    "1TH": "1 Thessalonians", "2TH": "2 Thessalonians", "1TI": "1 Timothy", "2TI": "2 Timothy",
    "TIT": "Titus", "PHM": "Philemon", "HEB": "Hebrews", "JAS": "James",
    "1PE": "1 Peter", "2PE": "2 Peter", "1JN": "1 John", "2JN": "2 John", "3JN": "3 John",
    "JUD": "Jude", "REV": "Revelation",
}

BOOK_ALIASES = {
    "psalm": "Psalms", "psalms": "Psalms", "ps": "Psalms",
    "song of songs": "Song of Songs", "canticles": "Song of Songs",
    "sirach": "Sirach", "ecclesiasticus": "Sirach",
    "revelation": "Revelation", "apocalypse": "Revelation",
    "1 john": "1 John", "2 john": "2 John", "3 john": "3 John",
    "1 peter": "1 Peter", "2 peter": "2 Peter",
    "1 corinthians": "1 Corinthians", "2 corinthians": "2 Corinthians",
    "1 thessalonians": "1 Thessalonians", "2 thessalonians": "2 Thessalonians",
    "1 timothy": "1 Timothy", "2 timothy": "2 Timothy",
    "1 kings": "1 Kings", "2 kings": "2 Kings",
    "1 samuel": "1 Samuel", "2 samuel": "2 Samuel",
    "1 chronicles": "1 Chronicles", "2 chronicles": "2 Chronicles",
    "1 maccabees": "1 Maccabees", "2 maccabees": "2 Maccabees",
}

TOKEN_RE = re.compile(r"[A-Za-z\u00c0-\u00ff\u0152\u0153]+")
# Explicit ellipsis: the repo convention for a span the quotation means to
# skip ("veni … ut non maneat"). Splitting on it before tokenising matters
# because norm()/tokens() drop punctuation, which would otherwise make the two
# sides of the ellipsis look like one contiguous run.
ELLIPSIS_RE = re.compile(r"…|\.\.\.")
# A scripture citation inside a lesson note: "John 12:46", "1 John 2:3".
NOTE_CITATION_RE = re.compile(
    r"\b((?:[1-3]\s*)?[A-Z][A-Za-z]+(?:\s+of\s+[A-Z][A-Za-z]+)?)\s+(\d+):(\d+)"
)

# A missing verse that is a known, legitimate Vulgate divergence. Keys are the
# corpus (book, chapter, verse) that the lesson cites. Empty today: all 889
# Latin lesson references resolve in latVUC, including the Psalms, which the
# course cites in Vulgate numbering (the numbering latVUC itself uses).
# Add an entry here (with the reason) only when a citation is *correct* but its
# verse does not exist in this edition; a wrong reference must fail.
ALLOWED_CITATION_GAPS: dict[tuple[str, int, int], str] = {}

# Forms the lessons present deliberately although the verse text has no such
# token. Keyed by (lesson slug, form). A form absent from the whole verse text
# and missing from this map fails the audit, so a typo cannot hide as "outside".
ALLOWED_ABSENT_FORMS: dict[tuple[str, str], tuple[str, str]] = {
    ("sounds", "cœlum"): (
        "spelling-example",
        "the lesson teaches the œ spelling and says this edition writes cælum; "
        "the verse text uses cælum (e.g. John 1:32 de cælo), and cœlum survives "
        "only in the commentary footnotes that parse_corpus strips",
    ),
    ("exe-i-will-not-condemn", "condemno"): (
        "morphology-drill",
        "the lesson's point is that the present condemno is NOT John 8:11's "
        "future condemnabo; condemno survives only in the commentary footnote at "
        "Luke 24:37, which parse_corpus strips",
    ),
}


def norm(token: str) -> str:
    """Lowercase, fold ae/oe ligatures. j/i and u/v stay distinct on purpose."""
    text = token.lower().replace("\u00e6", "ae").replace("\u0153", "oe")
    text = unicodedata.normalize("NFD", text)
    return "".join(ch for ch in text if unicodedata.category(ch) != "Mn")


def tokens(text: str) -> list[str]:
    return [norm(match.group(0)) for match in TOKEN_RE.finditer(text)]


def split_form_runs(form: str) -> list[list[str]]:
    """Tokenise a form as runs split at explicit ellipses.

    A form without an ellipsis is one run, so every existing lesson behaves
    exactly as before. With an ellipsis, every run is still matched on its own:
    the ellipsis may shorten a quote by skipping whole spans, but it cannot make
    a word that was skipped *inside* a run disappear from the report.
    """
    runs = [tokens(part) for part in ELLIPSIS_RE.split(form)]
    return [run for run in runs if run]


def parse_corpus() -> dict[tuple[str, int, int], list[str]]:
    """Return {(book, chapter, verse): [normalized tokens]} for all 73 books."""
    footnote = re.compile(r"\\f\b.*?\\f\*", re.S)
    marker = re.compile(r"\\[a-z0-9]+\*?")
    verses: dict[tuple[str, int, int], list[str]] = {}
    files: list[tuple[str, str]] = []
    if EXTRACT.exists() and len(list(EXTRACT.glob("*.usfm"))) == 73:
        files = [(path.name, path.read_text(encoding="utf-8", errors="replace")) for path in sorted(EXTRACT.glob("*.usfm"))]
    else:
        with zipfile.ZipFile(ZIP) as archive:
            for name in sorted(n for n in archive.namelist() if n.endswith(".usfm")):
                files.append((name, archive.read(name).decode("utf-8", "replace")))
    for name, raw in files:
        match = re.search(r"\\id\s+([A-Z0-9]+)", raw)
        code = match.group(1) if match else ""
        book = BOOKS.get(code, code)
        raw = footnote.sub(" ", raw)
        chapter = 0
        verse = 0
        parts: list[str] = []

        def flush() -> None:
            if chapter and verse and parts:
                joined = " ".join(parts).replace("[", " ").replace("]", " ")
                key = (book, chapter, verse)
                verses[key] = verses.get(key, []) + tokens(joined)

        for line in raw.splitlines():
            chapter_match = re.match(r"\\c\s+(\d+)", line)
            if chapter_match:
                flush()
                parts = []
                chapter = int(chapter_match.group(1))
                verse = 0
                continue
            verse_match = re.match(r"\\v\s+(\d+)\s*(.*)", line)
            if verse_match:
                flush()
                parts = [verse_match.group(2)]
                verse = int(verse_match.group(1))
                continue
            if not chapter or not verse:
                continue
            if line.startswith("\\"):
                stripped = marker.sub(" ", line).strip()
                if stripped:
                    parts.append(stripped)
            elif line.strip():
                parts.append(line)
        flush()
    return verses


def chapter_index(verses: dict[tuple[str, int, int], list[str]]) -> dict[tuple[str, int], list[str]]:
    chapters: dict[tuple[str, int], list[str]] = {}
    for (book, chapter, verse), toks in sorted(verses.items()):
        chapters.setdefault((book, chapter), []).extend(toks)
    return chapters


def book_of(name: str) -> str:
    key = name.strip().lower()
    if key in BOOK_ALIASES:
        return BOOK_ALIASES[key]
    for alias, canon in BOOK_ALIASES.items():
        if key == alias:
            return canon
    return name.strip()


def strip_parentheticals(reference: str) -> str:
    # Parentheticals carry English numbering or Vulgate hints; the leading
    # number is always the Clementine one this corpus uses.
    return re.sub(r"\([^)]*\)", "", reference).strip()


def parse_reference(reference: str):
    """Yield (book, chapter, [verses] or None for whole chapter)."""
    text = strip_parentheticals(reference)
    for part in [p.strip() for p in text.split(";") if p.strip()]:
        match = re.match(r"^((?:[1-3]\s*)?[A-Za-z][A-Za-z ]*?)\s+(.+)$", part)
        if not match:
            continue
        book = book_of(match.group(1))
        rest = match.group(2).strip()
        if ":" in rest:
            chapter_text, spec = rest.split(":", 1)
            if not chapter_text.strip().isdigit():
                continue
            chapter = int(chapter_text)
            numbers: list[int] = []
            for chunk in spec.split(","):
                chunk = chunk.strip()
                if not chunk:
                    continue
                span = re.split(r"[\u2013\u2014-]", chunk)
                if len(span) == 2 and span[0].strip().isdigit() and span[1].strip().isdigit():
                    start, end = int(span[0]), int(span[1])
                    numbers.extend(range(start, end + 1))
                elif chunk.isdigit():
                    numbers.append(int(chunk))
            if numbers:
                yield book, chapter, numbers
        else:
            # "Psalms 22, 50, 129" lists whole chapters.
            for chunk in rest.split(","):
                chunk = chunk.strip()
                if chunk.isdigit():
                    yield book, int(chunk), None


def chapter_last_verses(verses: dict[tuple[str, int, int], list[str]]) -> dict[tuple[str, int], int]:
    last: dict[tuple[str, int], int] = {}
    for (book, chapter, verse) in verses:
        key = (book, chapter)
        if verse > last.get(key, 0):
            last[key] = verse
    return last


def reference_errors(
    reference: str,
    verses: dict[tuple[str, int, int], list[str]],
    chapters: dict[tuple[str, int], list[str]],
    citation_gaps: set[tuple[str, int, int]] | None = None,
    last_verse: dict[tuple[str, int], int] | None = None,
) -> list[dict[str, str]]:
    """Problems with a citation as written, mirroring referenceErrorsFor().

    Unparsable, missing chapter, or a verse past the end of its chapter. Uses the
    same parse_reference() as the matcher, so validation cannot drift away from
    what the audit actually resolves.
    """
    errors: list[dict[str, str]] = []
    parts = list(parse_reference(reference or ""))
    # parse_reference() skips a segment it cannot read, which would let
    # "John 1:1; nonsense" validate on the strength of its first half. Validate
    # each semicolon segment as well, so no part of a citation can be dropped.
    segments = [p.strip() for p in strip_parentheticals(reference or "").split(";") if p.strip()]
    if not parts or any(not list(parse_reference(segment)) for segment in segments):
        return [
            {
                "reference": reference,
                "problem": "unparsed-reference",
                "detail": "not a scripture citation",
            }
        ]
    if last_verse is None:
        last_verse = chapter_last_verses(verses)
    for book, chapter, numbers in parts:
        if (book, chapter) not in chapters:
            errors.append(
                {
                    "reference": reference,
                    "problem": "chapter-out-of-range",
                    "detail": f"{book} {chapter} is not in latVUC",
                }
            )
            continue
        if numbers is None:
            continue
        end = last_verse.get((book, chapter), 0)
        for number in numbers:
            if (book, chapter, number) in verses:
                continue
            gap = (book, chapter, number)
            if citation_gaps is not None:
                citation_gaps.add(gap)
            if gap in ALLOWED_CITATION_GAPS:
                continue
            errors.append(
                {
                    "reference": reference,
                    "problem": "verse-out-of-range",
                    "detail": f"{book} {chapter}:{number} not found (chapter ends at {end})",
                }
            )
    return errors


def note_cited_verses(note: str | None) -> list[tuple[str, int, int]]:
    """Corpus keys for the citations a lesson note names, in note order."""
    if not note:
        return []
    keys: list[tuple[str, int, int]] = []
    for match in NOTE_CITATION_RE.finditer(note):
        keys.append((book_of(match.group(1)), int(match.group(2)), int(match.group(3))))
    return keys


def units_for_reference(
    reference: str,
    verses: dict[tuple[str, int, int], list[str]],
    chapters: dict[tuple[str, int], list[str]],
    citation_gaps: set[tuple[str, int, int]] | None = None,
) -> list[tuple[str, list[str]]]:
    """The verse runs a citation points at, in corpus order."""
    units: list[tuple[str, list[str]]] = []
    for book, chapter, numbers in parse_reference(reference):
        if numbers is None:
            key = (book, chapter)
            if key in chapters:
                units.append((f"{book} {chapter}", chapters[key]))
            continue
        run: list[str] = []
        for number in numbers:
            if (book, chapter, number) not in verses:
                if citation_gaps is not None:
                    citation_gaps.add((book, chapter, number))
                continue
            run.extend(verses[(book, chapter, number)])
        if run:
            label = f"{book} {chapter}:{numbers[0]}" + (f"-{numbers[-1]}" if len(numbers) > 1 else "")
            units.append((label, run))
    return units


def contiguous(haystack: list[str], needle: list[str]) -> int | None:
    if not needle:
        return None
    width = len(needle)
    for start in range(len(haystack) - width + 1):
        if haystack[start : start + width] == needle:
            return start
    return None


def match_runs(haystack: list[str], runs: list[list[str]]) -> int | None:
    """Offset of the first run when every ellipsis-separated run is contiguous.

    The runs must appear in order, but words between runs may be skipped: that
    is what an explicit ellipsis asks for. A run itself is never abridged here.
    """
    from_position = 0
    first: int | None = None
    for run in runs:
        if not run:
            continue
        found = contiguous(haystack[from_position:], run)
        if found is None:
            return None
        found += from_position
        if first is None:
            first = found
        from_position = found + len(run)
    return first


def run_in_order(
    haystack: list[str],
    run: list[str],
    start: int,
) -> tuple[int, int, list[str]] | None:
    """Best in-order match for one run at or after `start`.

    Tries every occurrence of the run's first word and keeps the match that
    skips the fewest verse words, so the diagnostic names the word that was
    actually dropped rather than the first plausible one. Returns
    (start_index, end_index, interior_words_skipped). Words before the match
    and after it are boundary trims, not interior drops, and are not returned.
    """
    if not run:
        return None
    best: tuple[int, int, list[str]] | None = None
    for position in range(start, len(haystack)):
        if haystack[position] != run[0]:
            continue
        matched = 1
        last = position
        for index in range(position + 1, len(haystack)):
            if matched >= len(run):
                break
            if haystack[index] == run[matched]:
                matched += 1
                last = index
        if matched < len(run):
            continue
        dropped: list[str] = []
        cursor = 1
        for index in range(position + 1, last + 1):
            if cursor < len(run) and haystack[index] == run[cursor]:
                cursor += 1
            else:
                dropped.append(haystack[index])
        if best is None or len(dropped) < len(best[2]):
            best = (position, last, dropped)
    return best


def subsequence_gaps(haystack: list[str], needle: list[str]) -> tuple[bool, list[str]]:
    """In-order match of one run; returns (matched_all, interior words skipped)."""
    if not needle:
        return False, []
    found = run_in_order(haystack, needle, 0)
    if found is None:
        return False, []
    return True, found[2]


def runs_in_order(haystack: list[str], runs: list[list[str]]) -> tuple[bool, list[str]]:
    """In-order match of every run; returns (matched_all, interior drops).

    Only words skipped inside a run are reported. Words skipped between runs are
    the explicit ellipsis, and words before/after the whole quotation are its
    boundary. This is the same stance as the TypeScript audit: an ellipsis may
    shorten a quotation but may never hide a word inside one of its runs.
    """
    if len(runs) == 1:
        return subsequence_gaps(haystack, runs[0])
    from_position = 0
    dropped: list[str] = []
    for run in runs:
        found = run_in_order(haystack, run, from_position)
        if found is None:
            return False, []
        _, last, gaps = found
        dropped.extend(gaps)
        from_position = last + 1
    return True, dropped



def injection_test(
    lines: list[dict],
    verses: dict[tuple[str, int, int], list[str]],
    chapters: dict[tuple[str, int], list[str]],
    samples: int = 200,
) -> dict:
    """Delete one interior word from passing forms; every mutant must fail.

    Without this, a matcher that returned "contiguous" for everything would make
    the audit green and worthless. The mutation is on the raw form so it behaves
    like a real editing mistake, and the check is the same contiguous() call the
    audit uses.
    """
    eligible = [
        line
        for line in lines
        if ELLIPSIS_RE.search(line["form"]) is None and len(tokens(line["form"])) >= 3
    ]
    step = max(1, len(eligible) // samples)
    picked: list[dict] = []
    for index in range(0, len(eligible), step):
        line = eligible[index]
        units = units_for_reference(line["reference"], verses, chapters)
        needle = tokens(line["form"])
        if any(contiguous(unit, needle) is not None for _, unit in units):
            picked.append(line)
        if len(picked) >= samples:
            break

    missed: list[str] = []
    for index, line in enumerate(picked):
        words = line["form"].split()
        remove = 1 + ((index * 7 + 3) % (len(words) - 2))
        mutant = " ".join(word for position, word in enumerate(words) if position != remove)
        units = units_for_reference(line["reference"], verses, chapters)
        needle = tokens(mutant)
        if any(contiguous(unit, needle) is not None for _, unit in units):
            missed.append(f"{line.get('slug', '?')}: {mutant}")
    return {"checked": len(picked), "missed": missed}


def audit_line(
    line: dict,
    verses: dict[tuple[str, int, int], list[str]],
    chapters: dict[tuple[str, int], list[str]],
    all_units: list[tuple[tuple[str, int, int], list[str]]],
    corpus_words: set[str],
    citation_gaps: set[tuple[str, int, int]] | None = None,
    unallowed_absent: list[str] | None = None,
    used_absent_allowances: set[tuple[str, str]] | None = None,
) -> dict:
    """Audit one lesson line and return its result record.

    `_`-prefixed keys are bookkeeping for the caller's counters and are removed
    before the JSON is written.
    """
    form = line["form"]
    runs = split_form_runs(form)
    needle = [token for run in runs for token in run]
    if not needle:
        return {**line, "status": "no-tokens"}
    reference = line.get("reference")
    if not reference:
        return {**line, "status": "unresolved-reference", "needle": needle, "reason": "no reference"}
    units = units_for_reference(reference, verses, chapters, citation_gaps)
    if not units:
        return {**line, "status": "unresolved-reference", "needle": needle}

    found = None
    for label, unit in units:
        position = match_runs(unit, runs)
        if position is not None:
            found = (label, position)
            break
    if found is not None:
        return {
            **line,
            "status": "contiguous",
            "unit": found[0],
            "offset": found[1],
            "needle": needle,
        }

    # Diagnostics: an in-order match names the interior words that were skipped.
    best = None
    for label, unit in units:
        ok, gaps = runs_in_order(unit, runs)
        if ok and (best is None or len(gaps) < len(best[1])):
            best = (label, gaps)
    if best is not None:
        return {
            **line,
            "status": "noncontiguous",
            "needle": needle,
            "unit": best[0],
            "dropped": best[1],
        }

    # Outside the cited passage. The note's own citation is the author's
    # statement of provenance, so it is resolved first: scanning the whole
    # corpus first labelled a form with the first coincidental verse in corpus
    # order even when the note named a different, correct source.
    exact_elsewhere = False
    elsewhere = None
    note_exact = None
    note_abridged = None
    abridged_dropped: list[str] = []
    citations = note_cited_verses(line.get("note"))
    for key in citations:
        unit = verses.get(key)
        if unit is not None and match_runs(unit, runs) is not None:
            note_exact = key
            break
    if note_exact is not None:
        elsewhere = note_exact
        exact_elsewhere = True
    else:
        # The note may name the source verse while the quotation is abridged,
        # so it matches only in order. Record what the ordering skipped instead
        # of treating the line as unexplained.
        best_note = None
        for key in citations:
            unit = verses.get(key)
            if unit is None:
                continue
            ok, gaps = runs_in_order(unit, runs)
            if ok and (best_note is None or len(gaps) < len(best_note[1])):
                best_note = (key, gaps)
        if best_note is not None:
            note_abridged, abridged_dropped = best_note
            elsewhere = note_abridged
        else:
            for key, unit in all_units:
                if match_runs(unit, runs) is not None:
                    elsewhere = key
                    exact_elsewhere = True
                    break

    absent_everywhere = all(token not in corpus_words for token in needle)

    # A note such as "John 12:46." is a real citation of this line even when
    # the lesson's passage field names the verse it is being compared with.
    allowance = ALLOWED_ABSENT_FORMS.get((line["slug"], form))
    allowance_reason = None
    allowed_absent = False
    if absent_everywhere:
        if allowance is not None:
            allowed_absent = True
            outside_class, allowance_reason = allowance
            if used_absent_allowances is not None:
                used_absent_allowances.add((line["slug"], form))
        else:
            outside_class = "unclassified"
            if unallowed_absent is not None:
                unallowed_absent.append(
                    f"{line['slug']} [{reference}] {form!r} is absent from the whole latVUC verse text"
                )
    elif note_abridged is not None and abridged_dropped:
        # Same stance as the TypeScript gate: this class has no baseline. An
        # ellipsis form only reaches here when a *run* itself skipped a word;
        # skipping whole spans between runs is legal and leaves this list empty.
        outside_class = "abridged-cross-reference"
    elif note_exact is not None or note_abridged is not None:
        outside_class = "cross-reference"
    elif len(needle) == 1:
        outside_class = (
            "morphology-drill"
            if re.search(r"not the form", line.get("note") or "", re.I)
            else "vocabulary"
        )
    elif elsewhere is not None:
        outside_class = "cross-reference"
    else:
        outside_class = "partial-citation"

    missing = []
    available = {token for _, unit in units for token in unit}
    for token in needle:
        if token not in available and token not in missing:
            missing.append(token)
    record = {
        **line,
        "status": "outside-passage",
        "needle": needle,
        "missing": missing,
        "elsewhere": list(elsewhere) if elsewhere else None,
        "outsideClass": outside_class,
        "allowance": allowance_reason,
        "_exact_elsewhere": exact_elsewhere,
        "_absent_everywhere": absent_everywhere,
        "_allowed_absent": allowed_absent,
    }
    if note_abridged is not None:
        record["abridged"] = True
        record["dropped"] = abridged_dropped
    return record


def cross_reference_regression_test(
    verses: dict[tuple[str, int, int], list[str]],
    chapters: dict[tuple[str, int], list[str]],
    all_units: list[tuple[tuple[str, int, int], list[str]]],
    corpus_words: set[str],
) -> list[str]:
    """Two-way reproducer for the abridged-cross-reference hole.

    John 12:46 reads "Ego lux in mundum veni ...". Dropping the interior "in"
    is the same shape as the TypeScript regression: cited at its own verse the
    shortened quotation must be `noncontiguous` with the dropped word named,
    and cited at an unrelated verse with John 12:46 in the note it must become
    `abridged-cross-reference` with that same word, not a silent cross-reference.
    """
    full = "Ego lux in mundum veni"
    abridged = "Ego lux mundum veni"

    def synthetic(slug: str, reference: str, note: str | None, form: str) -> dict:
        return {
            "slug": slug,
            "title": slug,
            "reference": reference,
            "stepIndex": 0,
            "stepTitle": "",
            "lineIndex": 0,
            "form": form,
            "sound": "",
            "note": note,
        }

    def check(line: dict) -> dict:
        return audit_line(line, verses, chapters, all_units, corpus_words)

    ground = check(synthetic("regression-ground", "John 12:46", None, full))
    cited = check(synthetic("regression-cited", "John 12:46", None, abridged))
    noted = check(synthetic("regression-noted", "John 1:7", "John 12:46.", abridged))

    problems: list[str] = []
    if ground["status"] != "contiguous":
        problems.append(
            "regression: the real John 12:46 quotation no longer matches its verse "
            f"(got {ground['status']})"
        )
    if cited["status"] != "noncontiguous" or cited.get("dropped") != ["in"]:
        problems.append(
            "regression: the dropped-word reproducer no longer fails when John 12:46 is the cited passage "
            f"(got {cited['status']}, dropped: {' '.join(cited.get('dropped') or []) or 'none'})"
        )
    if (
        noted["status"] != "outside-passage"
        or noted.get("outsideClass") != "abridged-cross-reference"
        or noted.get("dropped") != ["in"]
    ):
        problems.append(
            "regression: an abridged cross-reference no longer reports its dropped word "
            f"(got {noted['status']}/{noted.get('outsideClass', 'no class')}, "
            f"dropped: {' '.join(noted.get('dropped') or []) or 'none'})"
        )
    return problems


def main() -> None:
    if not LESSONS.exists():
        sys.exit("run: npx tsx scripts/dump-latin-lessons.ts /tmp/latin-lessons.json")
    data = json.loads(LESSONS.read_text())
    verses = parse_corpus()
    chapters = chapter_index(verses)
    print(f"corpus verses={len(verses)} books={len({k[0] for k in verses})}")

    # whole-corpus lookup for deliberate cross-references
    all_units: list[tuple[tuple[str, int, int], list[str]]] = list(verses.items())

    results = []
    corpus_words = {token for unit in verses.values() for token in unit}
    counts = {
        "total": 0,
        "contiguous": 0,
        "noncontiguous": 0,
        "outside": 0,
        "outside_exact_elsewhere": 0,
        "outside_absent_everywhere": 0,
        "outside_absent_allowed": 0,
        "no_tokens": 0,
        "unresolved_reference": 0,
    }
    outside_by_class: dict[str, int] = {
        "cross-reference": 0,
        "abridged-cross-reference": 0,
        "vocabulary": 0,
        "morphology-drill": 0,
        "spelling-example": 0,
        "partial-citation": 0,
        "unclassified": 0,
    }
    citation_gaps: set[tuple[str, int, int]] = set()

    # Validate every lesson citation, including lessons that quote no forms. This
    # is the Latin counterpart of referenceErrorsFor() in fidelity-audit.ts.
    reference_failures: list[dict[str, str]] = []
    last_verses = chapter_last_verses(verses)
    for lesson in data.get("lessons", []):
        reference = lesson.get("reference")
        if not reference:
            continue
        for problem in reference_errors(reference, verses, chapters, citation_gaps, last_verses):
            reference_failures.append({"slug": lesson.get("slug", ""), **problem})

    unallowed_absent: list[str] = []
    used_absent_allowances: set[tuple[str, str]] = set()
    for line in data["lines"]:
        counts["total"] += 1
        result = audit_line(
            line,
            verses,
            chapters,
            all_units,
            corpus_words,
            citation_gaps,
            unallowed_absent,
            used_absent_allowances,
        )
        status = result["status"]
        if status == "no-tokens":
            counts["no_tokens"] += 1
        elif status == "unresolved-reference":
            counts["unresolved_reference"] += 1
        elif status == "contiguous":
            counts["contiguous"] += 1
        elif status == "noncontiguous":
            counts["noncontiguous"] += 1
        else:
            counts["outside"] += 1
            outside_by_class[result["outsideClass"]] += 1
            if result["_exact_elsewhere"]:
                counts["outside_exact_elsewhere"] += 1
            if result["_absent_everywhere"]:
                counts["outside_absent_everywhere"] += 1
            if result["_allowed_absent"]:
                counts["outside_absent_allowed"] += 1
        results.append({key: value for key, value in result.items() if not key.startswith("_")})

    counts["outside_by_class"] = outside_by_class
    injection = injection_test(data["lines"], verses, chapters)
    unallowed_gaps = sorted(gap for gap in citation_gaps if gap not in ALLOWED_CITATION_GAPS)
    failures: list[str] = []
    # Runs on every invocation, like crossReferenceRegressionTest() in
    # check-scripture-fidelity.ts: the pair must keep producing the documented
    # statuses, or the abridged path has stopped recording dropped words.
    failures.extend(cross_reference_regression_test(verses, chapters, all_units, corpus_words))
    for problem in reference_failures:
        failures.append(
            f"{problem['slug']} [{problem['reference']}] "
            f"{problem['problem']} ({problem['detail']})"
        )
    if unallowed_gaps:
        rendered = ", ".join(f"{book} {chapter}:{verse}" for book, chapter, verse in unallowed_gaps)
        failures.append(f"{len(unallowed_gaps)} citation gap(s) absent from latVUC: {rendered}")
    if counts["unresolved_reference"]:
        failures.append(
            f"{counts['unresolved_reference']} line(s) cite a passage the corpus cannot resolve"
        )
    failures.extend(unallowed_absent)
    # A non-contiguous form used to be counted but never named, so the harness
    # could only report "N non-contiguous forms". Name each one in the shape the
    # Greek and Hebrew reports use: slug [reference] form (dropped: ...).
    noncontiguous = [result for result in results if result.get("status") == "noncontiguous"]
    for result in noncontiguous[:10]:
        failures.append(
            f"non-contiguous form {result['slug']} [{result['reference']}] {result['form']} "
            f"(dropped: {' '.join(result.get('dropped') or []) or 'none'})"
        )
    if len(noncontiguous) > 10:
        failures.append(f"… and {len(noncontiguous) - 10} more non-contiguous forms")
    abridged = [result for result in results if result.get("outsideClass") == "abridged-cross-reference"]
    for result in abridged[:10]:
        failures.append(
            f"abridged cross-reference drops interior word(s) {result['slug']} "
            f"[{result['reference']}] {result['form']} "
            f"(dropped: {' '.join(result.get('dropped') or [])}; "
            f"{' '.join(str(part) for part in (result.get('elsewhere') or []))})"
        )
    if len(abridged) > 10:
        failures.append(f"… and {len(abridged) - 10} more abridged cross-references")
    unused_allowances = sorted(set(ALLOWED_ABSENT_FORMS) - used_absent_allowances)
    for slug, form in unused_allowances:
        failures.append(
            f"ALLOWED_ABSENT_FORMS entry {slug} {form!r} no longer matches an absent form; "
            "remove it (an unused allowance hides nothing)"
        )

    payload = {
        "counts": counts,
        "citation_gaps": sorted(citation_gaps),
        "reference_errors": reference_failures,
        "injection": injection,
        "failures": failures,
        "results": results,
    }
    # Written before the exit status is chosen, so a fidelity failure still hands
    # the caller structured detail. A crash writes nothing at all, which is how
    # the harness tells "ran and found problems" from "could not run".
    OUT.write_text(json.dumps(payload, ensure_ascii=False, indent=1))
    print(json.dumps({**counts, "citation_gaps": payload["citation_gaps"], "injection": injection}, indent=2))
    print(f"wrote {OUT}")

    if failures:
        print(f"\nFAIL: {len(failures)} Latin fidelity problem(s)", file=sys.stderr)
        for failure in failures:
            print(f"  - {failure}", file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()
